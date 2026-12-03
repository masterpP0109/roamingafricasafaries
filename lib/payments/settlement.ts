import { NextResponse } from "next/server";
import {
  BookingMode,
  BookingStatus,
  PaymentAttemptStatus,
  PaymentProvider,
  PaymentRequestStatus,
  PaymentStatus,
  Prisma,
} from "@prisma/client";
import { db } from "@/lib/db";
import { getPaymentAdapter } from "@/lib/payments/registry";
import { isUnallocatedPaymentRequest } from "@/lib/customer-portal-token";
import {
  formatMoney,
  recalculatePaymentRequestStatus,
} from "@/lib/payment-requests";
import {
  getAdminNotificationRecipient,
  logAndDispatchTransactionalEmail,
  renderBrandedEmailText,
} from "@/lib/communications";
import { recordAnalyticsEvent } from "@/lib/analytics";

export async function settlePaymentAllocation(params: {
  allocationId: string;
  verifiedAmountCents?: number;
  verifiedCurrency?: string;
  gatewayRef?: string;
  rawCallbackData?: Record<string, string>;
  recordedBy?: string;
  notes?: string;
}): Promise<{
  ok: boolean;
  idempotent?: boolean;
  reconciliationRequired?: boolean;
  receiptNumber?: string;
  paymentRequestStatus?: PaymentRequestStatus;
  error?: string;
}> {
  const allocation = await db.paymentAllocation.findUnique({
    where: { id: params.allocationId },
    include: {
      paymentRequest: {
        include: { booking: true },
      },
    },
  });

  if (!allocation) {
    return { ok: false, error: "Payment allocation not found" };
  }

  if (
    allocation.status === PaymentAttemptStatus.VERIFIED &&
    allocation.receiptNumber
  ) {
    return {
      ok: true,
      idempotent: true,
      receiptNumber: allocation.receiptNumber,
      paymentRequestStatus: allocation.paymentRequest.status,
    };
  }

  const req = allocation.paymentRequest;

  if (
    typeof params.verifiedAmountCents === "number" &&
    Math.abs(params.verifiedAmountCents - allocation.amountCents) > 1
  ) {
    await db.$transaction([
      db.paymentAllocation.update({
        where: { id: allocation.id },
        data: {
          status: PaymentAttemptStatus.RECONCILIATION_REQUIRED,
          rawCallbackData: params.rawCallbackData,
          notes: "Gateway verified amount differs from allocation amount.",
        },
      }),
      db.auditLog.create({
        data: {
          action: "PAYMENT_AMOUNT_MISMATCH",
          entityType: "PaymentRequest",
          entityId: req.id,
          details: {
            merchantReference: allocation.merchantReference,
            expectedCents: allocation.amountCents,
            verifiedCents: params.verifiedAmountCents,
          },
        },
      }),
    ]);
    return { ok: true, reconciliationRequired: true };
  }

  if (
    params.verifiedCurrency &&
    params.verifiedCurrency.toUpperCase() !== allocation.currency.toUpperCase()
  ) {
    await db.paymentAllocation.update({
      where: { id: allocation.id },
      data: {
        status: PaymentAttemptStatus.RECONCILIATION_REQUIRED,
        rawCallbackData: params.rawCallbackData,
        notes: `Currency mismatch: expected ${allocation.currency}, got ${params.verifiedCurrency}`,
      },
    });
    return { ok: true, reconciliationRequired: true };
  }

  // Prevent settlement against cancelled/expired links or overpayment
  if (
    req.status === PaymentRequestStatus.CANCELLED ||
    req.status === PaymentRequestStatus.EXPIRED ||
    req.paidCents + allocation.amountCents > req.totalCents
  ) {
    await db.$transaction([
      db.paymentAllocation.update({
        where: { id: allocation.id },
        data: {
          status: PaymentAttemptStatus.RECONCILIATION_REQUIRED,
          rawCallbackData: params.rawCallbackData,
          notes:
            "Payment verified after cancellation/expiry or exceeds remaining balance.",
        },
      }),
      db.auditLog.create({
        data: {
          action: "PAYMENT_REQUEST_RECONCILIATION_REQUIRED",
          entityType: "PaymentRequest",
          entityId: req.id,
          details: {
            merchantReference: allocation.merchantReference,
            status: req.status,
            paidCents: req.paidCents,
            totalCents: req.totalCents,
            attemptedCents: allocation.amountCents,
          },
        },
      }),
    ]);
    return { ok: true, reconciliationRequired: true };
  }

  const nextPaidCents = req.paidCents + allocation.amountCents;
  const nextStatus = recalculatePaymentRequestStatus({
    totalCents: req.totalCents,
    paidCents: nextPaidCents,
    refundedCents: req.refundedCents,
  });
  const remainingCents = Math.max(0, req.totalCents - nextPaidCents);
  const receiptNumber = `RCP-PR-${Date.now().toString(36).toUpperCase()}`;
  const isUnallocated = isUnallocatedPaymentRequest(req);

  const txOps: Prisma.PrismaPromise<unknown>[] = [
    db.paymentAllocation.update({
      where: { id: allocation.id },
      data: {
        status: PaymentAttemptStatus.VERIFIED,
        gatewayRef: params.gatewayRef || allocation.gatewayRef,
        receiptNumber,
        rawCallbackData: params.rawCallbackData,
        recordedBy: params.recordedBy,
        notes: params.notes,
        paidAt: new Date(),
      },
    }),
    db.paymentRequest.update({
      where: { id: req.id },
      data: {
        paidCents: nextPaidCents,
        amountDueCents: remainingCents,
        status: nextStatus,
        paidAt:
          nextStatus === PaymentRequestStatus.PAID ? new Date() : req.paidAt,
      },
    }),
    db.auditLog.create({
      data: {
        action: "PAYMENT_REQUEST_SETTLED",
        entityType: "PaymentRequest",
        entityId: req.id,
        details: {
          receiptNumber,
          merchantReference: allocation.merchantReference,
          provider: allocation.provider,
          amountCents: allocation.amountCents,
          currency: req.currency,
          nextPaidCents,
          remainingCents,
          nextStatus,
          isUnallocated,
        },
      },
    }),
  ];

  // If linked to an existing booking, mirror verified funds onto the booking ledger
  // without auto-confirming unallocated payments.
  if (
    req.bookingId &&
    req.booking &&
    req.currency.toUpperCase() === req.booking.currency.toUpperCase()
  ) {
    const nextBookingPaid = req.booking.paidCents + allocation.amountCents;
    const nextBookingPaymentStatus =
      nextBookingPaid >= req.booking.totalCents
        ? PaymentStatus.FULLY_PAID
        : nextBookingPaid >= req.booking.depositRequiredCents
          ? PaymentStatus.DEPOSIT_RECEIVED
          : PaymentStatus.PARTIALLY_PAID;

    txOps.push(
      db.payment.create({
        data: {
          bookingId: req.bookingId,
          provider: allocation.provider,
          providerRef: params.gatewayRef || allocation.merchantReference,
          amountCents: allocation.amountCents,
          currency: allocation.currency,
          paymentType: req.paymentMode,
          receiptNumber: `${receiptNumber}-B`,
          reconciledBy: params.recordedBy,
          notes: `Settled via payment request ${req.referenceCode}`,
        },
      }),
      db.booking.update({
        where: { id: req.bookingId },
        data: {
          paidCents: nextBookingPaid,
          paymentStatus: nextBookingPaymentStatus,
        },
      })
    );
  }

  await db.$transaction(txOps);

  const paidStr = formatMoney(allocation.amountCents, req.currency);
  const remainingStr = formatMoney(remainingCents, req.currency);

  const receiptLines = [
    `Dear ${req.clientName},`,
    `We have verified your payment of ${paidStr} against payment reference ${req.referenceCode} (${req.title}).`,
    `Total Paid to Date: ${formatMoney(nextPaidCents, req.currency)}`,
    `Remaining Balance: ${remainingStr}`,
    `Status: ${nextStatus.replaceAll("_", " ")}`,
  ];
  if (isUnallocated) {
    receiptLines.push(
      "Our Victoria Falls reservations team has been notified and will apply this payment to your booking shortly."
    );
  }

  await logAndDispatchTransactionalEmail({
    recipient: req.clientEmail,
    subject: `Payment Receipt ${receiptNumber} — ${req.referenceCode}`,
    templateKey: "PAYMENT_RECEIPT",
    bodyPreview: renderBrandedEmailText(
      `Payment Receipt (${receiptNumber})`,
      receiptLines.join("\n\n")
    ),
    paymentRequestId: req.id,
    ...(req.bookingId ? { bookingId: req.bookingId } : {}),
  });

  await logAndDispatchTransactionalEmail({
    recipient: getAdminNotificationRecipient(),
    replyTo: req.clientEmail,
    subject: isUnallocated
      ? `[Unallocated Payment Received] ${receiptNumber} (${req.referenceCode})`
      : `[Finance Alert] Payment Received ${receiptNumber} (${req.referenceCode})`,
    templateKey: "ADMIN_PAYMENT_ALERT",
    bodyPreview: renderBrandedEmailText(
      isUnallocated
        ? `Unallocated Payment Received — ${req.referenceCode}`
        : `Payment Received — ${req.referenceCode}`,
      [
        `Client ${req.clientName} (${req.clientEmail}) paid ${paidStr} via ${allocation.provider}.`,
        `Remaining balance on link: ${remainingStr}.`,
        isUnallocated
          ? "This payment is currently unallocated (not yet linked to a booking). Please review it under Admin CMS → Payment Links / Unallocated Payments and allocate it to the customer's booking."
          : `Linked Booking ID: ${req.bookingId}`,
      ].join("\n\n")
    ),
    paymentRequestId: req.id,
    ...(req.bookingId ? { bookingId: req.bookingId } : {}),
  });

  await recordAnalyticsEvent({
    eventName: "purchase",
    dedupeKey: `pr-purchase-${allocation.merchantReference}`,
    properties: {
      provider: allocation.provider,
      amountCents: allocation.amountCents,
      currency: req.currency,
    },
  });

  return {
    ok: true,
    receiptNumber,
    paymentRequestStatus: nextStatus,
  };
}

