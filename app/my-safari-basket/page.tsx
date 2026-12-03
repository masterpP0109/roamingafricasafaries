import { Suspense } from "react";
import type { Metadata } from "next";
import { MySafariBasketClient } from "@/components/basket/MySafariBasketClient";
import { PageHero } from "@/components/ui/PageHero";

export const metadata: Metadata = {
  title: "My Safari Basket",
  description:
    "Review your selected Victoria Falls, Zambezi, and Chobe experiences, check scheduling conflicts, and submit your availability request.",
};

export default function MySafariBasketPage() {
  return (
    <div className="bg-[#F3ECE0]">
      <PageHero
        eyebrow="Stage 02 · Select & Review"
        title="My Safari Basket"
        description="Combine individual activities or signature safari journeys into one enquiry. Our Victoria Falls travel specialists confirm availability before sending your personalised safari quotation."
        image="/images/water-zambezi-sunset.jpg"
        imageAlt="Upper Zambezi sunset river cruise lounge deck"
        size="compact"
        maxWidthClass="max-w-6xl"
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "My Safari Basket" }]}
      />

      <Suspense fallback={<div className="p-16 text-center text-sm">Loading My Safari Basket...</div>}>
        <MySafariBasketClient />
      </Suspense>
    </div>
  );
}
