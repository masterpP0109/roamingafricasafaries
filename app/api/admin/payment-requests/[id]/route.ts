import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  BookingStatus,
  PaymentAttemptStatus,
  PaymentProvider,
  PaymentRequestStatus,
  PaymentStatus,
  Prisma,
  UserRole,
} from "@prisma/client";
import {
  canAccessFinance,
  generateHighEntropyToken,
  hashToken,
  requireStaffRole,
} from "@/lib/auth";
import { db } from "@/lib/db";
import {
  buildPaymentRequestWhatsAppUrl,
  buildPublicPaymentUrl,
  decryptPaymentToken,
  encryptPaymentToken,
  formatMoney,
} from "@/lib/payment-requests";
import { settlePaymentAllocation } from "@/lib/payments/settlement";
import {
  assertValidPaymentRequestTransition,
  StateTransitionError,
} from "@/lib/state-machines";
import {
  logAndDispatchTransactionalEmail,
  renderBrandedEmailText,
} from "@/lib/communications";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireStaffRole([
    UserRole.ADMIN,
    UserRole.FINANCE,
    UserRole.SPECIALIST,
    UserRole.BOOKING_STAFF,
  ]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { id } = await params;
  const req = await db.paymentRequest.findUnique({
    where: { id },
    include: {
      items: { orderBy: { sortOrder: "asc" } },
      allocations: { orderBy: { createdAt: "desc" } },
      logs: { orderBy: { createdAt: "desc" } },
      booking: { select: { id: true, referenceCode: true, title: true } },
    },
  });

  if (!req) {
    return NextResponse.json(
      { error: "Payment request not found" },
      { status: 404 }
    );
  }

  const rawToken = decryptPaymentToken(req.encryptedToken);
  const paymentUrl = rawToken ? buildPublicPaymentUrl(rawToken) : null;
  const auditLogs = await db.auditLog.findMany({
    where: { entityType: "PaymentRequest", entityId: req.id },
    orderBy: { createdAt: "desc" },
    take: 30,
  });

  return NextResponse.json({
    paymentRequest: {
      ...req,
      encryptedToken: undefined,
      tokenHash: undefined,
      paymentUrl,
    },
    auditLogs,
  });
}

const patchActionSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("CANCEL_LINK"),
    reason: z.string().trim().max(400).optional(),
  }),
  z.object({
    action: z.literal("ACTIVATE_LINK"),
  }),
  z.object({
    action: z.literal("RECORD_OFFLINE_PAYMENT"),
    amountCents: z.number().int().min(100),
    providerRef: z.string().trim().min(2).max(120),
    notes: z.string().trim().max(400).optional(),
  }),
  z.object({
    action: z.literal("ISSUE_REFUND"),
    amountCents: z.number().int().min(100),
    reason: z.string().trim().min(3).max(400),
  }),
  z.object({
    action: z.literal("CREATE_BALANCE_LINK"),
    amountDueCents: z.number().int().min(100).optional(),
    expiresAt: z.string().optional().nullable(),
    paymentDeadline: z.string().optional().nullable(),
  }),
  z.object({
    action: z.literal("UPDATE_METADATA"),
    amountDueCents: z.number().int().min(100).optional(),
    notesToClient: z.string().trim().max(1500).optional().nullable(),
    internalNotes: z.string().trim().max(1500).optional().nullable(),
    paymentDeadline: z.string().optional().nullable(),
    expiresAt: z.string().optional().nullable(),
  }),
  z.object({
    action: z.literal("ALLOCATE_TO_BOOKING"),
    bookingId: z.string().trim().min(1).optional(),
    bookingReference: z.string().trim().min(3).max(60).optional(),
    quotationReference: z.string().trim().min(3).max(60).optional(),
    confirmBooking: z.boolean().default(false),
    notes: z.string().trim().max(500).optional(),
  }),
]);

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireStaffRole([
    UserRole.ADMIN,
    UserRole.FINANCE,
    UserRole.SPECIALIST,
  ]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { id } = await params;
  const req = await db.paymentRequest.findUnique({
    where: { id },
    include: {
      items: { orderBy: { sortOrder: "asc" } },
      allocations: { orderBy: { createdAt: "desc" } },
    },
  });

  if (!req) {
    return NextResponse.json(
      { error: "Payment request not found" },
      { status: 404 }
    );
  }

  try {
    const json = await request.json();
    const parsed = patchActionSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid payment request action", issues: parsed.error.issues },
        { status: 400 }
      );
    }

    const action = parsed.data;

    if (action.action === "CANCEL_LINK") {
      if (req.paidCents > 0) {
        return NextResponse.json(
          {
            error:
              "Partially paid or settled payment requests cannot be cancelled; issue a balance link or refund instead.",
          },
          { status: 409 }
        );
      }
      assertValidPaymentRequestTransition(
        req.status,
        PaymentRequestStatus.CANCELLED
      );

      const updated = await db.$transaction([
        db.paymentRequest.update({
          where: { id: req.id },
          data: {
            status: PaymentRequestStatus.CANCELLED,
            cancelledAt: new Date(),
          },
        }),
        db.auditLog.create({
          data: {
            actorId: auth.user.id,
            actorEmail: auth.user.email,
            action: "PAYMENT_LINK_CANCELLED",
            entityType: "PaymentRequest",
            entityId: req.id,
            details: { reason: action.reason || "Cancelled by staff" },
          },
        }),
      ]);

      return NextResponse.json({
        ok: true,
        status: updated[0].status,
      });
    }

    if (action.action === "ACTIVATE_LINK") {
      assertValidPaymentRequestTransition(
        req.status,
        PaymentRequestStatus.PENDING
      );
      const updated = await db.paymentRequest.update({
        where: { id: req.id },
        data: { status: PaymentRequestStatus.PENDING },
      });
      return NextResponse.json({ ok: true, status: updated.status });
    }

    if (action.action === "RECORD_OFFLINE_PAYMENT") {
      if (!canAccessFinance(auth.user.role)) {
        return NextResponse.json(
          { error: "Only Finance or Admin staff may record offline payments." },
          { status: 403 }
        );
      }

      const remaining = Math.max(0, req.totalCents - req.paidCents);
      if (action.amountCents > remaining) {
        return NextResponse.json(
          {
            error: `Offline payment exceeds remaining balance (${formatMoney(remaining, req.currency)}).`,
          },
          { status: 409 }
        );
      }

      const merchantReference = `${req.referenceCode}-OFF-${Date.now().toString(36).toUpperCase()}`;
      const allocation = await db.paymentAllocation.create({
        data: {
          paymentRequestId: req.id,
          merchantReference,
          idempotencyKey: `offline-${merchantReference}`,
          provider: PaymentProvider.BANK_TRANSFER,
          channel: "OFFLINE_BANK",
          amountCents: action.amountCents,
          currency: req.currency,
          status: PaymentAttemptStatus.PENDING,
          gatewayRef: action.providerRef,
        },
      });

      const settled = await settlePaymentAllocation({
        allocationId: allocation.id,
        verifiedAmountCents: action.amountCents,
        verifiedCurrency: req.currency,
        gatewayRef: action.providerRef,
        recordedBy: auth.user.name,
        notes: action.notes,
      });

      return NextResponse.json(settled);
    }

    if (action.action === "ISSUE_REFUND") {
      if (!canAccessFinance(auth.user.role)) {
        return NextResponse.json(
          { error: "Only Finance or Admin staff may issue refunds." },
          { status: 403 }
        );
      }
      const refundable = Math.max(0, req.paidCents - req.refundedCents);
      if (action.amountCents > refundable) {
        return NextResponse.json(
          { error: "Refund amount exceeds verified paid balance." },
          { status: 409 }
        );
      }

      const nextRefunded = req.refundedCents + action.amountCents;
      const nextStatus =
        nextRefunded >= req.paidCents
          ? PaymentRequestStatus.REFUNDED
          : PaymentRequestStatus.PARTIALLY_REFUNDED;

      assertValidPaymentRequestTransition(req.status, nextStatus);

      await db.$transaction([
        db.paymentRequest.update({
          where: { id: req.id },
          data: { refundedCents: nextRefunded, status: nextStatus },
        }),
        db.auditLog.create({
          data: {
            actorId: auth.user.id,
            actorEmail: auth.user.email,
            action: "PAYMENT_REQUEST_REFUNDED",
            entityType: "PaymentRequest",
            entityId: req.id,
            details: { amountCents: action.amountCents, reason: action.reason },
          },
        }),
      ]);

      await logAndDispatchTransactionalEmail({
        recipient: req.clientEmail,
        subject: `Refund Recorded — ${req.referenceCode}`,
        templateKey: "CANCELLATION_REFUND",
        bodyPreview: renderBrandedEmailText(
          `Refund Processed (${req.referenceCode})`,
          `A refund of ${formatMoney(action.amountCents, req.currency)} has been recorded against ${req.title}. Reason: ${action.reason}`
        ),
        paymentRequestId: req.id,
      });

      return NextResponse.json({ ok: true, status: nextStatus });
    }

    if (action.action === "CREATE_BALANCE_LINK") {
      const remaining = Math.max(0, req.totalCents - req.paidCents);
      if (remaining <= 0) {
        return NextResponse.json(
          { error: "No remaining balance exists on this payment request." },
          { status: 409 }
        );
      }

      const requestedAmount = Math.min(
        action.amountDueCents ?? remaining,
        remaining
      );
      const rawToken = generateHighEntropyToken(24);
      const tokenHash = hashToken(rawToken);
      const encryptedToken = encryptPaymentToken(rawToken);
      const newRef = `${req.referenceCode}-BAL-${Date.now().toString(36).toUpperCase().slice(-4)}`;

      const balanceReq = await db.paymentRequest.create({
        data: {
          referenceCode: newRef,
          tokenHash,
          encryptedToken,
          createdById: auth.user.id,
          customerId: req.customerId,
          bookingId: req.bookingId,
          quotationId: req.quotationId,
          clientName: req.clientName,
          clientEmail: req.clientEmail,
          clientPhone: req.clientPhone,
          clientCountry: req.clientCountry,
          title: `${req.title} — Balance Payment`,
          description: `Outstanding balance request linked to ${req.referenceCode}.`,
          serviceDateLabel: req.serviceDateLabel,
          notesToClient: req.notesToClient,
          paymentMode: "BALANCE",
          currency: req.currency,
          subtotalCents: requestedAmount,
          discountCents: 0,
          taxCents: 0,
          totalCents: requestedAmount,
          amountDueCents: requestedAmount,
          paidCents: 0,
          status: PaymentRequestStatus.PENDING,
          paymentDeadline: action.paymentDeadline
            ? new Date(action.paymentDeadline)
            : req.paymentDeadline,
          expiresAt: action.expiresAt
            ? new Date(action.expiresAt)
            : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
          items: {
            create: [
              {
                title: `Remaining Balance for ${req.referenceCode}`,
                description: `Original total ${formatMoney(req.totalCents, req.currency)} minus ${formatMoney(req.paidCents, req.currency)} previously paid.`,
                quantity: 1,
                unitPriceCents: requestedAmount,
                totalCents: requestedAmount,
                sortOrder: 1,
              },
            ],
          },
        },
      });

      await db.auditLog.create({
        data: {
          actorId: auth.user.id,
          actorEmail: auth.user.email,
          action: "BALANCE_PAYMENT_LINK_CREATED",
          entityType: "PaymentRequest",
          entityId: balanceReq.id,
          details: {
            parentPaymentRequestId: req.id,
            parentReferenceCode: req.referenceCode,
            amountCents: requestedAmount,
          },
        },
      });

      const paymentUrl = buildPublicPaymentUrl(rawToken);
      const whatsappUrl = buildPaymentRequestWhatsAppUrl({
        phone: balanceReq.clientPhone,
        referenceCode: balanceReq.referenceCode,
        title: balanceReq.title,
        amountFormatted: formatMoney(balanceReq.amountDueCents, balanceReq.currency),
        paymentUrl,
      });

      return NextResponse.json({
        ok: true,
        paymentRequest: {
          ...balanceReq,
          encryptedToken: undefined,
          tokenHash: undefined,
        },
        paymentUrl,
        whatsappUrl,
      });
    }

    if (action.action === "ALLOCATE_TO_BOOKING") {
      if (!canAccessFinance(auth.user.role)) {
        return NextResponse.json(
          { error: "Only Finance or Admin staff may allocate payments." },
          { status: 403 }
        );
      }

      if (
        !action.bookingId &&
        !action.bookingReference &&
        !action.quotationReference
      ) {
        return NextResponse.json(
          { error: "Select a booking or enter a booking/quotation reference." },
          { status: 400 }
        );
      }

      if ((action.bookingId || action.bookingReference) && req.bookingId) {
        return NextResponse.json(
          { error: "This payment request is already allocated to a booking." },
          { status: 409 }
        );
      }

      const booking = action.bookingId
        ? await db.booking.findUnique({
            where: { id: action.bookingId },
            include: { customer: true },
          })
        : action.bookingReference
          ? await db.booking.findUnique({
              where: { referenceCode: action.bookingReference.toUpperCase() },
              include: { customer: true },
            })
          : null;

      if ((action.bookingId || action.bookingReference) && !booking) {
        return NextResponse.json(
          { error: "Matching booking not found." },
          { status: 404 }
        );
      }

      const quotation = action.quotationReference
        ? await db.quotation.findUnique({
            where: { referenceCode: action.quotationReference.toUpperCase() },
          })
        : null;

      if (action.quotationReference && !quotation) {
        return NextResponse.json(
          { error: "Matching quotation not found." },
          { status: 404 }
        );
      }

      if (
        booking &&
        req.currency.toUpperCase() !== booking.currency.toUpperCase()
      ) {
        return NextResponse.json(
          {
            error: `Currency mismatch (${req.currency} vs booking ${booking.currency}).`,
          },
          { status: 409 }
        );
      }

      const verifiedAllocations = req.allocations.filter(
        (a) => a.status === PaymentAttemptStatus.VERIFIED
      );
      const allocationSummary = `Allocated by ${auth.user.name} on ${new Date()
        .toISOString()
        .slice(0, 10)}${booking ? ` → ${booking.referenceCode}` : ""}${
        quotation ? ` (Quote ${quotation.referenceCode})` : ""
      }${action.notes ? ` · Note: ${action.notes}` : ""}`;
      const nextInternalNotes = req.internalNotes
        ? `${req.internalNotes}\n${allocationSummary}`
        : allocationSummary;

      if (booking) {
        const addedCents = verifiedAllocations.reduce(
          (sum, a) => sum + a.amountCents,
          0
        );
        const nextPaidCents = booking.paidCents + addedCents;
        const nextPaymentStatus =
          addedCents === 0
            ? booking.paymentStatus
            : nextPaidCents >= booking.totalCents
              ? PaymentStatus.FULLY_PAID
              : nextPaidCents >= booking.depositRequiredCents
                ? PaymentStatus.DEPOSIT_RECEIVED
                : PaymentStatus.PARTIALLY_PAID;

        const txOps: Prisma.PrismaPromise<unknown>[] = [
          db.paymentRequest.update({
            where: { id: req.id },
            data: {
              bookingId: booking.id,
              quotationId:
                quotation?.id ?? booking.quotationId ?? req.quotationId,
              internalNotes: nextInternalNotes,
            },
          }),
          db.booking.update({
            where: { id: booking.id },
            data: {
              ...(addedCents > 0
                ? {
                    paidCents: nextPaidCents,
                    paymentStatus: nextPaymentStatus,
                  }
                : {}),
              ...(action.confirmBooking
                ? {
                    bookingStatus: BookingStatus.CONFIRMED,
                    confirmedAt: booking.confirmedAt || new Date(),
                  }
                : {}),
            },
          }),
          db.auditLog.create({
            data: {
              actorId: auth.user.id,
              actorEmail: auth.user.email,
              action: "PAYMENT_ALLOCATED_TO_BOOKING",
              entityType: "PaymentRequest",
              entityId: req.id,
              details: {
                bookingId: booking.id,
                bookingReference: booking.referenceCode,
                quotationId: quotation?.id ?? booking.quotationId ?? null,
                addedCents,
                confirmBooking: action.confirmBooking,
                notes: action.notes || null,
              },
            },
          }),
        ];

        for (const a of verifiedAllocations) {
          txOps.push(
            db.payment.create({
              data: {
                bookingId: booking.id,
                provider: a.provider,
                providerRef: a.gatewayRef || a.merchantReference,
                amountCents: a.amountCents,
                currency: a.currency,
                paymentType: req.paymentMode,
                receiptNumber: `${a.receiptNumber || a.merchantReference}-ALLOC`,
                paidAt: a.paidAt || new Date(),
                reconciledBy: auth.user.name,
                notes: action.notes || `Allocated from ${req.referenceCode}`,
              },
            })
          );
        }

        await db.$transaction(txOps);

        if (addedCents > 0) {
          await logAndDispatchTransactionalEmail({
            recipient: booking.customer.email,
            subject: `Payment Applied to Booking ${booking.referenceCode}`,
            templateKey: "PAYMENT_ALLOCATED",
            bodyPreview: renderBrandedEmailText(
              `Payment Applied (${booking.referenceCode})`,
              [
                `Dear ${booking.customer.fullName},`,
                `Our reservations team has applied your verified payment of ${formatMoney(addedCents, req.currency)} (ref ${req.referenceCode}) to your booking ${booking.referenceCode} (${booking.title}).`,
                `Total Paid on Booking: ${formatMoney(nextPaidCents, booking.currency)}`,
                `Remaining Balance: ${formatMoney(Math.max(0, booking.totalCents - nextPaidCents), booking.currency)}`,
              ].join("\n\n")
            ),
            bookingId: booking.id,
            paymentRequestId: req.id,
          });
        }

        return NextResponse.json({
          ok: true,
          allocatedBookingReference: booking.referenceCode,
          addedCents,
        });
      }

      await db.$transaction([
        db.paymentRequest.update({
          where: { id: req.id },
          data: {
            quotationId: quotation!.id,
            internalNotes: nextInternalNotes,
          },
        }),
        db.auditLog.create({
          data: {
            actorId: auth.user.id,
            actorEmail: auth.user.email,
            action: "PAYMENT_ALLOCATED_TO_QUOTATION",
            entityType: "PaymentRequest",
            entityId: req.id,
            details: {
              quotationId: quotation!.id,
              quotationReference: quotation!.referenceCode,
              notes: action.notes || null,
            },
          },
        }),
      ]);

      return NextResponse.json({
        ok: true,
        allocatedQuotationReference: quotation!.referenceCode,
      });
    }

    // UPDATE_METADATA
    const remaining = Math.max(0, req.totalCents - req.paidCents);
    const nextDue =
      typeof action.amountDueCents === "number"
        ? Math.min(action.amountDueCents, remaining)
        : req.amountDueCents;

    const updated = await db.paymentRequest.update({
      where: { id: req.id },
      data: {
        amountDueCents: nextDue,
        ...(action.notesToClient !== undefined
          ? { notesToClient: action.notesToClient }
          : {}),
        ...(action.internalNotes !== undefined
          ? { internalNotes: action.internalNotes }
          : {}),
        ...(action.paymentDeadline !== undefined
          ? {
              paymentDeadline: action.paymentDeadline
                ? new Date(action.paymentDeadline)
                : null,
            }
          : {}),
        ...(action.expiresAt !== undefined
          ? { expiresAt: action.expiresAt ? new Date(action.expiresAt) : null }
          : {}),
      },
    });

    return NextResponse.json({
      ok: true,
      paymentRequest: {
        ...updated,
        encryptedToken: undefined,
        tokenHash: undefined,
      },
    });
  } catch (err) {
    if (err instanceof StateTransitionError) {
      return NextResponse.json({ error: err.message }, { status: 409 });
    }
    console.error("Update payment request error:", err);
    return NextResponse.json(
      { error: "Unable to update payment request" },
      { status: 500 }
    );
  }
}
