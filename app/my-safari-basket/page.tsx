import { Suspense } from "react";
import type { Metadata } from "next";
import { MySafariBasketClient } from "@/components/basket/MySafariBasketClient";

export const metadata: Metadata = {
  title: "My Safari Basket",
  description:
    "Review your selected Victoria Falls, Zambezi, and Chobe experiences, check scheduling conflicts, and submit your availability request.",
};

export default function MySafariBasketPage() {
  return (
    <div className="bg-[#F3ECE0]">
      <section className="border-b border-[#E5DAC9] bg-[#161412] py-14 text-[#F3ECE0]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold tracking-[0.26em] text-[#EA7D19] uppercase">
            Stage 02 · Select &amp; Review
          </p>
          <h1 className="mt-2 font-editorial text-4xl font-semibold sm:text-5xl">
            My Safari Basket
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#F3ECE0]/85">
            Combine individual activities or curated safari packages into one request.
            Our Victoria Falls desk confirms supplier slots before issuing your Safari
            Storybook.
          </p>
        </div>
      </section>

      <Suspense fallback={<div className="p-16 text-center text-sm">Loading My Safari Basket...</div>}>
        <MySafariBasketClient />
      </Suspense>
    </div>
  );
}
