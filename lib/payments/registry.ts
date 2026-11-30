import { PaymentProvider } from "@prisma/client";
import { BankTransferAdapter } from "./bank-transfer";
import { PaynowAdapter } from "./paynow";
import { PesepayAdapter } from "./pesepay";
import type { PaymentGatewayAdapter } from "./types";

const adapters: Record<PaymentProvider, PaymentGatewayAdapter> = {
  PAYNOW: new PaynowAdapter(),
  PESEPAY: new PesepayAdapter(),
  BANK_TRANSFER: new BankTransferAdapter(),
};

export function getPaymentAdapter(provider: PaymentProvider): PaymentGatewayAdapter {
  return adapters[provider];
}

export function listPaymentMethodsStatus() {
  return (Object.values(adapters) as PaymentGatewayAdapter[]).map((adapter) => ({
    provider: adapter.provider,
    displayName: adapter.displayName,
    description: adapter.description,
    configured: adapter.isConfigured(),
  }));
}
