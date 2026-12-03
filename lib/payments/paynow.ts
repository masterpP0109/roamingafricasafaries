import crypto from "node:crypto";
import { PaymentProvider } from "@prisma/client";
import { BRAND } from "@/lib/brand";
import {
  buildPaynowPaymentLink,
  DEFAULT_PAYNOW_MERCHANT_EMAIL,
  DEFAULT_PAYNOW_PAYMENT_LINK_URL,
  parsePaynowPaymentLink,
  PAYNOW_BUTTON_IMAGE_URL,
} from "./paynow-link";
import type {
  PaymentCallbackVerification,
  PaymentGatewayAdapter,
  PaymentInitiateInput,
  PaymentInitiateResult,
} from "./types";

export {
  buildPaynowPaymentLink,
  DEFAULT_PAYNOW_MERCHANT_EMAIL,
  DEFAULT_PAYNOW_PAYMENT_LINK_URL,
  parsePaynowPaymentLink,
  PAYNOW_BUTTON_IMAGE_URL,
};

const PAYNOW_INIT_URL = "https://www.paynow.co.zw/interface/initiatetransaction";

export function getPaynowMerchantEmail(): string {
  const envEmail = process.env.PAYNOW_MERCHANT_EMAIL?.trim();
  if (envEmail) return envEmail;

  const envLink = process.env.PAYNOW_PAYMENT_LINK_URL?.trim();
  if (envLink) {
    const parsed = parsePaynowPaymentLink(envLink);
    if (parsed?.merchantEmail) return parsed.merchantEmail;
  }

  return DEFAULT_PAYNOW_MERCHANT_EMAIL;
}

export function getPaynowGenericPaymentLink(): string {
  const envLink = process.env.PAYNOW_PAYMENT_LINK_URL?.trim();
  if (envLink) return envLink;

  return buildPaynowPaymentLink({
    merchantEmail: getPaynowMerchantEmail(),
    amountCents: 0,
    reference: "",
    lockFields: false,
  });
}

export function generatePaynowHash(
  fields: Record<string, string>,
  integrationKey: string
): string {
  const concatenated = Object.entries(fields)
    .filter(([k]) => k.toLowerCase() !== "hash")
    .map(([, v]) => v)
    .join("");
  return crypto
    .createHash("sha512")
    .update(concatenated + integrationKey)
    .digest("hex")
    .toUpperCase();
}

