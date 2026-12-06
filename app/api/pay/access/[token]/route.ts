import { NextRequest, NextResponse } from "next/server";
import { PaymentAttemptStatus, PaymentRequestStatus } from "@prisma/client";
import { verifyCustomerPortalToken } from "@/lib/customer-portal-token";
import { db } from "@/lib/db";
import {
  computePayableAmountCents,
  decryptPaymentToken,
  maskEmail,
} from "@/lib/payment-requests";
import { checkRateLimit, getClientIpFromHeaders } from "@/lib/rate-limit";
import { getSiteWorkflowControls } from "@/lib/site-cms";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ token: string }> }
) {
  const ip = getClientIpFromHeaders(request.headers);
  const rl = checkRateLimit(`pay-access-get:${ip}`, 30, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many requests. Please wait a moment and try again." },
      { status: 429 }
    );
  }

  const { token } = await params;
  const verified = verifyCustomerPortalToken(token);
  if (!verified.ok) {
    return NextResponse.json({ error: verified.reason }, { status: 401 });
  }

  const email = verified.email;
  const workflow = await getSiteWorkflowControls();

  const [rawPaymentRequests, rawBookings, rawQuotations] = await Promise.all([
    db.paymentRequest.findMany({
      where: {
        clientEmail: { equals: email, mode: "insensitive" },
        status: { not: PaymentRequestStatus.DRAFT },
      },
      orderBy: { createdAt: "desc" },
      include: {
        items: {
          orderBy: { sortOrder: "asc" },
          select: { id: true, title: true, quantity: true, totalCents: true },
        },
        allocations: {
          orderBy: { createdAt: "desc" },
          select: {
            id: true,
            merchantReference: true,
            provider: true,
            amountCents: true,
            currency: true,
            status: true,
            receiptNumber: true,
            paidAt: true,
          },
        },
        booking: {
          select: { referenceCode: true, title: true },
        },
      },
    }),
    db.booking.findMany({
      where: {
        customer: { email: { equals: email, mode: "insensitive" } },
      },
      orderBy: { createdAt: "desc" },
      include: {
        items: {
          select: { id: true, title: true, quantity: true, totalCents: true },
        },
        payments: {
          orderBy: { paidAt: "desc" },
          select: {
            id: true,
            provider: true,
            amountCents: true,
            currency: true,
            paymentType: true,
            receiptNumber: true,
            paidAt: true,
          },
        },
      },
    }),
    db.quotation.findMany({
      where: {
        customer: { email: { equals: email, mode: "insensitive" } },
        status: { not: "DRAFT" },
      },
      orderBy: { createdAt: "desc" },
      include: {
        versions: {
          orderBy: { versionNumber: "desc" },
          take: 1,
          include: {
            items: {
              orderBy: { sortOrder: "asc" },
              select: { id: true, title: true, quantity: true, totalCents: true },
            },
          },
        },
      },
    }),
  ]);

  const paymentUrlByQuotationId = new Map<string, string>();
  const seenReceiptNumbers = new Set<string>();

  const paymentRequests = rawPaymentRequests.map((r) => {
    const rawToken = decryptPaymentToken(r.encryptedToken);
    const paymentUrl = rawToken ? `/pay/${encodeURIComponent(rawToken)}` : null;
    const payable = computePayableAmountCents(r);
    const outstandingCents = Math.max(0, r.totalCents - r.paidCents);

    if (r.quotationId && paymentUrl && payable.ok && !paymentUrlByQuotationId.has(r.quotationId)) {
      paymentUrlByQuotationId.set(r.quotationId, paymentUrl);
    }

    const verifiedReceipts = r.allocations
      .filter((a) => a.status === PaymentAttemptStatus.VERIFIED && a.receiptNumber)
      .map((a) => ({
        receiptNumber: a.receiptNumber!,
        amountCents: a.amountCents,
        currency: a.currency,
        provider: a.provider,
        paidAt: a.paidAt,
        receiptUrl: rawToken
          ? `/pay/${encodeURIComponent(rawToken)}/receipt/${encodeURIComponent(a.receiptNumber!)}`
          : null,
      }));

    return {
      id: r.id,
      referenceCode: r.referenceCode,
      title: r.title,
      description: r.description,
      serviceDateLabel: r.serviceDateLabel,
      paymentMode: r.paymentMode,
      currency: r.currency,
      totalCents: r.totalCents,
      paidCents: r.paidCents,
      outstandingCents,
      payableNowCents: payable.ok ? payable.payableCents : 0,
      canPay: payable.ok && workflow.onlinePaymentsEnabled,
      disabledReason: !workflow.onlinePaymentsEnabled
        ? "Online payment initiation is temporarily unavailable."
        : payable.ok
          ? null
          : payable.reason,
      status: r.status,
      paymentDeadline: r.paymentDeadline,
      expiresAt: r.expiresAt,
      createdAt: r.createdAt,
      bookingReference: r.booking?.referenceCode ?? null,
      paymentUrl,
      items: r.items,
      verifiedReceipts,
    };
  });

  const bookings = rawBookings.map((b) => {
    const outstandingCents = Math.max(0, b.totalCents - b.paidCents);
    const depositRemainingCents = Math.max(0, b.depositRequiredCents - b.paidCents);
    const isClosed =
      b.bookingStatus === "CANCELLED" || b.bookingStatus === "EXPIRED";
    const canPay =
      !isClosed && outstandingCents > 0 && workflow.onlinePaymentsEnabled;

    return {
      id: b.id,
      referenceCode: b.referenceCode,
      title: b.title,
      travelDateLabel: b.travelDateLabel,
      bookingStatus: b.bookingStatus,
      paymentStatus: b.paymentStatus,
      currency: b.currency,
      totalCents: b.totalCents,
      depositRequiredCents: b.depositRequiredCents,
      depositRemainingCents,
      paidCents: b.paidCents,
      outstandingCents,
      canPay,
      disabledReason: workflow.onlinePaymentsEnabled
        ? null
        : "Online payment initiation is temporarily unavailable.",
      balanceDueDate: b.balanceDueDate,
      createdAt: b.createdAt,
      items: b.items,
    };
  });

  const quotations = rawQuotations.map((q) => {
    const latest = q.versions[0] || null;
    return {
      id: q.id,
      referenceCode: q.referenceCode,
      title: q.title,
      travelDateLabel: q.travelDateLabel,
      status: q.status,
      validUntil: q.validUntil,
      currency: latest?.currency || "USD",
      totalCents: latest?.totalCents ?? null,
      depositPercent: latest?.depositPercent ?? 30,
      itemsCount: latest?.items.length ?? 0,
      paymentUrl: paymentUrlByQuotationId.get(q.id) ?? null,
      createdAt: q.createdAt,
    };
  });

  const previousPayments: Array<{
    id: string;
    title: string;
    referenceCode: string;
    provider: string;
    amountCents: number;
    currency: string;
    receiptNumber: string | null;
    receiptUrl: string | null;
    paidAt: Date | null;
  }> = [];

  for (const r of paymentRequests) {
    for (const rec of r.verifiedReceipts) {
      seenReceiptNumbers.add(rec.receiptNumber);
      previousPayments.push({
        id: `alloc-${rec.receiptNumber}`,
        title: r.title,
        referenceCode: r.referenceCode,
        provider: rec.provider,
        amountCents: rec.amountCents,
        currency: rec.currency,
        receiptNumber: rec.receiptNumber,
        receiptUrl: rec.receiptUrl,
        paidAt: rec.paidAt,
      });
    }
  }

  for (const b of rawBookings) {
    for (const p of b.payments) {
      // Avoid duplicate entry when settlement/allocation copied a PaymentRequest receipt onto Booking.
      const baseReceipt = p.receiptNumber.replace(/-(?:B|ALLOC)$/, "");
      if (seenReceiptNumbers.has(baseReceipt)) continue;

      previousPayments.push({
        id: `pay-${p.id}`,
        title: b.title,
        referenceCode: b.referenceCode,
        provider: p.provider,
        amountCents: p.amountCents,
        currency: p.currency,
        receiptNumber: p.receiptNumber,
        receiptUrl: null,
        paidAt: p.paidAt,
      });
    }
  }

  previousPayments.sort((a, b) => {
    const ta = a.paidAt ? new Date(a.paidAt).getTime() : 0;
    const tb = b.paidAt ? new Date(b.paidAt).getTime() : 0;
    return tb - ta;
  });

  return NextResponse.json({
    emailMasked: maskEmail(email),
    expiresAt: verified.expiresAt,
    paymentRequests,
    bookings,
    quotations,
    previousPayments,
  });
}
