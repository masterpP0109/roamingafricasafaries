import { PaymentProvider } from "@prisma/client";

export type PaymentInitiateInput = {
  merchantReference: string;
  amountCents: number;
  currency: string;
  description: string;
  customerEmail: string;
  customerName: string;
  customerPhone?: string;
  serviceDate?: string;
  returnUrl: string;
  resultUrl: string;
};

export type PaymentInitiateResult =
  | {
      ok: true;
      mode: "HOSTED_REDIRECT" | "MANUAL_INSTRUCTION";
      provider: PaymentProvider;
      gatewayRef: string;
      redirectUrl?: string;
      pollUrl?: string;
      instructions?: string;
      rawResponse?: Record<string, unknown>;
    }
  | {
      ok: false;
      provider: PaymentProvider;
      reason: string;
      notConfigured?: boolean;
    };

export type PaymentCallbackVerification = {
  valid: boolean;
  paid: boolean;
  merchantReference?: string;
  gatewayRef?: string;
  amountCents?: number;
  currency?: string;
  rawStatus?: string;
  reason?: string;
};

export interface PaymentGatewayAdapter {
  readonly provider: PaymentProvider;
  readonly displayName: string;
  readonly description: string;
  isConfigured(): boolean;
  initiatePayment(input: PaymentInitiateInput): Promise<PaymentInitiateResult>;
  verifyCallback(payload: Record<string, string>): Promise<PaymentCallbackVerification>;
  verifyTransaction?(params: {
    gatewayRef: string;
    merchantReference: string;
    pollUrl?: string;
  }): Promise<PaymentCallbackVerification>;
}
