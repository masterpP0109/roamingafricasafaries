import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  PaymentAttemptStatus,
  PaymentProvider,
  PaymentRequestStatus,
} from "@prisma/client";
import { hashToken } from "@/lib/auth";
import { getAppUrl } from "@/lib/brand";
import { db } from "@/lib/db";
import {
  computePayableAmountCents,
  formatMoney,
} from "@/lib/payment-requests";
import { getPaymentAdapter } from "@/lib/payments/registry";
import {
  getAdminNotificationRecipient,
  logAndDispatchTransactionalEmail,
  renderBrandedEmailText,
} from "@/lib/communications";
import { checkRateLimit, getClientIpFromHeaders } from "@/lib/rate-limit";
import { TURNSTILE_ACTIONS, verifyTurnstileFromRequest } from "@/lib/turnstile";
import { getSiteWorkflowControls } from "@/lib/site-cms";

const initiatePaySchema = z.object({
  provider: z.nativeEnum(PaymentProvider),
  idempotencyKey: z.string().trim().min(8).max(120),
});

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ token: string }> }
) {
  const ip = getClientIpFromHeaders(request.headers);
  const rl = checkRateLimit(`pay-init:${ip}`, 15, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many payment attempts. Please wait a minute and retry." },
      { status: 429 }
    );
  }

  try {
    const { token } = await params;
    const json = await request.json();
    const turnstile = await verifyTurnstileFromRequest(request, json, [
      TURNSTILE_ACTIONS.PAYMENT_INITIATE,
    ]);
    if (!turnstile.ok) return turnstile.response;

    const parsed = initiatePaySchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid payment initiation request." },
        { status: 400 }
      );
    }

    const req = await db.paymentRequest.findUnique({
      where: { tokenHash: hashToken(token) },
    });

    if (!req) {
      return NextResponse.json(
        { error: "Payment request not found." },
        { status: 404 }
      );
    }

    if (req.status === PaymentRequestStatus.DRAFT) {
      return NextResponse.json(
        { error: "This payment request is still in draft and not yet active." },
        { status: 409 }
      );
    }

    // Amount & currency are strictly derived on the server from DB state — never from request body!
    const payable = computePayableAmountCents(req);
    if (!payable.ok) {
      return NextResponse.json({ error: payable.reason }, { status: 409 });
    }

    // Idempotency check prevents duplicate payment allocations
    const existingAlloc = await db.paymentAllocation.findUnique({
      where: { idempotencyKey: parsed.data.idempotencyKey },
    });
    if (existingAlloc) {
      return NextResponse.json({
        ok: true,
        idempotent: true,
        allocationId: existingAlloc.id,
        merchantReference: existingAlloc.merchantReference,
        provider: existingAlloc.provider,
        redirectUrl: existingAlloc.redirectUrl,
        instructions: existingAlloc.instructions,
      });
    }

    const workflow = await getSiteWorkflowControls();
    if (!workflow.onlinePaymentsEnabled) {
      return NextResponse.json(
        { error: "Online payment initiation is temporarily unavailable." },
        { status: 503 }
      );
    }

    const adapter = getPaymentAdapter(parsed.data.provider);
    if (!adapter.isConfigured()) {
      return NextResponse.json(
        {
          error: `${adapter.displayName} is not yet activated with live merchant credentials. Please choose Bank Transfer / EFT or another active payment channel.`,
          notConfigured: true,
        },
        { status: 400 }
      );
    }

    const merchantReference = `${req.referenceCode}-${Date.now().toString(36).toUpperCase().slice(-5)}`;
    const baseUrl = getAppUrl();
    const returnUrl = `${baseUrl}/pay/${encodeURIComponent(token)}?returned=1&ref=${encodeURIComponent(merchantReference)}`;

    const webhookSlugMap: Record<PaymentProvider, string> = {
      PAYNOW: "paynow",
      PESEPAY: "pesepay",
      DPO_PAY: "dpo",
      ZB_SMILE_PAY: "zb-smilepay",
      BANK_TRANSFER: "paynow",
    };
    const resultUrl = `${baseUrl}/api/payments/webhook/${webhookSlugMap[parsed.data.provider]}`;

    const init = await adapter.initiatePayment({
      merchantReference,
      amountCents: payable.payableCents,
      currency: req.currency,
      description: `${req.referenceCode}: ${req.title}`,
      customerEmail: req.clientEmail,
      customerName: req.clientName,
      customerPhone: req.clientPhone || undefined,
      returnUrl,
      resultUrl,
    });

    if (!init.ok) {
      return NextResponse.json(
        { error: init.reason, notConfigured: init.notConfigured },
        { status: 400 }
      );
    }

    const allocation = await db.paymentAllocation.create({
      data: {
        paymentRequestId: req.id,
        merchantReference,
        idempotencyKey: parsed.data.idempotencyKey,
        provider: parsed.data.provider,
        channel:
          parsed.data.provider === PaymentProvider.BANK_TRANSFER
            ? "OFFLINE_BANK"
            : "ONLINE",
        amountCents: payable.payableCents,
        currency: req.currency,
        status:
          init.mode === "MANUAL_INSTRUCTION"
            ? PaymentAttemptStatus.PENDING
            : PaymentAttemptStatus.INITIATED,
        gatewayRef: init.gatewayRef,
        pollUrl: init.pollUrl,
        redirectUrl: init.redirectUrl,
        instructions: init.instructions,
        rawInitResponse: init.rawResponse as object | undefined,
        expiresAt: req.expiresAt,
      },
    });

    await db.$transaction([
      db.paymentRequest.update({
        where: { id: req.id },
        data: {
          lastPaymentAttemptAt: new Date(),
          status:
            req.paidCents > 0
              ? req.status
              : init.mode === "MANUAL_INSTRUCTION"
                ? PaymentRequestStatus.AWAITING_PAYMENT
                : PaymentRequestStatus.PROCESSING,
        },
      }),
      db.auditLog.create({
        data: {
          action: "PAYMENT_LINK_INITIATED",
          entityType: "PaymentRequest",
          entityId: req.id,
          details: {
            provider: parsed.data.provider,
            merchantReference,
            amountCents: payable.payableCents,
            currency: req.currency,
          },
        },
      }),
    ]);

    if (init.mode === "MANUAL_INSTRUCTION" && init.instructions) {
      const amountFormatted = formatMoney(payable.payableCents, req.currency);
      await logAndDispatchTransactionalEmail({
        recipient: req.clientEmail,
        subject: `Bank Transfer Instructions — ${req.referenceCode} (${merchantReference})`,
        templateKey: "PAYMENT_INSTRUCTIONS",
        bodyPreview: renderBrandedEmailText(
          `Bank Transfer Instructions (${req.referenceCode})`,
          [
            `Dear ${req.clientName},`,
            `Please complete your bank transfer of ${amountFormatted} for "${req.title}".`,
            init.instructions,
          ].join("\n\n")
        ),
        paymentRequestId: req.id,
      });

      await logAndDispatchTransactionalEmail({
        recipient: getAdminNotificationRecipient(),
        replyTo: req.clientEmail,
        subject: `[Bank Transfer Initiated] ${req.referenceCode} — ${merchantReference}`,
        templateKey: "ADMIN_PAYMENT_ALERT",
        bodyPreview: renderBrandedEmailText(
          `Bank Transfer Initiated (${req.referenceCode})`,
          [
            `Client: ${req.clientName} (${req.clientEmail})`,
            `Payment Reference: ${merchantReference}`,
            `Amount Due: ${amountFormatted}`,
            `Title: ${req.title}`,
          ].join("\n")
        ),
        paymentRequestId: req.id,
      });
    }

    return NextResponse.json({
      ok: true,
      mode: init.mode,
      allocationId: allocation.id,
      merchantReference,
      provider: parsed.data.provider,
      redirectUrl: init.redirectUrl,
      instructions: init.instructions,
    });
  } catch (err) {
    console.error("Initiate payment link error:", err);
    return NextResponse.json(
      { error: "Unable to initiate payment. Please try again or contact our desk." },
      { status: 500 }
    );
  }
}
