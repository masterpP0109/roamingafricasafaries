import { PaymentProvider } from "@prisma/client";
import type {
  PaymentCallbackVerification,
  PaymentGatewayAdapter,
  PaymentInitiateInput,
  PaymentInitiateResult,
} from "./types";

const DEFAULT_DPO_API_URL = "https://secure.3gdirectpay.com/API/v6/";
const DPO_PAY_HOSTED_URL = "https://secure.3gdirectpay.com/payv3.php";

function escapeXml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

export function parseDpoXmlTag(xml: string, tag: string): string | undefined {
  const regex = new RegExp(`<${tag}>([\\s\\S]*?)</${tag}>`, "i");
  const match = xml.match(regex);
  return match ? match[1].trim() : undefined;
}

export function buildDpoCreateTokenXml(input: {
  companyToken: string;
  serviceType: string;
  amountCents: number;
  currency: string;
  merchantReference: string;
  description: string;
  customerEmail: string;
  customerName: string;
  redirectUrl: string;
  backUrl: string;
  serviceDate?: string;
}): string {
  const amountStr = (input.amountCents / 100).toFixed(2);
  const serviceDate =
    input.serviceDate ||
    new Date().toISOString().slice(0, 19).replace("T", " ");
  const [firstName, ...rest] = input.customerName.trim().split(/\s+/);
  const lastName = rest.join(" ") || "Traveller";

  return [
    '<?xml version="1.0" encoding="utf-8"?>',
    "<API3G>",
    `  <CompanyToken>${escapeXml(input.companyToken)}</CompanyToken>`,
    "  <Request>createToken</Request>",
    "  <Transaction>",
    `    <PaymentAmount>${amountStr}</PaymentAmount>`,
    `    <PaymentCurrency>${escapeXml(input.currency.toUpperCase())}</PaymentCurrency>`,
    `    <CompanyRef>${escapeXml(input.merchantReference)}</CompanyRef>`,
    `    <RedirectURL>${escapeXml(input.redirectUrl)}</RedirectURL>`,
    `    <BackURL>${escapeXml(input.backUrl)}</BackURL>`,
    "    <CompanyRefUnique>0</CompanyRefUnique>",
    "    <PTL>24</PTL>",
    `    <customerEmail>${escapeXml(input.customerEmail)}</customerEmail>`,
    `    <customerFirstName>${escapeXml(firstName || "Guest")}</customerFirstName>`,
    `    <customerLastName>${escapeXml(lastName)}</customerLastName>`,
    "  </Transaction>",
    "  <Services>",
    "    <Service>",
    `      <ServiceType>${escapeXml(input.serviceType)}</ServiceType>`,
    `      <ServiceDescription>${escapeXml(input.description.slice(0, 140))}</ServiceDescription>`,
    `      <ServiceDate>${escapeXml(serviceDate)}</ServiceDate>`,
    "    </Service>",
    "  </Services>",
    "</API3G>",
  ].join("\n");
}

export function buildDpoVerifyTokenXml(
  companyToken: string,
  transactionToken: string
): string {
  return [
    '<?xml version="1.0" encoding="utf-8"?>',
    "<API3G>",
    `  <CompanyToken>${escapeXml(companyToken)}</CompanyToken>`,
    "  <Request>verifyToken</Request>",
    `  <TransactionToken>${escapeXml(transactionToken)}</TransactionToken>`,
    "</API3G>",
  ].join("\n");
}

export function parseDpoVerifyResponse(xml: string): PaymentCallbackVerification {
  const result = parseDpoXmlTag(xml, "Result");
  const resultDescr =
    parseDpoXmlTag(xml, "ResultExplanation") ||
    parseDpoXmlTag(xml, "ResultDescr");
  const companyRef = parseDpoXmlTag(xml, "CompanyRef");
  const approval = parseDpoXmlTag(xml, "TransactionApproval");
  const amountRaw =
    parseDpoXmlTag(xml, "TransactionAmount") ||
    parseDpoXmlTag(xml, "AuthorizedAmount");
  const currency = parseDpoXmlTag(xml, "TransactionCurrency") || "USD";

  if (!result) {
    return {
      valid: false,
      paid: false,
      reason: "Invalid or empty DPO verifyToken XML response.",
    };
  }

  // DPO API v6 returns Result "000" (or "00") when transaction payment is complete & approved
  const paid = result === "000" || result === "00";
  const amountNum = amountRaw ? Number(amountRaw) : NaN;
  const amountCents = Number.isFinite(amountNum)
    ? Math.round(amountNum * 100)
    : undefined;

  return {
    valid: true,
    paid,
    merchantReference: companyRef,
    gatewayRef: approval,
    amountCents,
    currency: currency.toUpperCase(),
    rawStatus: `${result}${resultDescr ? ` — ${resultDescr}` : ""}`,
  };
}

