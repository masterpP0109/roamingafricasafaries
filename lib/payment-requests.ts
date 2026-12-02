import crypto from "node:crypto";
import { PaymentRequestStatus } from "@prisma/client";
import { BRAND, getAppUrl } from "@/lib/brand";
import { formatUsd } from "@/lib/money";

export const SUPPORTED_PAYMENT_CURRENCIES = [
  "USD",
  "ZAR",
  "ZWG",
  "GBP",
  "EUR",
] as const;

export type SupportedPaymentCurrency =
  (typeof SUPPORTED_PAYMENT_CURRENCIES)[number];

export function formatMoney(
  cents: number | null | undefined,
  currency: string = "USD"
): string {
  if (cents === null || cents === undefined) return "Tailored on request";
  const upper = (currency || "USD").toUpperCase();
  if (upper === "USD") return formatUsd(cents);

  const amount = cents / 100;
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: upper,
      minimumFractionDigits: cents % 100 === 0 ? 0 : 2,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `${upper} ${amount.toFixed(2)}`;
  }
}

function getTokenEncryptionKey(): Buffer {
  const secret =
    process.env.SESSION_SECRET?.trim() ||
    "roaming-africa-dev-fallback-key-replace-in-production";
  return crypto.createHash("sha256").update(secret).digest();
}

export function encryptPaymentToken(rawToken: string): string {
  const key = getTokenEncryptionKey();
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
  const encrypted = Buffer.concat([
    cipher.update(rawToken, "utf8"),
    cipher.final(),
  ]);
  const tag = cipher.getAuthTag();
  return `${iv.toString("hex")}.${tag.toString("hex")}.${encrypted.toString("hex")}`;
}

export function decryptPaymentToken(payload: string | null | undefined): string | null {
  if (!payload) return null;
  const parts = payload.split(".");
  if (parts.length !== 3) return null;
  try {
    const key = getTokenEncryptionKey();
    const iv = Buffer.from(parts[0], "hex");
    const tag = Buffer.from(parts[1], "hex");
    const data = Buffer.from(parts[2], "hex");
    const decipher = crypto.createDecipheriv("aes-256-gcm", key, iv);
    decipher.setAuthTag(tag);
    return Buffer.concat([decipher.update(data), decipher.final()]).toString("utf8");
  } catch {
    return null;
  }
}

export function buildPublicPaymentUrl(rawToken: string): string {
  return `${getAppUrl()}/pay/${encodeURIComponent(rawToken)}`;
}

export function maskEmail(email: string): string {
  const [local, domain] = email.split("@");
  if (!local || !domain) return "***";
  const prefix = local.slice(0, Math.min(2, local.length));
  return `${prefix}***@${domain}`;
}

export function buildPaymentRequestWhatsAppUrl(input: {
  phone?: string | null;
  referenceCode: string;
  title: string;
  amountFormatted: string;
  paymentUrl: string;
}): string {
  const msg = [
    `Hello from ${BRAND.displayName}.`,
    `Your secure payment request (${input.referenceCode}) for "${input.title}" is ready.`,
    `Amount payable: ${input.amountFormatted}`,
    `Complete payment securely here: ${input.paymentUrl}`,
    `Questions? Reply here or email ${BRAND.email}.`,
  ].join("\n\n");

  const digits = (input.phone || "").replace(/\D+/g, "");
  if (digits.length >= 9) {
    return `https://wa.me/${digits}?text=${encodeURIComponent(msg)}`;
  }
  return `https://wa.me/?text=${encodeURIComponent(msg)}`;
}

export type PaymentRequestItemInput = {
  title: string;
  description?: string | null;
  quantity: number;
  unitPriceCents: number;
};

export function computePaymentRequestTotals(
  items: PaymentRequestItemInput[],
  discountCents = 0,
  taxCents = 0
): {
  normalizedItems: Array<PaymentRequestItemInput & { totalCents: number; sortOrder: number }>;
  subtotalCents: number;
  discountCents: number;
  taxCents: number;
  totalCents: number;
} {
  if (!Array.isArray(items) || items.length === 0) {
    throw new Error("At least one payment line item is required.");
  }
  if (discountCents < 0 || taxCents < 0) {
    throw new Error("Discount and tax values must be zero or positive.");
  }

  let subtotalCents = 0;
  const normalizedItems = items.map((item, idx) => {
    if (!item.title.trim()) {
      throw new Error("Line item title is required.");
    }
    if (!Number.isInteger(item.quantity) || item.quantity < 1) {
      throw new Error("Line item quantity must be at least 1.");
    }
    if (!Number.isInteger(item.unitPriceCents) || item.unitPriceCents < 0) {
      throw new Error("Line item unit price must be a valid integer in cents.");
    }
    const totalCents = item.quantity * item.unitPriceCents;
    subtotalCents += totalCents;
    return {
      title: item.title.trim(),
      description: item.description?.trim() || null,
      quantity: item.quantity,
      unitPriceCents: item.unitPriceCents,
      totalCents,
      sortOrder: idx + 1,
    };
  });

  if (discountCents > subtotalCents) {
    throw new Error("Discount cannot exceed the subtotal.");
  }

  const totalCents = Math.max(0, subtotalCents - discountCents + taxCents);
  if (totalCents <= 0) {
    throw new Error("Total booking amount must be greater than zero.");
  }

  return {
    normalizedItems,
    subtotalCents,
    discountCents,
    taxCents,
    totalCents,
  };
}

export function computePayableAmountCents(req: {
  totalCents: number;
  paidCents: number;
  amountDueCents: number;
  status: PaymentRequestStatus;
  expiresAt: Date | null;
}): {
  ok: true;
  payableCents: number;
  outstandingCents: number;
} | {
  ok: false;
  reason: string;
} {
  if (req.status === PaymentRequestStatus.CANCELLED) {
    return { ok: false, reason: "This payment link has been cancelled by an administrator." };
  }
  if (
    req.status === PaymentRequestStatus.EXPIRED ||
    (req.expiresAt && req.expiresAt.getTime() < Date.now())
  ) {
    return { ok: false, reason: "This payment link has expired. Please request an updated link." };
  }
  if (req.status === PaymentRequestStatus.PAID) {
    return { ok: false, reason: "This payment request has already been paid in full." };
  }
  if (req.status === PaymentRequestStatus.REFUNDED) {
    return { ok: false, reason: "This payment request has been refunded." };
  }

  const outstandingCents = Math.max(0, req.totalCents - req.paidCents);
  if (outstandingCents <= 0) {
    return { ok: false, reason: "No outstanding balance remains on this request." };
  }

  const payableCents = Math.min(Math.max(0, req.amountDueCents), outstandingCents);
  if (payableCents <= 0) {
    return { ok: false, reason: "No payable tranche is currently open on this link." };
  }

  return {
    ok: true,
    payableCents,
    outstandingCents,
  };
}

export function recalculatePaymentRequestStatus(input: {
  totalCents: number;
  paidCents: number;
  refundedCents: number;
}): PaymentRequestStatus {
  if (input.refundedCents > 0) {
    return input.refundedCents >= input.paidCents
      ? PaymentRequestStatus.REFUNDED
      : PaymentRequestStatus.PARTIALLY_REFUNDED;
  }
  if (input.paidCents >= input.totalCents) {
    return PaymentRequestStatus.PAID;
  }
  if (input.paidCents > 0) {
    return PaymentRequestStatus.PARTIALLY_PAID;
  }
  return PaymentRequestStatus.AWAITING_PAYMENT;
}
