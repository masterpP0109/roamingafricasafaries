import { NextRequest, NextResponse } from "next/server";
import { PaymentRequestStatus, UserRole } from "@prisma/client";
import { requireStaffRole } from "@/lib/auth";
import { db } from "@/lib/db";
import {
  buildPaymentRequestWhatsAppUrl,
  buildPublicPaymentUrl,
  decryptPaymentToken,
  formatMoney,
} from "@/lib/payment-requests";
import {
  logAndDispatchTransactionalEmail,
  renderBrandedEmailText,
} from "@/lib/communications";

export async function POST(
  _request: NextRequest,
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
  const req = await db.paymentRequest.findUnique({ where: { id } });
  if (!req) {
    return NextResponse.json(
      { error: "Payment request not found" },
      { status: 404 }
    );
  }

  if (
    req.status === PaymentRequestStatus.CANCELLED ||
    req.status === PaymentRequestStatus.PAID ||
    req.status === PaymentRequestStatus.REFUNDED
  ) {
    return NextResponse.json(
      { error: `Cannot dispatch link for status ${req.status}` },
      { status: 409 }
    );
  }

  const rawToken = decryptPaymentToken(req.encryptedToken);
  if (!rawToken) {
    return NextResponse.json(
      { error: "Payment link token unavailable; create a new payment link." },
      { status: 500 }
    );
  }

  const paymentUrl = buildPublicPaymentUrl(rawToken);
  const outstandingCents = Math.max(0, req.totalCents - req.paidCents);
  const payableCents = Math.min(req.amountDueCents, outstandingCents);
  const payableStr = formatMoney(payableCents, req.currency);

  if (req.status === PaymentRequestStatus.DRAFT) {
    await db.paymentRequest.update({
      where: { id: req.id },
      data: { status: PaymentRequestStatus.PENDING },
    });
  }

  const comm = await logAndDispatchTransactionalEmail({
    recipient: req.clientEmail,
    subject: `Secure Payment Link ${req.referenceCode} — ${req.title}`,
    templateKey: "PAYMENT_REQUEST",
    bodyPreview: renderBrandedEmailText(
      `Payment Request (${req.referenceCode})`,
      [
        `Dear ${req.clientName},`,
        `Please find your secure payment request for "${req.title}".`,
        `Total Amount: ${formatMoney(req.totalCents, req.currency)}`,
        `Paid to Date: ${formatMoney(req.paidCents, req.currency)}`,
        `Payable Now: ${payableStr}`,
        req.paymentDeadline
          ? `Payment Deadline: ${req.paymentDeadline.toISOString().slice(0, 10)}`
          : null,
        `Complete payment here: ${paymentUrl}`,
      ]
        .filter(Boolean)
        .join("\n\n")
    ),
    paymentRequestId: req.id,
  });

  await db.auditLog.create({
    data: {
      actorId: auth.user.id,
      actorEmail: auth.user.email,
      action: "PAYMENT_LINK_DISPATCHED",
      entityType: "PaymentRequest",
      entityId: req.id,
      details: { recipient: req.clientEmail, commStatus: comm.status },
    },
  });

  const whatsappUrl = buildPaymentRequestWhatsAppUrl({
    phone: req.clientPhone,
    referenceCode: req.referenceCode,
    title: req.title,
    amountFormatted: payableStr,
    paymentUrl,
  });

  return NextResponse.json({
    ok: true,
    emailStatus: comm.status,
    paymentUrl,
    whatsappUrl,
  });
}
