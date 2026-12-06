import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { PaymentRequestStatus } from "@prisma/client";
import { z } from "zod";
import { generateHighEntropyToken, hashToken } from "@/lib/auth";
import { verifyCustomerPortalToken } from "@/lib/customer-portal-token";
import { db } from "@/lib/db";
import { decryptPaymentToken, encryptPaymentToken } from "@/lib/payment-requests";
import { checkRateLimit, getClientIpFromHeaders } from "@/lib/rate-limit";
import { getSiteWorkflowControls } from "@/lib/site-cms";

const payBookingSchema = z.object({
  bookingId: z.string().trim().min(1),
  tranche: z.enum(["DEPOSIT", "BALANCE", "FULL"]).default("BALANCE"),
});

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ token: string }> }
) {
  const ip = getClientIpFromHeaders(request.headers);
  const rl = checkRateLimit(`pay-access-book:${ip}`, 15, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many requests. Please wait a minute and try again." },
      { status: 429 }
    );
  }

  const { token } = await params;
  const verified = verifyCustomerPortalToken(token);
  if (!verified.ok) {
    return NextResponse.json({ error: verified.reason }, { status: 401 });
  }

  try {
    const json = await request.json();
    const parsed = payBookingSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid booking payment selection." },
        { status: 400 }
      );
    }

    const booking = await db.booking.findUnique({
      where: { id: parsed.data.bookingId },
      include: {
        customer: { select: { id: true, email: true, fullName: true, phone: true } },
        items: true,
      },
    });

    if (
      !booking ||
      booking.customer.email.toLowerCase() !== verified.email.toLowerCase()
    ) {
      return NextResponse.json({ error: "Booking not found." }, { status: 404 });
    }

    if (
      booking.bookingStatus === "CANCELLED" ||
      booking.bookingStatus === "EXPIRED"
    ) {
      return NextResponse.json(
        { error: "Cancelled or expired bookings cannot accept online payments." },
        { status: 409 }
      );
    }

    const outstandingCents = Math.max(0, booking.totalCents - booking.paidCents);
    if (outstandingCents <= 0) {
      return NextResponse.json(
        { error: "This booking has no remaining balance due." },
        { status: 409 }
      );
    }

    const useDeposit =
      parsed.data.tranche === "DEPOSIT" &&
      booking.paidCents < booking.depositRequiredCents;
    const payableCents = useDeposit
      ? Math.min(booking.depositRequiredCents - booking.paidCents, outstandingCents)
      : outstandingCents;
    const paymentMode = useDeposit
      ? "DEPOSIT"
      : parsed.data.tranche === "FULL" && booking.paidCents === 0
        ? "FULL"
        : "BALANCE";

    // Reuse an active matching payment link if one already exists for this booking & tranche.
    const existingOpen = await db.paymentRequest.findFirst({
      where: {
        bookingId: booking.id,
        currency: booking.currency,
        amountDueCents: payableCents,
        status: {
          in: [
            PaymentRequestStatus.PENDING,
            PaymentRequestStatus.AWAITING_PAYMENT,
            PaymentRequestStatus.PARTIALLY_PAID,
          ],
        },
        OR: [{ expiresAt: null }, { expiresAt: { gt: new Date() } }],
      },
      orderBy: { createdAt: "desc" },
      select: { encryptedToken: true },
    });

    const existingRawToken = decryptPaymentToken(existingOpen?.encryptedToken);
    if (existingRawToken) {
      return NextResponse.json({
        ok: true,
        redirectUrl: `/pay/${encodeURIComponent(existingRawToken)}`,
      });
    }

    const workflow = await getSiteWorkflowControls();
    if (!workflow.onlinePaymentsEnabled) {
      return NextResponse.json(
        { error: "Online payment links are temporarily unavailable." },
        { status: 503 }
      );
    }

    const rawPayToken = generateHighEntropyToken(24);
    const referenceCode = `${booking.referenceCode}-P${Date.now()
      .toString(36)
      .toUpperCase()
      .slice(-4)}${crypto.randomBytes(1).toString("hex").toUpperCase()}`;

    const itemInputs =
      booking.items.length > 0
        ? booking.items.map((it, idx) => ({
            title: it.title,
            description: it.description,
            quantity: it.quantity,
            unitPriceCents: it.unitPriceCents,
            totalCents: it.totalCents,
            sortOrder: idx + 1,
          }))
        : [
            {
              title: booking.title,
              description: `Safari booking (${booking.referenceCode})`,
              quantity: 1,
              unitPriceCents: booking.totalCents,
              totalCents: booking.totalCents,
              sortOrder: 1,
            },
          ];

    await db.paymentRequest.create({
      data: {
        referenceCode,
        tokenHash: hashToken(rawPayToken),
        encryptedToken: encryptPaymentToken(rawPayToken),
        customerId: booking.customer.id,
        bookingId: booking.id,
        quotationId: booking.quotationId,
        clientName: booking.customer.fullName,
        clientEmail: booking.customer.email.toLowerCase(),
        clientPhone: booking.customer.phone,
        title: `${booking.title} (${useDeposit ? "Deposit" : "Balance Payment"})`,
        description: `Linked to booking ${booking.referenceCode}`,
        serviceDateLabel: booking.travelDateLabel,
        paymentMode,
        currency: booking.currency,
        subtotalCents: booking.subtotalCents,
        discountCents: booking.discountCents,
        taxCents: booking.feesCents,
        totalCents: booking.totalCents,
        paidCents: booking.paidCents,
        amountDueCents: payableCents,
        status:
          booking.paidCents > 0
            ? PaymentRequestStatus.PARTIALLY_PAID
            : PaymentRequestStatus.PENDING,
        paymentDeadline: booking.balanceDueDate,
        expiresAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
        items: { create: itemInputs },
      },
    });

    return NextResponse.json({
      ok: true,
      redirectUrl: `/pay/${encodeURIComponent(rawPayToken)}`,
    });
  } catch (err) {
    console.error("Create booking payment link error:", err);
    return NextResponse.json(
      { error: "Unable to open booking payment right now. Please try again." },
      { status: 500 }
    );
  }
}
