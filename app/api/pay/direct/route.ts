import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { PaymentRequestStatus } from "@prisma/client";
import { z } from "zod";
import { generateHighEntropyToken, hashToken } from "@/lib/auth";
import { formatDirectPaymentInternalNote } from "@/lib/customer-portal-token";
import { db } from "@/lib/db";
import { encryptPaymentToken } from "@/lib/payment-requests";
import { checkRateLimit, getClientIpFromHeaders } from "@/lib/rate-limit";
import { TURNSTILE_ACTIONS, verifyTurnstileFromRequest } from "@/lib/turnstile";
import { getSiteWorkflowControls } from "@/lib/site-cms";

const directPaymentSchema = z.object({
  fullName: z.string().trim().min(2, "Please enter your full name.").max(150),
  email: z.string().trim().email("Please enter a valid email address.").max(180),
  phone: z
    .string()
    .trim()
    .min(6, "Please enter a valid phone or WhatsApp number.")
    .max(40),
  purpose: z.enum(["DEPOSIT", "BALANCE", "FULL", "OTHER"]),
  amountUsd: z.coerce
    .number()
    .finite()
    .min(1, "Minimum payment amount is $1.00 USD.")
    .max(500_000, "Amount exceeds single online payment limit."),
  customerReference: z.string().trim().max(80).optional().or(z.literal("")),
  notes: z.string().trim().max(1000).optional().or(z.literal("")),
});

const PURPOSE_LABELS: Record<z.infer<typeof directPaymentSchema>["purpose"], string> = {
  DEPOSIT: "Booking Deposit",
  BALANCE: "Outstanding Balance",
  FULL: "Full Payment",
  OTHER: "Custom Payment",
};

export async function POST(request: NextRequest) {
  const workflow = await getSiteWorkflowControls();
  if (!workflow.onlinePaymentsEnabled) {
    return NextResponse.json(
      { error: "Online payment links are temporarily unavailable." },
      { status: 503 }
    );
  }

  const ip = getClientIpFromHeaders(request.headers);
  const rl = checkRateLimit(`pay-direct:${ip}`, 10, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many payment attempts. Please wait a minute and retry." },
      { status: 429 }
    );
  }

  try {
    const json = await request.json();
    const turnstile = await verifyTurnstileFromRequest(request, json, [
      TURNSTILE_ACTIONS.DIRECT_PAYMENT,
    ]);
    if (!turnstile.ok) return turnstile.response;

    const parsed = directPaymentSchema.safeParse(json);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0]?.message;
      return NextResponse.json(
        { error: firstIssue || "Please complete all required payment details." },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const amountCents = Math.round(d.amountUsd * 100);
    if (!Number.isInteger(amountCents) || amountCents < 100) {
      return NextResponse.json(
        { error: "Please enter an amount of at least $1.00 USD." },
        { status: 400 }
      );
    }

    const normalizedEmail = d.email.toLowerCase();
    const purposeLabel = PURPOSE_LABELS[d.purpose];
    const customerRef = d.customerReference?.trim() || null;
    const notesText = d.notes?.trim() || null;

    const customer = await db.customer.upsert({
      where: { email: normalizedEmail },
      update: {
        fullName: d.fullName,
        phone: d.phone,
      },
      create: {
        email: normalizedEmail,
        fullName: d.fullName,
        phone: d.phone,
      },
    });

    const referenceCode = `RAS-DIR-${Date.now().toString(36).toUpperCase().slice(-5)}${crypto
      .randomBytes(2)
      .toString("hex")
      .toUpperCase()}`;

    const rawToken = generateHighEntropyToken(24);
    const tokenHash = hashToken(rawToken);
    const encryptedToken = encryptPaymentToken(rawToken);

    const descriptionParts: string[] = [];
    if (customerRef) descriptionParts.push(`Customer reference: ${customerRef}`);
    if (notesText) descriptionParts.push(notesText);

    // Direct payments are intentionally unallocated (bookingId: null, quotationId: null)
    // so the reservations team can review and apply them without auto-confirming a booking.
    const created = await db.paymentRequest.create({
      data: {
        referenceCode,
        tokenHash,
        encryptedToken,
        customerId: customer.id,
        bookingId: null,
        quotationId: null,
        clientName: d.fullName,
        clientEmail: normalizedEmail,
        clientPhone: d.phone,
        title: `${purposeLabel} — ${d.fullName}`,
        description: descriptionParts.length > 0 ? descriptionParts.join(" · ") : null,
        notesToClient:
          "Once your payment is completed, our Victoria Falls reservations team will match it to your booking and send your confirmation.",
        internalNotes: formatDirectPaymentInternalNote({
          purpose: purposeLabel,
          customerReference: customerRef,
          notes: notesText,
        }),
        paymentMode: d.purpose,
        currency: "USD",
        subtotalCents: amountCents,
        discountCents: 0,
        taxCents: 0,
        totalCents: amountCents,
        amountDueCents: amountCents,
        paidCents: 0,
        refundedCents: 0,
        allowPartialPayment: false,
        status: PaymentRequestStatus.PENDING,
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        items: {
          create: [
            {
              title: purposeLabel,
              description:
                notesText || (customerRef ? `Customer reference: ${customerRef}` : null),
              quantity: 1,
              unitPriceCents: amountCents,
              totalCents: amountCents,
              sortOrder: 1,
            },
          ],
        },
      },
      select: {
        id: true,
        referenceCode: true,
      },
    });

    await db.auditLog.create({
      data: {
        action: "DIRECT_PAYMENT_CREATED",
        entityType: "PaymentRequest",
        entityId: created.id,
        details: {
          referenceCode: created.referenceCode,
          amountCents,
          purpose: d.purpose,
          hasCustomerReference: Boolean(customerRef),
        },
      },
    });

    return NextResponse.json({
      ok: true,
      referenceCode: created.referenceCode,
      redirectUrl: `/pay/${encodeURIComponent(rawToken)}`,
    });
  } catch (err) {
    console.error("Create direct payment error:", err);
    return NextResponse.json(
      { error: "Unable to prepare payment right now. Please try again or contact our team." },
      { status: 500 }
    );
  }
}
