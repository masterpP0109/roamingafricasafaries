import nodemailer from "nodemailer";
import type { Transporter } from "nodemailer";
import { db } from "@/lib/db";
import { BRAND } from "@/lib/brand";

export type TransactionalEmailInput = {
  recipient: string;
  subject: string;
  templateKey:
    | "ENQUIRY_ACKNOWLEDGEMENT"
    | "REQUEST_ACKNOWLEDGEMENT"
    | "QUOTATION_DELIVERY"
    | "QUOTATION_EXPIRY_REMINDER"
    | "QUOTATION_ACCEPTED"
    | "QUOTATION_REVISION_REQUESTED"
    | "BOOKING_ACCESS_LINK"
    | "PAYMENT_REQUEST"
    | "PAYMENT_INSTRUCTIONS"
    | "PAYMENT_RECEIPT"
    | "PAYMENT_ALLOCATED"
    | "PAYMENT_FAILED"
    | "ADMIN_PAYMENT_ALERT"
    | "ADMIN_ENQUIRY_ALERT"
    | "ADMIN_BOOKING_ALERT"
    | "BALANCE_REMINDER"
    | "FULL_PAYMENT_CONFIRMATION"
    | "PRE_ARRIVAL_BRIEFING"
    | "BOOKING_CONFIRMATION"
    | "CANCELLATION_REFUND"
    | "POST_SAFARI_REVIEW"
    | "PASSWORD_RESET"
    | "STAFF_ACCOUNT_ALERT"
    | "SMTP_TEST";
  bodyPreview: string;
  heading?: string;
  html?: string;
  replyTo?: string;
  enquiryId?: string;
  quotationId?: string;
  bookingId?: string;
  paymentRequestId?: string;
};

export type SmtpConfig = {
  host: string;
  port: number;
  secure: boolean;
  user: string;
  pass: string;
  from: string;
  replyTo: string;
};

export function getSmtpConfig(): SmtpConfig {
  const host = process.env.SMTP_HOST?.trim() || "";
  const rawPort = Number(process.env.SMTP_PORT || "587");
  const port = Number.isFinite(rawPort) && rawPort > 0 ? rawPort : 587;
  const secure = process.env.SMTP_SECURE === "true" || port === 465;
  const user = process.env.SMTP_USER?.trim() || "";
  const pass = process.env.SMTP_PASS || "";
  const from = process.env.SMTP_FROM?.trim() || "";
  const replyTo = process.env.SMTP_REPLY_TO?.trim() || BRAND.email;

  return { host, port, secure, user, pass, from, replyTo };
}

export function isSmtpConfigured(): boolean {
  const cfg = getSmtpConfig();
  return Boolean(cfg.host && cfg.user && cfg.pass && cfg.from);
}

export function getAdminNotificationRecipient(): string {
  return process.env.ADMIN_NOTIFICATION_EMAIL?.trim() || BRAND.email;
}

let cachedTransporterKey: string | null = null;
let cachedTransporter: Transporter | null = null;

function getSmtpTransporter(): Transporter {
  const cfg = getSmtpConfig();
  const key = `${cfg.host}|${cfg.port}|${cfg.secure}|${cfg.user}`;
  if (cachedTransporter && cachedTransporterKey === key) {
    return cachedTransporter;
  }
  cachedTransporterKey = key;
  cachedTransporter = nodemailer.createTransport({
    host: cfg.host,
    port: cfg.port,
    secure: cfg.secure,
    auth: {
      user: cfg.user,
      pass: cfg.pass,
    },
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000,
  });
  return cachedTransporter;
}

