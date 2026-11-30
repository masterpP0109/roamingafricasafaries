import { NextRequest, NextResponse } from "next/server";
import {
  BookingMode,
  BookingStatus,
  PaymentAttemptStatus,
  PaymentProvider,
  PaymentStatus,
} from "@prisma/client";
import { db } from "@/lib/db";
import { getPaymentAdapter } from "@/lib/payments/registry";
import { logAndDispatchTransactionalEmail, renderBrandedEmailText } from "@/lib/communications";
import { recordAnalyticsEvent } from "@/lib/analytics";

export async function processVerifiedGatewayWebhook(params: {
  provider: PaymentProvider;
  payload: Record<string, string>;
}) {
  const adapter = getPaymentAdapter(params.provider);
  const verification = await adapter.verifyCallback(params.payload);

  if (!verification.valid || !verification.merchantReference) {
    return NextResponse.json(
      { error: verification.reason || "Callback verification failed" },
      { status: 401 }
    );
  }

  const attempt = await db.paymentAttempt.findUnique({
    where: { merchantReference: verification.merchantReference },
    include: {
      booking: {
        include: { customer: true },
      },
      payment: true,
    },
  });

  if (!attempt) {
    return NextResponse.json({ error: "Payment attempt not found" }, { status: 404 });
  }

  // Idempotency: if already verified with a Payment record, acknowledge cleanly
  if (attempt.status === PaymentAttemptStatus.VERIFIED && attempt.payment) {
    return NextResponse.json({ ok: true, idempotent: true });
  }

  if (!verification.paid) {
    await db.paymentAttempt.update({
      where: { id: attempt.id },
      data: {
        status: PaymentAttemptStatus.FAILED,
        rawCallbackData: params.payload,
      },
    });
    await recordAnalyticsEvent({
      eventName: "payment_failed",
      properties: { provider: params.provider },
    });
    return NextResponse.json({ ok: true, status: "FAILED" });
  }

  // Validate exact amount & currency
  if (
    typeof verification.amountCents === "number" &&
    Math.abs(verification.amountCents - attempt.amountCents) > 1
  ) {
    await db.paymentAttempt.update({
      where: { id: attempt.id },
      data: {
        status: PaymentAttemptStatus.RECONCILIATION_REQUIRED,
        rawCallbackData: params.payload,
      },
    });
    return NextResponse.json({ ok: true, reconciliationRequired: true });
  }

  const booking = attempt.booking;
  // If reservation expired or booking was cancelled, route to reconciliation rather than confirming
  if (
    booking.bookingStatus === BookingStatus.CANCELLED ||
    booking.bookingStatus === BookingStatus.EXPIRED ||
    (booking.expiresAt && booking.expiresAt < new Date())
  ) {
    await db.$transaction([
      db.paymentAttempt.update({
        where: { id: attempt.id },
        data: {
          status: PaymentAttemptStatus.RECONCILIATION_REQUIRED,
          rawCallbackData: params.payload,
          verifiedAt: new Date(),
        },
      }),
      db.auditLog.create({
        data: {
          action: "PAYMENT_RECEIVED_AFTER_EXPIRY",
          entityType: "Booking",
          entityId: booking.id,
          details: { merchantReference: attempt.merchantReference },
        },
      }),
    ]);
    return NextResponse.json({ ok: true, reconciliationRequired: true });
  }

  const nextPaidCents = booking.paidCents + attempt.amountCents;
  const nextPaymentStatus =
    nextPaidCents >= booking.totalCents
      ? PaymentStatus.FULLY_PAID
      : nextPaidCents >= booking.depositRequiredCents
      ? PaymentStatus.DEPOSIT_RECEIVED
      : PaymentStatus.PARTIALLY_PAID;

  const receiptNumber = `RCP-${Date.now().toString(36).toUpperCase()}`;

  await db.$transaction([
    db.paymentAttempt.update({
      where: { id: attempt.id },
      data: {
        status: PaymentAttemptStatus.VERIFIED,
        verifiedAt: new Date(),
        rawCallbackData: params.payload,
      },
    }),
    db.payment.create({
      data: {
        bookingId: booking.id,
        paymentAttemptId: attempt.id,
        provider: params.provider,
        providerRef: verification.gatewayRef || attempt.merchantReference,
        amountCents: attempt.amountCents,
        currency: attempt.currency,
        paymentType: attempt.paymentType,
        receiptNumber,
      },
    }),
    db.invoice.create({
      data: {
        bookingId: booking.id,
        invoiceNumber: receiptNumber,
        kind: "RECEIPT",
        amountCents: attempt.amountCents,
        currency: attempt.currency,
        lineItems: [
          {
            description: `${booking.title} (${attempt.paymentType})`,
            amountCents: attempt.amountCents,
          },
        ],
      },
    }),
    db.booking.update({
      where: { id: booking.id },
      data: {
        paidCents: nextPaidCents,
        paymentStatus: nextPaymentStatus,
        bookingStatus:
          booking.bookingMode === BookingMode.INSTANT
            ? BookingStatus.CONFIRMED
            : booking.bookingStatus,
      },
    }),
    db.auditLog.create({
      data: {
        action: "PAYMENT_VERIFIED",
        entityType: "Booking",
        entityId: booking.id,
        details: {
          receiptNumber,
          amountCents: attempt.amountCents,
          provider: params.provider,
        },
      },
    }),
  ]);

  await logAndDispatchTransactionalEmail({
    recipient: booking.customer.email,
    subject: `Payment Receipt ${receiptNumber} — ${booking.referenceCode}`,
    templateKey: "PAYMENT_RECEIPT",
    bodyPreview: renderBrandedEmailText(
      `Receipt ${receiptNumber}`,
      `We verified your payment of USD ${(attempt.amountCents / 100).toFixed(2)} for booking ${booking.referenceCode}. Current payment status: ${nextPaymentStatus}.`
    ),
    bookingId: booking.id,
  });

  await recordAnalyticsEvent({
    eventName: "purchase",
    dedupeKey: `purchase-${attempt.merchantReference}`,
    properties: {
      provider: params.provider,
      amountCents: attempt.amountCents,
      currency: attempt.currency,
    },
  });

  return NextResponse.json({ ok: true, receiptNumber });
}

export async function POST(request: NextRequest) {
  const text = await request.text();
  const payload = Object.fromEntries(new URLSearchParams(text));
  return processVerifiedGatewayWebhook({
    provider: PaymentProvider.PAYNOW,
    payload,
  });
}
