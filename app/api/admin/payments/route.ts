import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  PaymentAttemptStatus,
  PaymentStatus,
  UserRole,
} from "@prisma/client";
import { requireStaffRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { assertValidPaymentTransition, StateTransitionError } from "@/lib/state-machines";
import { logAndDispatchTransactionalEmail, renderBrandedEmailText } from "@/lib/communications";
import { recordAnalyticsEvent } from "@/lib/analytics";

export async function GET() {
  const auth = await requireStaffRole([UserRole.ADMIN, UserRole.FINANCE]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const [attempts, payments, refunds] = await Promise.all([
    db.paymentAttempt.findMany({
      orderBy: { createdAt: "desc" },
      take: 50,
      include: {
        booking: {
          select: { id: true, referenceCode: true, title: true, totalCents: true, paidCents: true },
        },
      },
    }),
    db.payment.findMany({
      orderBy: { paidAt: "desc" },
      take: 50,
      include: {
        booking: { select: { referenceCode: true, title: true } },
      },
    }),
    db.refund.findMany({
      orderBy: { createdAt: "desc" },
      take: 30,
      include: {
        booking: { select: { referenceCode: true, title: true } },
      },
    }),
  ]);

  return NextResponse.json({ attempts, payments, refunds });
}

const paymentActionSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("RECONCILE_ATTEMPT"),
    attemptId: z.string().min(1),
    providerRef: z.string().trim().min(2).max(120),
    notes: z.string().max(400).optional(),
  }),
  z.object({
    action: z.literal("ISSUE_REFUND"),
    bookingId: z.string().min(1),
    amountCents: z.number().int().min(100),
    reason: z.string().trim().min(3).max(400),
  }),
]);

export async function POST(request: NextRequest) {
  const auth = await requireStaffRole([UserRole.ADMIN, UserRole.FINANCE]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const json = await request.json();
    const parsed = paymentActionSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid finance action payload" }, { status: 400 });
    }

    if (parsed.data.action === "RECONCILE_ATTEMPT") {
      const attempt = await db.paymentAttempt.findUnique({
        where: { id: parsed.data.attemptId },
        include: { booking: { include: { customer: true } }, payment: true },
      });
      if (!attempt) {
        return NextResponse.json({ error: "Payment attempt not found" }, { status: 404 });
      }
      if (attempt.payment || attempt.status === PaymentAttemptStatus.VERIFIED) {
        return NextResponse.json({ error: "Attempt already reconciled" }, { status: 409 });
      }

      const booking = attempt.booking;
      const nextPaid = booking.paidCents + attempt.amountCents;
      const nextStatus =
        nextPaid >= booking.totalCents
          ? PaymentStatus.FULLY_PAID
          : nextPaid >= booking.depositRequiredCents
          ? PaymentStatus.DEPOSIT_RECEIVED
          : PaymentStatus.PARTIALLY_PAID;

      assertValidPaymentTransition(booking.paymentStatus, nextStatus);

      const receiptNumber = `RCP-${Date.now().toString(36).toUpperCase()}`;

      await db.$transaction([
        db.paymentAttempt.update({
          where: { id: attempt.id },
          data: { status: PaymentAttemptStatus.VERIFIED, verifiedAt: new Date() },
        }),
        db.payment.create({
          data: {
            bookingId: booking.id,
            paymentAttemptId: attempt.id,
            provider: attempt.provider,
            providerRef: parsed.data.providerRef,
            amountCents: attempt.amountCents,
            currency: attempt.currency,
            paymentType: attempt.paymentType,
            receiptNumber,
            reconciledBy: auth.user.name,
            notes: parsed.data.notes,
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
                description: `${booking.title} — ${attempt.paymentType} (${parsed.data.providerRef})`,
                amountCents: attempt.amountCents,
              },
            ],
          },
        }),
        db.booking.update({
          where: { id: booking.id },
          data: { paidCents: nextPaid, paymentStatus: nextStatus },
        }),
        db.auditLog.create({
          data: {
            actorId: auth.user.id,
            actorEmail: auth.user.email,
            action: "PAYMENT_MANUALLY_RECONCILED",
            entityType: "Booking",
            entityId: booking.id,
            details: { receiptNumber, amountCents: attempt.amountCents },
          },
        }),
      ]);

      await logAndDispatchTransactionalEmail({
        recipient: booking.customer.email,
        subject: `Payment Receipt ${receiptNumber} — ${booking.referenceCode}`,
        templateKey: "PAYMENT_RECEIPT",
        bodyPreview: renderBrandedEmailText(
          `Payment Verified (${receiptNumber})`,
          `Our finance desk reconciled your payment of USD ${(attempt.amountCents / 100).toFixed(2)} for booking ${booking.referenceCode}.`
        ),
        bookingId: booking.id,
      });

      await recordAnalyticsEvent({
        eventName: "purchase",
        dedupeKey: `purchase-${attempt.merchantReference}`,
        properties: { provider: attempt.provider, amountCents: attempt.amountCents },
      });

      return NextResponse.json({ ok: true, receiptNumber });
    }

    // ISSUE_REFUND
    const booking = await db.booking.findUnique({
      where: { id: parsed.data.bookingId },
      include: { customer: true },
    });
    if (!booking) {
      return NextResponse.json({ error: "Booking not found" }, { status: 404 });
    }

    const netRefundable = booking.paidCents - booking.refundedCents;
    if (parsed.data.amountCents > netRefundable) {
      return NextResponse.json(
        { error: "Refund exceeds verified paid balance." },
        { status: 409 }
      );
    }

    const nextRefunded = booking.refundedCents + parsed.data.amountCents;
    const nextPaymentStatus =
      nextRefunded >= booking.paidCents
        ? PaymentStatus.REFUNDED
        : PaymentStatus.PARTIALLY_REFUNDED;

    assertValidPaymentTransition(booking.paymentStatus, nextPaymentStatus);

    await db.$transaction([
      db.refund.create({
        data: {
          bookingId: booking.id,
          amountCents: parsed.data.amountCents,
          currency: booking.currency,
          reason: parsed.data.reason,
          status: "PROCESSED",
          processedBy: auth.user.name,
          processedAt: new Date(),
        },
      }),
      db.booking.update({
        where: { id: booking.id },
        data: { refundedCents: nextRefunded, paymentStatus: nextPaymentStatus },
      }),
      db.auditLog.create({
        data: {
          actorId: auth.user.id,
          actorEmail: auth.user.email,
          action: "REFUND_PROCESSED",
          entityType: "Booking",
          entityId: booking.id,
          details: { amountCents: parsed.data.amountCents, reason: parsed.data.reason },
        },
      }),
    ]);

    await logAndDispatchTransactionalEmail({
      recipient: booking.customer.email,
      subject: `Refund Processed — ${booking.referenceCode}`,
      templateKey: "CANCELLATION_REFUND",
      bodyPreview: renderBrandedEmailText(
        `Refund Update (${booking.referenceCode})`,
        `A refund of USD ${(parsed.data.amountCents / 100).toFixed(2)} has been recorded (${parsed.data.reason}).`
      ),
      bookingId: booking.id,
    });

    return NextResponse.json({ ok: true, paymentStatus: nextPaymentStatus });
  } catch (err) {
    if (err instanceof StateTransitionError) {
      return NextResponse.json({ error: err.message }, { status: 409 });
    }
    console.error("Finance action error:", err);
    return NextResponse.json({ error: "Finance action failed" }, { status: 500 });
  }
}
