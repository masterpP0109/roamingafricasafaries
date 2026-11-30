import { Suspense } from "react";
import type { Metadata } from "next";
import { JourneyPassportClient } from "@/components/passport/JourneyPassportClient";

export const metadata: Metadata = {
  title: "My Safari — Journey Passport",
  robots: { index: false, follow: false },
};

export default function MySafariPage() {
  return (
    <Suspense fallback={<div className="p-16 text-center text-sm">Loading Journey Passport...</div>}>
      <JourneyPassportClient />
    </Suspense>
  );
}
