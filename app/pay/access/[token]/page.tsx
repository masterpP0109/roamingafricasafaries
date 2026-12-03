import { Suspense } from "react";
import type { Metadata } from "next";
import { CustomerBookingsPortalClient } from "@/components/pay/CustomerBookingsPortalClient";

export const metadata: Metadata = {
  title: "Your Bookings & Payments",
  robots: { index: false, follow: false },
};

async function AccessContent({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  return <CustomerBookingsPortalClient token={token} />;
}

export default function CustomerBookingsPortalPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#F3ECE0] text-sm text-[#59524C]">
          Loading your bookings and invoices...
        </div>
      }
    >
      <AccessContent params={params} />
    </Suspense>
  );
}