export async function settleVerifiedGatewayCallback(params: {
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

  // 1. Check standalone PaymentAllocation first
  const allocation = await db.paymentAllocation.findUnique({
    where: { merchantReference: verification.merchantReference },
    include: { paymentRequest: true },
  });

  if (allocation) {
    if (!verification.paid) {
      await db.$transaction([
        db.paymentAllocation.update({
          where: { id: allocation.id },
          data: {
            status: PaymentAttemptStatus.FAILED,
            rawCallbackData: params.payload,
          },
        }),
        db.paymentRequest.update({
          where: { id: allocation.paymentRequestId },
          data: {
            status:
              allocation.paymentRequest.paidCents > 0
                ? PaymentRequestStatus.PARTIALLY_PAID
                : PaymentRequestStatus.FAILED,
          },
        }),
      ]);

      await logAndDispatchTransactionalEmail({
        recipient: allocation.paymentRequest.clientEmail,
        subject: `Payment Unsuccessful — ${allocation.paymentRequest.referenceCode}`,
        templateKey: "PAYMENT_FAILED",
        bodyPreview: renderBrandedEmailText(
          `Payment Could Not Be Completed (${allocation.paymentRequest.referenceCode})`,
          `Your payment attempt for ${allocation.paymentRequest.title} did not complete (${verification.rawStatus || "Declined/Cancelled"}). You can retry anytime using your secure payment link.`
        ),
        paymentRequestId: allocation.paymentRequestId,
      });

      return NextResponse.json({ ok: true, status: "FAILED" });
    }

    const settled = await settlePaymentAllocation({
      allocationId: allocation.id,
      verifiedAmountCents: verification.amountCents,
      verifiedCurrency: verification.currency,
      gatewayRef: verification.gatewayRef,
      rawCallbackData: params.payload,
    });
    return NextResponse.json(settled);
  }

  // 2. Otherwise check standard booking PaymentAttempt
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
    return NextResponse.json(
      { error: "Payment attempt or allocation not found" },
      { status: 404 }
    );
  }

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

  await logAndDispatchTransactionalEmail({
    recipient: getAdminNotificationRecipient(),
    replyTo: booking.customer.email,
    subject: `[Finance Alert] Payment Received ${receiptNumber} (${booking.referenceCode})`,
    templateKey: "ADMIN_PAYMENT_ALERT",
    bodyPreview: renderBrandedEmailText(
      `Payment Received — ${booking.referenceCode}`,
      `Client ${booking.customer.fullName} (${booking.customer.email}) settled USD ${(attempt.amountCents / 100).toFixed(2)} via ${params.provider}. Current payment status: ${nextPaymentStatus}.`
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