export class DpoPayAdapter implements PaymentGatewayAdapter {
  readonly provider = PaymentProvider.DPO_PAY;
  readonly displayName =
    "DPO Pay by Network (Visa, Mastercard, International Cards)";
  readonly description =
    "Hosted international card checkout supporting Visa, Mastercard, and regional mobile/bank methods when DPO merchant credentials are active.";

  isConfigured(): boolean {
    return Boolean(
      process.env.DPO_COMPANY_TOKEN?.trim() &&
        process.env.DPO_SERVICE_TYPE?.trim()
    );
  }

  async initiatePayment(
    input: PaymentInitiateInput
  ): Promise<PaymentInitiateResult> {
    const companyToken = process.env.DPO_COMPANY_TOKEN?.trim();
    const serviceType = process.env.DPO_SERVICE_TYPE?.trim();
    const apiUrl = process.env.DPO_API_URL?.trim() || DEFAULT_DPO_API_URL;

    if (!companyToken || !serviceType) {
      return {
        ok: false,
        provider: this.provider,
        notConfigured: true,
        reason:
          "DPO Pay merchant credentials (DPO_COMPANY_TOKEN / DPO_SERVICE_TYPE) are not configured yet.",
      };
    }

    const xmlPayload = buildDpoCreateTokenXml({
      companyToken,
      serviceType,
      amountCents: input.amountCents,
      currency: input.currency,
      merchantReference: input.merchantReference,
      description: input.description,
      customerEmail: input.customerEmail,
      customerName: input.customerName,
      redirectUrl: input.returnUrl,
      backUrl: input.returnUrl,
      serviceDate: input.serviceDate,
    });

    const res = await fetch(apiUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/xml; charset=utf-8",
        Accept: "application/xml",
      },
      body: xmlPayload,
    });

    const xml = await res.text();
    const result = parseDpoXmlTag(xml, "Result");
    const transToken = parseDpoXmlTag(xml, "TransToken");
    const explanation = parseDpoXmlTag(xml, "ResultExplanation");

    if ((result !== "000" && result !== "00") || !transToken) {
      return {
        ok: false,
        provider: this.provider,
        reason: explanation || "DPO Pay rejected the createToken request.",
      };
    }

    return {
      ok: true,
      mode: "HOSTED_REDIRECT",
      provider: this.provider,
      gatewayRef: transToken,
      redirectUrl: `${DPO_PAY_HOSTED_URL}?ID=${encodeURIComponent(transToken)}`,
      rawResponse: { result, transToken, explanation },
    };
  }

  async verifyTransaction(params: {
    gatewayRef: string;
    merchantReference: string;
  }): Promise<PaymentCallbackVerification> {
    const companyToken = process.env.DPO_COMPANY_TOKEN?.trim();
    const apiUrl = process.env.DPO_API_URL?.trim() || DEFAULT_DPO_API_URL;

    if (!companyToken) {
      return {
        valid: false,
        paid: false,
        reason: "DPO_COMPANY_TOKEN is not configured.",
      };
    }
    if (!params.gatewayRef) {
      return {
        valid: false,
        paid: false,
        reason: "Missing DPO TransToken for verification.",
      };
    }

    const xmlBody = buildDpoVerifyTokenXml(companyToken, params.gatewayRef);
    const res = await fetch(apiUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/xml; charset=utf-8",
        Accept: "application/xml",
      },
      body: xmlBody,
    });

    const xml = await res.text();
    const parsed = parseDpoVerifyResponse(xml);
    return {
      ...parsed,
      merchantReference: parsed.merchantReference || params.merchantReference,
      gatewayRef: parsed.gatewayRef || params.gatewayRef,
    };
  }

  async verifyCallback(
    payload: Record<string, string>
  ): Promise<PaymentCallbackVerification> {
    const token =
      payload.TransactionToken || payload.TransID || payload.transToken || "";
    const companyRef = payload.CompanyRef || payload.reference || "";
    if (!token) {
      return {
        valid: false,
        paid: false,
        reason: "Missing TransactionToken in DPO callback.",
      };
    }
    // Never trust redirect parameters directly — perform authoritative server-to-server verifyToken
    return this.verifyTransaction({
      gatewayRef: token,
      merchantReference: companyRef,
    });
  }
}
