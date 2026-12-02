import { PaymentProvider } from "@prisma/client";
import { BankTransferAdapter } from "./bank-transfer";
import { DpoPayAdapter } from "./dpo";
import { PaynowAdapter } from "./paynow";
import { PesepayAdapter } from "./pesepay";
import { ZbSmilePayAdapter } from "./zb-smilepay";
import type { PaymentGatewayAdapter } from "./types";

const adapters: Record<PaymentProvider, PaymentGatewayAdapter> = {
  DPO_PAY: new DpoPayAdapter(),
  PAYNOW: new PaynowAdapter(),
  PESEPAY: new PesepayAdapter(),
  ZB_SMILE_PAY: new ZbSmilePayAdapter(),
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
