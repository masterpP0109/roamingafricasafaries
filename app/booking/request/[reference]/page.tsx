import { Suspense } from "react";
import type { Metadata } from "next";
import { BookingRequestStatusClient } from "@/components/booking/BookingRequestStatusClient";

export const metadata: Metadata = {
  title: "Booking Request Status",
  robots: { index: false, follow: false },
};

async function Loader({
  params,
}: {
  params: Promise<{ reference: string }>;
}) {
  const { reference } = await params;
  return <BookingRequestStatusClient reference={reference} />;
}

export default function BookingRequestStatusPage({
  params,
}: {
  params: Promise<{ reference: string }>;
}) {
  return (
    <Suspense fallback={<div className="p-16 text-center text-sm">Loading request status...</div>}>
      <Loader params={params} />
    </Suspense>
  );
}
