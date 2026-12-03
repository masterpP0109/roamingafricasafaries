import crypto from "node:crypto";
import { decryptPaymentToken, encryptPaymentToken } from "@/lib/payment-requests";

export const DIRECT_PAYMENT_MARKER = "[DIRECT_PAYMENT]";

type PortalTokenPayload = {
  purpose: "BOOKING_PORTAL_ACCESS";
  email: string;
  iat: number;
  exp: number;
  nonce: string;
};

export function createCustomerPortalToken(
  email: string,
  ttlMs = 30 * 60 * 1000
): string {
  const normalized = email.trim().toLowerCase();
  const now = Date.now();
  const payload: PortalTokenPayload = {
    purpose: "BOOKING_PORTAL_ACCESS",
    email: normalized,
    iat: now,
    exp: now + ttlMs,
    nonce: crypto.randomBytes(12).toString("hex"),
  };
  return encryptPaymentToken(JSON.stringify(payload));
}

export function verifyCustomerPortalToken(
  rawToken: string
): { ok: true; email: string; expiresAt: number } | { ok: false; reason: string } {
  if (!rawToken || rawToken.length < 16) {
    return { ok: false, reason: "Invalid or expired verification link." };
  }

  let candidate = rawToken;
  try {
    candidate = decodeURIComponent(rawToken);
  } catch {
    candidate = rawToken;
  }
  if (!/^[0-9a-f]{24}\.[0-9a-f]{32}\.[0-9a-f]+$/i.test(candidate)) {
    return { ok: false, reason: "Invalid or expired verification link." };
  }

  const decodedStr = decryptPaymentToken(candidate);

  if (!decodedStr) {
    return { ok: false, reason: "Invalid or expired verification link." };
  }

  try {
    const parsed = JSON.parse(decodedStr) as Partial<PortalTokenPayload>;
    if (
      parsed.purpose !== "BOOKING_PORTAL_ACCESS" ||
      typeof parsed.email !== "string" ||
      !parsed.email.includes("@") ||
      typeof parsed.exp !== "number"
    ) {
      return { ok: false, reason: "Invalid or expired verification link." };
    }

    if (Date.now() >= parsed.exp) {
      return {
        ok: false,
        reason: "This verification link has expired. Please request a new link.",
      };
    }

    return {
      ok: true,
      email: parsed.email.trim().toLowerCase(),
      expiresAt: parsed.exp,
    };
  } catch {
    return { ok: false, reason: "Invalid or expired verification link." };
  }
}

export function formatDirectPaymentInternalNote(input: {
  purpose: string;
  customerReference?: string | null;
  notes?: string | null;
}): string {
  const lines = [DIRECT_PAYMENT_MARKER, `Purpose: ${input.purpose.trim()}`];
  if (input.customerReference?.trim()) {
    lines.push(`Customer Reference: ${input.customerReference.trim()}`);
  }
  if (input.notes?.trim()) {
    lines.push(`Customer Notes: ${input.notes.trim()}`);
  }
  return lines.join("\n");
}

export function parseDirectPaymentMeta(internalNotes?: string | null): {
  isDirectPayment: boolean;
  customerReference: string | null;
} {
  if (!internalNotes) {
    return { isDirectPayment: false, customerReference: null };
  }
  const isDirectPayment = internalNotes.includes(DIRECT_PAYMENT_MARKER);
  const refMatch = internalNotes.match(/^Customer Reference:\s*(.+)$/m);
  return {
    isDirectPayment,
    customerReference: refMatch?.[1]?.trim() || null,
  };
}

export function isUnallocatedPaymentRequest(req: {
  bookingId: string | null;
  quotationId: string | null;
}): boolean {
  return !req.bookingId && !req.quotationId;
}
