import { PaymentProvider } from "@prisma/client";
import type {
  PaymentCallbackVerification,
  PaymentGatewayAdapter,
  PaymentInitiateInput,
  PaymentInitiateResult,
} from "./types";

const DEFAULT_SMILE_PAY_BASE =
  "https://zbnet.zb.co.zw/wallet_gateway/payments-gateway";

export class ZbSmilePayAdapter implements PaymentGatewayAdapter {
  readonly provider = PaymentProvider.ZB_SMILE_PAY;
  readonly displayName =
    "ZB Smile&Pay (Visa/Mastercard, Zimswitch, EcoCash, InnBucks)";
  readonly description =
    "ZB Bank Smile&Pay hosted checkout supporting Zimbabwean wallets, Zimswitch, and cards once ZB merchant API credentials are active.";

  isConfigured(): boolean {
    return Boolean(
      process.env.SMILE_PAY_API_KEY?.trim() &&
        process.env.SMILE_PAY_API_SECRET?.trim()
    );
  }

  async initiatePayment(
    input: PaymentInitiateInput
  ): Promise<PaymentInitiateResult> {
    const apiKey = process.env.SMILE_PAY_API_KEY?.trim();
    const apiSecret = process.env.SMILE_PAY_API_SECRET?.trim();
    const baseUrl =
      process.env.SMILE_PAY_BASE_URL?.trim() || DEFAULT_SMILE_PAY_BASE;

    if (!apiKey || !apiSecret) {
      return {
        ok: false,
        provider: this.provider,
        notConfigured: true,
        reason:
          "ZB Smile&Pay merchant credentials (SMILE_PAY_API_KEY / SMILE_PAY_API_SECRET) are not configured yet.",
      };
    }

    const res = await fetch(`${baseUrl}/payments/initiate-transaction`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "x-api-secret": apiSecret,
      },
      body: JSON.stringify({
        orderReference: input.merchantReference,
        amount: Number((input.amountCents / 100).toFixed(2)),
        currencyCode: input.currency.toUpperCase() === "ZWG" ? "924" : "840",
        itemName: input.description.slice(0, 80),
        itemDescription: input.description.slice(0, 140),
        returnUrl: input.returnUrl,
        resultUrl: input.resultUrl,
        customerEmail: input.customerEmail,
        customerPhone: input.customerPhone,
      }),
    });

    if (!res.ok) {
      return {
        ok: false,
        provider: this.provider,
        reason: `ZB Smile&Pay initiation returned HTTP ${res.status}`,
      };
    }

    const data = (await res.json()) as {
      paymentUrl?: string;
      redirectUrl?: string;
      transactionReference?: string;
      reference?: string;
      message?: string;
    };

    const redirectUrl = data.paymentUrl || data.redirectUrl;
    if (!redirectUrl) {
      return {
        ok: false,
        provider: this.provider,
        reason: data.message || "Missing ZB Smile&Pay redirect URL.",
      };
    }

    return {
      ok: true,
      mode: "HOSTED_REDIRECT",
      provider: this.provider,
      gatewayRef:
        data.transactionReference || data.reference || input.merchantReference,
      redirectUrl,
      rawResponse: data as Record<string, unknown>,
    };
  }

  async verifyTransaction(params: {
    gatewayRef: string;
    merchantReference: string;
  }): Promise<PaymentCallbackVerification> {
    const apiKey = process.env.SMILE_PAY_API_KEY?.trim();
    const apiSecret = process.env.SMILE_PAY_API_SECRET?.trim();
    const baseUrl =
      process.env.SMILE_PAY_BASE_URL?.trim() || DEFAULT_SMILE_PAY_BASE;

    if (!apiKey || !apiSecret) {
      return {
        valid: false,
        paid: false,
        reason: "ZB Smile&Pay credentials not configured.",
      };
    }

    const ref = encodeURIComponent(params.merchantReference || params.gatewayRef);
    const res = await fetch(`${baseUrl}/payments/check-status/${ref}`, {
      method: "GET",
      headers: {
        "x-api-key": apiKey,
        "x-api-secret": apiSecret,
      },
    });

    if (!res.ok) {
      return {
        valid: false,
        paid: false,
        reason: `ZB Smile&Pay status check returned HTTP ${res.status}`,
      };
    }

    const data = (await res.json()) as {
      status?: string;
      transactionStatus?: string;
      orderReference?: string;
      transactionReference?: string;
      amount?: number;
      currency?: string;
    };

    const rawStatus = (data.transactionStatus || data.status || "").toUpperCase();
    const paid =
      rawStatus === "PAID" ||
      rawStatus === "SUCCESS" ||
      rawStatus === "COMPLETED";

    return {
      valid: true,
      paid,
      merchantReference: data.orderReference || params.merchantReference,
      gatewayRef: data.transactionReference || params.gatewayRef,
      amountCents:
        typeof data.amount === "number" ? Math.round(data.amount * 100) : undefined,
      currency: (data.currency || "USD").toUpperCase(),
      rawStatus,
    };
  }

  async verifyCallback(
    payload: Record<string, string>
  ): Promise<PaymentCallbackVerification> {
    const orderRef = payload.orderReference || payload.reference || "";
    const txRef = payload.transactionReference || payload.gatewayRef || orderRef;
    if (!orderRef && !txRef) {
      return {
        valid: false,
        paid: false,
        reason: "Missing ZB Smile&Pay reference in callback.",
      };
    }
    return this.verifyTransaction({
      gatewayRef: txRef,
      merchantReference: orderRef,
    });
  }
}
