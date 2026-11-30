import { PaymentProvider } from "@prisma/client";
import { BRAND } from "@/lib/brand";
import type {
  PaymentCallbackVerification,
  PaymentGatewayAdapter,
  PaymentInitiateInput,
  PaymentInitiateResult,
} from "./types";

export class BankTransferAdapter implements PaymentGatewayAdapter {
  readonly provider = PaymentProvider.BANK_TRANSFER;
  readonly displayName = "Bank Transfer / EFT (Finance-Reconciled)";
  readonly description =
    "Reserve with a unique server-generated payment reference and settle via direct USD bank transfer, reconciled by our Victoria Falls finance desk.";

  isConfigured(): boolean {
    return true;
  }

  async initiatePayment(input: PaymentInitiateInput): Promise<PaymentInitiateResult> {
    const accountName =
      process.env.BANK_TRANSFER_ACCOUNT_NAME ||
      `${BRAND.registeredTradingName} (Confirm Account Name)`;
    const bankName =
      process.env.BANK_TRANSFER_BANK_NAME || "Pending Company Bank Confirmation";
    const accountNumber =
      process.env.BANK_TRANSFER_ACCOUNT_NUMBER || "PENDING_CONFIRMATION";
    const swiftCode = process.env.BANK_TRANSFER_SWIFT_CODE || "CONFIRM_SWIFT";

    const instructions = [
      `Payment Reference: ${input.merchantReference}`,
      `Amount Due: USD ${(input.amountCents / 100).toFixed(2)}`,
      `Account Name: ${accountName}`,
      `Bank: ${bankName}`,
      `Account Number: ${accountNumber}`,
      `SWIFT / Branch: ${swiftCode}`,
      `Important: Quote ${input.merchantReference} on your transfer narration and email proof of payment to ${BRAND.email}. Your booking status advances once our finance desk verifies settlement.`,
    ].join("\n");

    return {
      ok: true,
      mode: "MANUAL_INSTRUCTION",
      provider: this.provider,
      gatewayRef: input.merchantReference,
      instructions,
    };
  }

  async verifyCallback(): Promise<PaymentCallbackVerification> {
    return {
      valid: false,
      paid: false,
      reason: "Bank transfers require authenticated finance staff reconciliation.",
    };
  }
}