export async function verifySmtpConnection(): Promise<{
  ok: boolean;
  host: string;
  port: number;
  secure: boolean;
  error?: string;
}> {
  const cfg = getSmtpConfig();
  if (!isSmtpConfigured()) {
    return {
      ok: false,
      host: cfg.host,
      port: cfg.port,
      secure: cfg.secure,
      error: "SMTP environment variables are incomplete.",
    };
  }

  try {
    await getSmtpTransporter().verify();
    return {
      ok: true,
      host: cfg.host,
      port: cfg.port,
      secure: cfg.secure,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : "SMTP verification failed";
    return {
      ok: false,
      host: cfg.host,
      port: cfg.port,
      secure: cfg.secure,
      error: message.slice(0, 500),
    };
  }
}

export function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function linkifyEscapedLine(line: string): string {
  const urlRegex = /(https?:\/\/[^\s<>"']+)/g;
  const parts = line.split(urlRegex);
  return parts
    .map((part, index) => {
      if (index % 2 === 1) {
        const match = part.match(/^(https?:\/\/[^\s<>"']*?)([.,;:!?)]*)$/);
        const cleanUrl = match ? match[1] : part;
        const trailing = match ? match[2] : "";
        const safeUrl = escapeHtml(cleanUrl);
        return `<a href="${safeUrl}" style="color:#B4520B;text-decoration:underline;word-break:break-all;">${safeUrl}</a>${escapeHtml(trailing)}`;
      }
      return escapeHtml(part);
    })
    .join("");
}

export function textToBrandedEmailHtml(
  heading: string,
  plainText: string
): string {
  const cleanedLines = plainText
    .replace(/\r\n/g, "\n")
    .split("\n")
    .filter((line) => !/^[=-]{5,}$/.test(line.trim()));

  const blocks = cleanedLines
    .join("\n")
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean);

  const bodyHtml = blocks
    .map((block) => {
      const htmlLines = block
        .split("\n")
        .map((line) => linkifyEscapedLine(line))
        .join("<br />");
      return `<p style="margin:0 0 12px;">${htmlLines}</p>`;
    })
    .join("\n");

  return renderBrandedEmailHtml(heading, bodyHtml);
}

export function renderBrandedEmailText(
  heading: string,
  body: string
): string {
  return [
    `${BRAND.displayName} (${BRAND.location})`,
    "=========================================",
    heading,
    "",
    body,
    "",
    "-----------------------------------------",
    `Need assistance? Reply to ${BRAND.email} or WhatsApp ${BRAND.phones[0]}.`,
  ].join("\n");
}

export function renderBrandedEmailHtml(
  heading: string,
  bodyHtml: string
): string {
  const baseUrl = BRAND.websiteUrl.endsWith("/")
    ? BRAND.websiteUrl.slice(0, -1)
    : BRAND.websiteUrl;
  const logoUrl = `${baseUrl}/images/logo/roamingAfricaLogo.jpeg`;
  return `<!DOCTYPE html>
<html lang="en">
<body style="margin:0;padding:24px;background:#F3ECE0;font-family:Georgia,serif;color:#231F1C;">
  <table role="presentation" style="max-width:620px;margin:0 auto;background:#FAF6EE;border:1px solid #E5DAC9;">
    <tr>
      <td style="background:#161412;padding:20px 24px;border-bottom:2px solid #EA7D19;">
        <img src="${logoUrl}" alt="${escapeHtml(BRAND.displayName)}" height="38" style="display:inline-block;vertical-align:middle;border-radius:4px;" />
        <span style="margin-left:12px;color:#FAF6EE;font-size:16px;font-weight:600;vertical-align:middle;">${escapeHtml(BRAND.displayName)}</span>
      </td>
    </tr>
    <tr>
      <td style="padding:28px 24px;font-family:system-ui,-apple-system,sans-serif;font-size:14px;line-height:1.6;color:#231F1C;">
        <h1 style="margin:0 0 16px;font-family:Georgia,serif;font-size:24px;color:#161412;">${escapeHtml(heading)}</h1>
        ${bodyHtml}
      </td>
    </tr>
    <tr>
      <td style="padding:16px 24px;background:#F3ECE0;border-top:1px solid #E5DAC9;font-family:system-ui,sans-serif;font-size:12px;color:#59524C;">
        ${escapeHtml(BRAND.displayName)} · ${escapeHtml(BRAND.location)} · ${escapeHtml(BRAND.email)} · WhatsApp ${escapeHtml(BRAND.phones[0])}
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export async function logAndDispatchTransactionalEmail(
  input: TransactionalEmailInput
) {
  const configured = isSmtpConfigured();

  if (!configured) {
    // When SMTP credentials are not configured in staging/local, record an honest LOGGED_AWAITING_SMTP log
    // rather than pretending external email delivery succeeded.
    return db.communicationLog.create({
      data: {
        channel: "EMAIL",
        recipient: input.recipient,
        subject: input.subject,
        templateKey: input.templateKey,
        bodyPreview: input.bodyPreview.slice(0, 1200),
        status: "LOGGED_AWAITING_SMTP",
        enquiryId: input.enquiryId,
        quotationId: input.quotationId,
        bookingId: input.bookingId,
        paymentRequestId: input.paymentRequestId,
      },
    });
  }

  const cfg = getSmtpConfig();
  const html =
    input.html ??
    textToBrandedEmailHtml(input.heading ?? input.subject, input.bodyPreview);

  let status = "SENT";
  let errorText: string | null = null;

  try {
    await getSmtpTransporter().sendMail({
      from: cfg.from,
      to: input.recipient,
      replyTo: input.replyTo || cfg.replyTo,
      subject: input.subject,
      text: input.bodyPreview,
      html,
    });
  } catch (err) {
    console.error("Transactional email dispatch failed:", err);
    status = "FAILED";
    errorText = (err instanceof Error ? err.message : "Unknown SMTP error").slice(
      0,
      500
    );
  }

  return db.communicationLog.create({
    data: {
      channel: "EMAIL",
      recipient: input.recipient,
      subject: input.subject,
      templateKey: input.templateKey,
      bodyPreview: input.bodyPreview.slice(0, 1200),
      status,
      errorText,
      enquiryId: input.enquiryId,
      quotationId: input.quotationId,
      bookingId: input.bookingId,
      paymentRequestId: input.paymentRequestId,
    },
  });
}

export async function retryCommunicationLog(logId: string) {
  const existing = await db.communicationLog.findUnique({
    where: { id: logId },
  });
  if (!existing) {
    return null;
  }

  if (!isSmtpConfigured()) {
    return db.communicationLog.update({
      where: { id: logId },
      data: {
        status: "LOGGED_AWAITING_SMTP",
        errorText: "SMTP environment variables are not configured.",
        retryCount: { increment: 1 },
      },
    });
  }

  const cfg = getSmtpConfig();
  const body = existing.bodyPreview || existing.subject;
  const html = textToBrandedEmailHtml(existing.subject, body);

  let status = "SENT";
  let errorText: string | null = null;

  try {
    await getSmtpTransporter().sendMail({
      from: cfg.from,
      to: existing.recipient,
      replyTo: cfg.replyTo,
      subject: existing.subject,
      text: body,
      html,
    });
  } catch (err) {
    console.error("Transactional email retry failed:", err);
    status = "FAILED";
    errorText = (err instanceof Error ? err.message : "Unknown SMTP error").slice(
      0,
      500
    );
  }

  return db.communicationLog.update({
    where: { id: logId },
    data: {
      status,
      errorText,
      retryCount: { increment: 1 },
    },
  });
}
