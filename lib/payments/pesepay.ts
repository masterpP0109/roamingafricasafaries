import crypto from "node:crypto";
import { PaymentProvider } from "@prisma/client";
import type {
  PaymentCallbackVerification,
  PaymentGatewayAdapter,
  PaymentInitiateInput,
  PaymentInitiateResult,
} from "./types";

const PESEPAY_INIT_URL = "https://api.pesepay.com/api/payments-engine/v1/payments/initiate";

export class PesepayAdapter implements PaymentGatewayAdapter {
  readonly provider = PaymentProvider.PESEPAY;
  readonly displayName = "Pesepay Zimbabwe (Cards & Mobile Money)";
  readonly description =
    "Hosted Pesepay gateway for Zimbabwean mobile wallets and Visa/Mastercard payments when merchant keys are configured.";

  isConfigured(): boolean {
    return Boolean(
      process.env.PESEPAY_INTEGRATION_KEY?.trim() &&
        process.env.PESEPAY_ENCRYPTION_KEY?.trim()
    );
  }

  private encryptPayload(jsonPayload: string, encryptionKey: string): string {
    const keyBytes = Buffer.from(encryptionKey.slice(0, 32), "utf8");
    const iv = Buffer.from(encryptionKey.slice(0, 16), "utf8");
    const cipher = crypto.createCipheriv("aes-256-cbc", keyBytes, iv);
    return Buffer.concat([cipher.update(jsonPayload, "utf8"), cipher.final()]).toString("base64");
  }

  private decryptPayload(base64Payload: string, encryptionKey: string): string {
    const keyBytes = Buffer.from(encryptionKey.slice(0, 32), "utf8");
    const iv = Buffer.from(encryptionKey.slice(0, 16), "utf8");
    const decipher = crypto.createDecipheriv("aes-256-cbc", keyBytes, iv);
    return Buffer.concat([
      decipher.update(Buffer.from(base64Payload, "base64")),
      decipher.final(),
    ]).toString("utf8");
  }

  async initiatePayment(input: PaymentInitiateInput): Promise<PaymentInitiateResult> {
    const integrationKey = process.env.PESEPAY_INTEGRATION_KEY?.trim();
    const encryptionKey = process.env.PESEPAY_ENCRYPTION_KEY?.trim();

    if (!integrationKey || !encryptionKey) {
      return {
        ok: false,
        provider: this.provider,
        notConfigured: true,
        reason:
          "Pesepay merchant keys (PESEPAY_INTEGRATION_KEY / PESEPAY_ENCRYPTION_KEY) are not configured yet.",
      };
    }

    const bodyJson = JSON.stringify({
      amountDetails: {
        amount: Number((input.amountCents / 100).toFixed(2)),
        currencyCode: input.currency,
      },
      reasonForPayment: input.description.slice(0, 120),
      resultUrl: input.resultUrl,
      returnUrl: input.returnUrl,
      merchantReference: input.merchantReference,
    });

    const encrypted = this.encryptPayload(bodyJson, encryptionKey);
    const res = await fetch(PESEPAY_INIT_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        authorization: integrationKey,
      },
      body: JSON.stringify({ payload: encrypted }),
    });

    if (!res.ok) {
      return {
        ok: false,
        provider: this.provider,
        reason: `Pesepay initiation returned HTTP ${res.status}`,
      };
    }

    const data = (await res.json()) as { payload?: string };
    if (!data.payload) {
      return { ok: false, provider: this.provider, reason: "Missing Pesepay response payload" };
    }

    const decrypted = JSON.parse(
      this.decryptPayload(data.payload, encryptionKey)
    ) as {
      referenceNumber?: string;
      redirectUrl?: string;
      pollUrl?: string;
    };

    if (!decrypted.redirectUrl) {
      return { ok: false, provider: this.provider, reason: "Missing Pesepay redirectUrl" };
    }

    return {
      ok: true,
      mode: "HOSTED_REDIRECT",
      provider: this.provider,
      gatewayRef: decrypted.referenceNumber || input.merchantReference,
      redirectUrl: decrypted.redirectUrl,
      pollUrl: decrypted.pollUrl,
      rawResponse: decrypted,
    };
  }

  async verifyCallback(
    payload: Record<string, string>
  ): Promise<PaymentCallbackVerification> {
    const encryptionKey = process.env.PESEPAY_ENCRYPTION_KEY?.trim();
    if (!encryptionKey || !payload.payload) {
      return { valid: false, paid: false, reason: "Missing Pesepay configuration or payload" };
    }

    try {
      const decrypted = JSON.parse(
        this.decryptPayload(payload.payload, encryptionKey)
      ) as {
        transactionStatus?: string;
        referenceNumber?: string;
        merchantReference?: string;
        amountDetails?: { amount?: number; currencyCode?: string };
      };

      const status = (decrypted.transactionStatus || "").toUpperCase();
      const paid = status === "SUCCESS";
      const amountCents =
        typeof decrypted.amountDetails?.amount === "number"
          ? Math.round(decrypted.amountDetails.amount * 100)
          : undefined;

      return {
        valid: true,
        paid,
        merchantReference: decrypted.merchantReference,
        gatewayRef: decrypted.referenceNumber,
        amountCents,
        currency: decrypted.amountDetails?.currencyCode || "USD",
        rawStatus: decrypted.transactionStatus,
      };
    } catch {
      return { valid: false, paid: false, reason: "Pesepay payload decryption failed" };
    }
  }
}
