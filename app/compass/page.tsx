import type { Metadata } from "next";
import { RoamingCompass } from "@/components/compass/RoamingCompass";
import { PageHero } from "@/components/ui/PageHero";

export const metadata: Metadata = {
  title: "The Roaming Compass",
  description:
    "Discover Victoria Falls, Zambezi, and Chobe experiences matched deterministically to your travel motivation, pace, ages, and budget.",
};

export default function CompassPage() {
  return (
    <div className="bg-[#F3ECE0]">
      <PageHero
        eyebrow="Experience Discovery"
        title="The Roaming Compass"
        description="Don't start with spreadsheets—tell us what matters most and our deterministic rule engine filters verified experiences by age minimums, accessibility, and budget."
        image="/images/air-helicopter-falls.jpg"
        imageAlt="Helicopter soaring above Victoria Falls Bridge and Batoka Gorge"
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "The Roaming Compass" }]}
      />

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <RoamingCompass />
      </section>
    </div>
  );
}
