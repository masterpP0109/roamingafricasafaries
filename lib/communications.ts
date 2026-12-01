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
    | "PAYMENT_REQUEST"
    | "PAYMENT_RECEIPT"
    | "BALANCE_REMINDER"
    | "FULL_PAYMENT_CONFIRMATION"
    | "PRE_ARRIVAL_BRIEFING"
    | "BOOKING_CONFIRMATION"
    | "CANCELLATION_REFUND"
    | "POST_SAFARI_REVIEW";
  bodyPreview: string;
  enquiryId?: string;
  quotationId?: string;
  bookingId?: string;
};

export function isSmtpConfigured(): boolean {
  return Boolean(
    process.env.SMTP_HOST &&
      process.env.SMTP_USER &&
      process.env.SMTP_PASS &&
      process.env.SMTP_FROM
  );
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

export async function logAndDispatchTransactionalEmail(
  input: TransactionalEmailInput
) {
  const configured = isSmtpConfigured();

  // When SMTP credentials are not configured in staging/local, record an honest LOGGED_AWAITING_SMTP log
  // rather than pretending external email delivery succeeded.
  const status = configured ? "QUEUED_FOR_SMTP" : "LOGGED_AWAITING_SMTP";

  return db.communicationLog.create({
    data: {
      channel: "EMAIL",
      recipient: input.recipient,
      subject: input.subject,
      templateKey: input.templateKey,
      bodyPreview: input.bodyPreview.slice(0, 1200),
      status,
      enquiryId: input.enquiryId,
      quotationId: input.quotationId,
      bookingId: input.bookingId,
    },
  });
}
