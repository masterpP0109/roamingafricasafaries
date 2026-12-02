import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { PaymentAttemptStatus, PaymentProvider } from "@prisma/client";
import { hashToken } from "@/lib/auth";
import { db } from "@/lib/db";
import { getPaymentAdapter } from "@/lib/payments/registry";
import { settlePaymentAllocation } from "@/lib/payments/settlement";
import { checkRateLimit, getClientIpFromHeaders } from "@/lib/rate-limit";

const verifyBodySchema = z.object({
  merchantReference: z.string().trim().min(3).max(120).optional(),
  transToken: z.string().trim().max(200).optional(),
});

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ token: string }> }
) {
  const ip = getClientIpFromHeaders(request.headers);
  const rl = checkRateLimit(`pay-verify:${ip}`, 20, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many verification checks. Please wait." },
      { status: 429 }
    );
  }

  const { token } = await params;
  const body = await request.json().catch(() => ({}));
  const parsed = verifyBodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid verify request" }, { status: 400 });
  }

  const req = await db.paymentRequest.findUnique({
    where: { tokenHash: hashToken(token) },
    include: {
      allocations: { orderBy: { createdAt: "desc" }, take: 5 },
    },
  });

  if (!req) {
    return NextResponse.json(
      { error: "Payment request not found" },
      { status: 404 }
    );
  }

  const target =
    (parsed.data.merchantReference
      ? req.allocations.find(
          (a) => a.merchantReference === parsed.data.merchantReference
        )
      : req.allocations[0]) || null;

  if (!target) {
    return NextResponse.json({
      verified: false,
      status: req.status,
      message: "No payment attempt found yet.",
    });
  }

  if (target.status === PaymentAttemptStatus.VERIFIED) {
    return NextResponse.json({
      verified: true,
      status: req.status,
      receiptNumber: target.receiptNumber,
    });
  }

  if (target.provider === PaymentProvider.BANK_TRANSFER) {
    return NextResponse.json({
      verified: false,
      status: req.status,
      pendingManualReconciliation: true,
      message:
        "Bank transfer instructions issued. Finance desk reconciliation is required before receipt release.",
    });
  }

  const adapter = getPaymentAdapter(target.provider);
  if (!adapter.verifyTransaction) {
    return NextResponse.json({
      verified: false,
      status: req.status,
      message: "Awaiting gateway webhook confirmation.",
    });
  }

  const verification = await adapter.verifyTransaction({
    gatewayRef: parsed.data.transToken || target.gatewayRef || "",
    merchantReference: target.merchantReference,
    pollUrl: target.pollUrl || undefined,
  });

  if (!verification.valid || !verification.paid) {
    return NextResponse.json({
      verified: false,
      status: req.status,
      rawStatus: verification.rawStatus,
      message:
        verification.reason ||
        "Payment has not been confirmed as paid by the gateway yet.",
    });
  }

  const settled = await settlePaymentAllocation({
    allocationId: target.id,
    verifiedAmountCents: verification.amountCents,
    verifiedCurrency: verification.currency,
    gatewayRef: verification.gatewayRef,
    rawCallbackData: {
      verifiedVia: "SERVER_VERIFY_ENDPOINT",
      rawStatus: verification.rawStatus || "PAID",
    },
  });

  return NextResponse.json({
    verified: Boolean(settled.receiptNumber),
    reconciliationRequired: settled.reconciliationRequired,
    receiptNumber: settled.receiptNumber,
    status: settled.paymentRequestStatus || req.status,
  });
}
