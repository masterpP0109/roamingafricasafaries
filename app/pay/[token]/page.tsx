import { Suspense } from "react";
import type { Metadata } from "next";
import { PublicPaymentClient } from "@/components/pay/PublicPaymentClient";

export const metadata: Metadata = {
  title: "Secure Payment Request",
  robots: { index: false, follow: false },
};

async function PayContent({
  params,
  searchParams,
}: {
  params: Promise<{ token: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [{ token }, sp] = await Promise.all([params, searchParams]);
  const returned = sp.returned === "1";
  const ref = typeof sp.ref === "string" ? sp.ref : undefined;
  const transToken =
    typeof sp.TransactionToken === "string"
      ? sp.TransactionToken
      : typeof sp.TransID === "string"
        ? sp.TransID
        : undefined;

  return (
    <PublicPaymentClient
      token={token}
      returnedFromGateway={returned}
      returnedRef={ref}
      returnedTransToken={transToken}
    />
  );
}

export default function PublicPaymentPage({
  params,
  searchParams,
}: {
  params: Promise<{ token: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#F3ECE0] text-sm text-[#59524C]">
          Loading secure payment interface...
        </div>
      }
    >
      <PayContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}
