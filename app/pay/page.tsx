import { Suspense } from "react";
import type { Metadata } from "next";
import { PaymentPortalClient } from "@/components/pay/PaymentPortalClient";

export const metadata: Metadata = {
  title: "Make a Payment",
  robots: { index: false, follow: false },
};

async function PayLandingContent({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const rawMode = typeof sp.mode === "string" ? sp.mode : undefined;
  const initialView =
    rawMode === "direct" || rawMode === "find" ? rawMode : "choose";
  return <PaymentPortalClient initialView={initialView} />;
}

export default function MakePaymentPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <Suspense fallback={<PaymentPortalClient initialView="choose" />}>
      <PayLandingContent searchParams={searchParams} />
    </Suspense>
  );
}
