import type { Metadata } from "next";
import { RoamingCompass } from "@/components/compass/RoamingCompass";

export const metadata: Metadata = {
  title: "The Roaming Compass",
  description:
    "Discover Victoria Falls, Zambezi, and Chobe experiences matched deterministically to your travel motivation, pace, ages, and budget.",
};

export default function CompassPage() {
  return (
    <div className="bg-[#F4F0E7]">
      <section className="border-b border-[#E3DACB] bg-[#23392B] py-16 text-[#F4F0E7]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold tracking-[0.26em] text-[#D0B78B] uppercase">
            Experience Discovery
          </p>
          <h1 className="mt-2 font-editorial text-4xl font-semibold sm:text-6xl">
            The Roaming Compass
          </h1>
          <p className="mt-4 max-w-2xl text-base text-[#F4F0E7]/85">
            Don&apos;t start with spreadsheets—tell us what matters most and our
            deterministic rule engine filters verified experiences by age minimums,
            accessibility, and budget.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <RoamingCompass />
      </section>
    </div>
  );
}
