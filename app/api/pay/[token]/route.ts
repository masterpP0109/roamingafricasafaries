import { NextRequest, NextResponse } from "next/server";
import { PaymentRequestStatus } from "@prisma/client";
import { hashToken } from "@/lib/auth";
import {
  isUnallocatedPaymentRequest,
  parseDirectPaymentMeta,
} from "@/lib/customer-portal-token";
import { db } from "@/lib/db";
import {
  computePayableAmountCents,
  maskEmail,
} from "@/lib/payment-requests";
import { listPaymentMethodsStatus } from "@/lib/payments/registry";
import { checkRateLimit, getClientIpFromHeaders } from "@/lib/rate-limit";
import { getSiteWorkflowControls } from "@/lib/site-cms";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ token: string }> }
) {
  const ip = getClientIpFromHeaders(request.headers);
  const rl = checkRateLimit(`pay-get:${ip}`, 40, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many requests. Please wait a moment." },
      { status: 429 }
    );
  }

  const { token } = await params;
  if (!token || token.length < 12) {
    return NextResponse.json(
      { error: "Invalid payment link token" },
      { status: 400 }
    );
  }

  const req = await db.paymentRequest.findUnique({
    where: { tokenHash: hashToken(token) },
    include: {
      items: { orderBy: { sortOrder: "asc" } },
      booking: { select: { referenceCode: true, title: true } },
      allocations: {
        where: {
          status: {
            in: ["VERIFIED", "PENDING", "INITIATED", "RECONCILIATION_REQUIRED"],
          },
        },
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          merchantReference: true,
          provider: true,
          channel: true,
          amountCents: true,
          currency: true,
          status: true,
          instructions: true,
          redirectUrl: true,
          receiptNumber: true,
          paidAt: true,
          createdAt: true,
        },
      },
    },
  });

  if (!req) {
    return NextResponse.json(
      { error: "Payment request not found" },
      { status: 404 }
    );
  }

  // Transition unpaid expired links honestly on read
  if (
    req.expiresAt &&
    req.expiresAt.getTime() < Date.now() &&
    req.paidCents < req.totalCents &&
    req.status !== PaymentRequestStatus.EXPIRED &&
    req.status !== PaymentRequestStatus.CANCELLED &&
    req.status !== PaymentRequestStatus.PAID
  ) {
    await db.paymentRequest.update({
      where: { id: req.id },
      data: { status: PaymentRequestStatus.EXPIRED },
    });
    req.status = PaymentRequestStatus.EXPIRED;
  }

  const payable = computePayableAmountCents(req);
  const workflow = await getSiteWorkflowControls();
  const outstandingCents = Math.max(0, req.totalCents - req.paidCents);
  const directMeta = parseDirectPaymentMeta(req.internalNotes);
  const canPay = payable.ok && workflow.onlinePaymentsEnabled;

  return NextResponse.json({
    paymentRequest: {
      referenceCode: req.referenceCode,
      clientName: req.clientName,
      clientEmailMasked: maskEmail(req.clientEmail),
      title: req.title,
      description: req.description,
      serviceDateLabel: req.serviceDateLabel,
      notesToClient: req.notesToClient,
      paymentMode: req.paymentMode,
      currency: req.currency,
      subtotalCents: req.subtotalCents,
      discountCents: req.discountCents,
      taxCents: req.taxCents,
      totalCents: req.totalCents,
      paidCents: req.paidCents,
      refundedCents: req.refundedCents,
      outstandingCents,
      payableNowCents: canPay && payable.ok ? payable.payableCents : 0,
      canPay,
      disabledReason: !workflow.onlinePaymentsEnabled
        ? "Online payment initiation is temporarily unavailable."
        : payable.ok
          ? null
          : payable.reason,
      status: req.status,
      paymentDeadline: req.paymentDeadline,
      expiresAt: req.expiresAt,
      isUnallocated: isUnallocatedPaymentRequest(req),
      isDirectPayment:
        directMeta.isDirectPayment || req.referenceCode.startsWith("RAS-DIR-"),
      bookingReference: req.booking?.referenceCode ?? null,
      items: req.items,
      allocations: req.allocations,
    },
    gateways: listPaymentMethodsStatus(),
  });
}
