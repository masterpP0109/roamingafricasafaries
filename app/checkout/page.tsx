import { Suspense } from "react";
import type { Metadata } from "next";
import { CheckoutFlowClient } from "@/components/checkout/CheckoutFlowClient";

export const metadata: Metadata = {
  title: "Secure Checkout",
  robots: { index: false, follow: false },
};

export default function CheckoutPage() {
  return (
    <Suspense fallback={<div className="p-16 text-center text-sm">Loading checkout...</div>}>
      <CheckoutFlowClient />
    </Suspense>
  );
}