export function verifyPaynowHash(
  payload: Record<string, string>,
  integrationKey: string
): boolean {
  const receivedHash = (payload.hash || "").toUpperCase();
  if (!receivedHash) return false;
  const expected = generatePaynowHash(payload, integrationKey);
  const a = Buffer.from(receivedHash, "utf8");
  const b = Buffer.from(expected, "utf8");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export class PaynowAdapter implements PaymentGatewayAdapter {
  readonly provider = PaymentProvider.PAYNOW;
  readonly displayName = "Paynow Zimbabwe (Cards, EcoCash, InnBucks, Zimswitch)";
  readonly description =
    "Hosted Paynow Zimbabwe checkout supporting EcoCash, InnBucks, Zimswitch, and Visa/Mastercard via Paynow.";

  hasApiCredentials(): boolean {
    return Boolean(
      process.env.PAYNOW_INTEGRATION_ID?.trim() &&
        process.env.PAYNOW_INTEGRATION_KEY?.trim()
    );
  }

  hasPaymentLink(): boolean {
    return Boolean(getPaynowMerchantEmail());
  }

  isConfigured(): boolean {
    return this.hasApiCredentials() || this.hasPaymentLink();
  }

  async initiatePayment(input: PaymentInitiateInput): Promise<PaymentInitiateResult> {
    const id = process.env.PAYNOW_INTEGRATION_ID?.trim();
    const key = process.env.PAYNOW_INTEGRATION_KEY?.trim();

    if (!id || !key) {
      const merchantEmail = getPaynowMerchantEmail();
      if (!merchantEmail) {
        return {
          ok: false,
          provider: this.provider,
          notConfigured: true,
          reason:
            "Paynow merchant credentials (PAYNOW_INTEGRATION_ID / PAYNOW_INTEGRATION_KEY) and Paynow payment link are not configured yet.",
        };
      }

      const paymentLinkUrl = buildPaynowPaymentLink({
        merchantEmail,
        amountCents: input.amountCents,
        reference: input.merchantReference,
        lockFields: true,
      });

      const instructions = [
        `Payment Reference: ${input.merchantReference}`,
        `Amount Due: ${input.currency.toUpperCase()} ${(input.amountCents / 100).toFixed(2)}`,
        `Paynow Merchant: ${merchantEmail}`,
        `Direct Paynow Link: ${paymentLinkUrl}`,
        `Important: Complete your payment on Paynow using reference ${input.merchantReference}. Our Victoria Falls finance desk confirms settlement and issues your official receipt once Paynow clears the transaction (you may also email proof of payment to ${BRAND.email}).`,
      ].join("\n");

      return {
        ok: true,
        mode: "HOSTED_REDIRECT",
        provider: this.provider,
        gatewayRef: `PAYNOW-LINK:${input.merchantReference}`,
        redirectUrl: paymentLinkUrl,
        instructions,
        rawResponse: {
          integrationMode: "PAYMENT_LINK",
          merchantEmail,
          paymentLinkUrl,
        },
      };
    }

    const amountStr = (input.amountCents / 100).toFixed(2);
    const fields: Record<string, string> = {
      id,
      reference: input.merchantReference,
      amount: amountStr,
      additionalinfo: input.description.slice(0, 120),
      returnurl: input.returnUrl,
      resulturl: input.resultUrl,
      authemail: input.customerEmail,
      status: "Message",
    };
    fields.hash = generatePaynowHash(fields, key);

    const body = new URLSearchParams(fields);
    const res = await fetch(PAYNOW_INIT_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: body.toString(),
    });

    const text = await res.text();
    const parsed = Object.fromEntries(new URLSearchParams(text));

    if ((parsed.status || "").toLowerCase() !== "ok" || !parsed.browserurl) {
      return {
        ok: false,
        provider: this.provider,
        reason: parsed.error || "Paynow rejected the initiation request.",
      };
    }

    if (parsed.hash && !verifyPaynowHash(parsed, key)) {
      return {
        ok: false,
        provider: this.provider,
        reason: "Paynow response signature verification failed.",
      };
    }

    return {
      ok: true,
      mode: "HOSTED_REDIRECT",
      provider: this.provider,
      gatewayRef: parsed.pollurl || input.merchantReference,
      redirectUrl: parsed.browserurl,
      pollUrl: parsed.pollurl,
      rawResponse: parsed,
    };
  }

  async verifyCallback(
    payload: Record<string, string>
  ): Promise<PaymentCallbackVerification> {
    const key = process.env.PAYNOW_INTEGRATION_KEY?.trim();
    if (!key) {
      return { valid: false, paid: false, reason: "Paynow key not configured" };
    }

    if (!verifyPaynowHash(payload, key)) {
      return { valid: false, paid: false, reason: "Invalid Paynow SHA-512 hash" };
    }

    const rawStatus = (payload.status || "").toLowerCase();
    const paid = rawStatus === "paid" || rawStatus === "awaiting delivery";
    const amountNum = Number(payload.amount || "0");
    const amountCents = Number.isFinite(amountNum) ? Math.round(amountNum * 100) : undefined;

    return {
      valid: true,
      paid,
      merchantReference: payload.reference,
      gatewayRef: payload.paynowreference || payload.pollurl,
      amountCents,
      currency: "USD",
      rawStatus: payload.status,
    };
  }

  async verifyTransaction(params: {
    gatewayRef: string;
    merchantReference: string;
    pollUrl?: string;
  }): Promise<PaymentCallbackVerification> {
    if (!params.pollUrl && params.gatewayRef.startsWith("PAYNOW-LINK:")) {
      return {
        valid: false,
        paid: false,
        rawStatus: "PENDING_FINANCE_RECONCILIATION",
        reason:
          "Paynow Payment Link payments are confirmed by our Victoria Falls finance desk once Paynow clears the transaction.",
      };
    }

    const pollTarget = params.pollUrl || params.gatewayRef;
    if (!pollTarget || !/^https?:\/\//i.test(pollTarget)) {
      return {
        valid: false,
        paid: false,
        reason: "Missing Paynow pollUrl for server-side verification.",
      };
    }
    const res = await fetch(pollTarget, { method: "POST" });
    const text = await res.text();
    const parsed = Object.fromEntries(new URLSearchParams(text));
    return this.verifyCallback(parsed);
  }
}
