import type { Metadata } from "next";
import { PaymentPortalClient } from "@/components/pay/PaymentPortalClient";
import { listPaymentMethodsStatus } from "@/lib/payments/registry";

export const metadata: Metadata = {
  title: "Make a Payment",
  robots: { index: false, follow: false },
};

export default function MakePaymentPage() {
  const methods = listPaymentMethodsStatus();
  return <PaymentPortalClient methods={methods} />;
}

