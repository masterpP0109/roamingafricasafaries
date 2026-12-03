import { Suspense } from "react";
import type { Metadata } from "next";
import { SafariStorybookClient } from "@/components/quote/SafariStorybookClient";

export const metadata: Metadata = {
  title: "Personalised Safari Quotation",
  robots: { index: false, follow: false },
};

async function StorybookLoader({
  params,
}: {
  params: Promise<{ reference: string }>;
}) {
  const { reference } = await params;
  return <SafariStorybookClient reference={reference} />;
}

export default function QuoteStorybookPage({
  params,
}: {
  params: Promise<{ reference: string }>;
}) {
  return (
    <Suspense fallback={<div className="p-16 text-center text-sm">Loading quotation...</div>}>
      <StorybookLoader params={params} />
    </Suspense>
  );
}
