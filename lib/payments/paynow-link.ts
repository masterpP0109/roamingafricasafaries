export const PAYNOW_PAYMENT_LINK_BASE_URL = "https://www.paynow.co.zw/Payment/Link/";
export const PAYNOW_BUTTON_IMAGE_URL =
  "https://www.paynow.co.zw/Content/Buttons/Medium_buttons/button_pay-now_medium.png";
export const DEFAULT_PAYNOW_MERCHANT_EMAIL = "thulani@roamingafricansafaris.co.zw";
export const DEFAULT_PAYNOW_PAYMENT_LINK_URL =
  "https://www.paynow.co.zw/Payment/Link/?q=c2VhcmNoPXRodWxhbmklNDByb2FtaW5nYWZyaWNhbnNhZmFyaXMuY28uencmYW1vdW50PTAuMDAmcmVmZXJlbmNlPSZsPTA%3d";

export type ParsedPaynowPaymentLink = {
  merchantEmail: string;
  amount: string;
  reference: string;
  lockFields: boolean;
};

function encodeBase64Utf8(value: string): string {
  if (typeof Buffer !== "undefined") {
    return Buffer.from(value, "utf8").toString("base64");
  }
  const bytes = new TextEncoder().encode(value);
  let binary = "";
  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }
  return btoa(binary);
}

function decodeBase64Utf8(encoded: string): string {
  if (typeof Buffer !== "undefined") {
    return Buffer.from(encoded, "base64").toString("utf8");
  }
  const binary = atob(encoded);
  const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

/**
 * Parses a Paynow Simple Payment Link URL and extracts its decoded payload fields.
 */
export function parsePaynowPaymentLink(
  linkUrl: string
): ParsedPaynowPaymentLink | null {
  try {
    const url = new URL(linkUrl);
    const q = url.searchParams.get("q");
    if (!q) return null;

    const decoded = decodeBase64Utf8(q);
    const params = new URLSearchParams(decoded);
    const merchantEmail = (params.get("search") || "").trim();
    if (!merchantEmail) return null;

    return {
      merchantEmail,
      amount: params.get("amount") || "0.00",
      reference: params.get("reference") || "",
      lockFields: params.get("l") === "1",
    };
  } catch {
    return null;
  }
}

/**
 * Builds a Paynow Simple Payment Link URL, preserving the exact default link
 * when no amount, reference, or field lock is supplied.
 */
export function buildPaynowPaymentLink(params?: {
  merchantEmail?: string;
  amountCents?: number;
  reference?: string;
  lockFields?: boolean;
}): string {
  const email = (params?.merchantEmail || DEFAULT_PAYNOW_MERCHANT_EMAIL).trim();
  const amountCents =
    typeof params?.amountCents === "number" &&
    Number.isFinite(params.amountCents) &&
    params.amountCents > 0
      ? Math.round(params.amountCents)
      : 0;
  const reference = (params?.reference || "").trim().slice(0, 60);
  const lockFields = Boolean(params?.lockFields);

  if (
    email === DEFAULT_PAYNOW_MERCHANT_EMAIL &&
    amountCents === 0 &&
    !reference &&
    !lockFields
  ) {
    return DEFAULT_PAYNOW_PAYMENT_LINK_URL;
  }

  const raw = `search=${encodeURIComponent(email)}&amount=${(amountCents / 100).toFixed(2)}&reference=${encodeURIComponent(reference)}&l=${lockFields ? "1" : "0"}`;
  const b64 = encodeBase64Utf8(raw);
  return `${PAYNOW_PAYMENT_LINK_BASE_URL}?q=${encodeURIComponent(b64)}`;
}

