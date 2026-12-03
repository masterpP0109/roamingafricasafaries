import type { Metadata } from "next";
import { RoamingCompass } from "@/components/compass/RoamingCompass";
import { PageHero } from "@/components/ui/PageHero";

export const metadata: Metadata = {
  title: "The Roaming Compass",
  description:
    "Discover personalised recommendations for Victoria Falls, Zambezi, and Chobe experiences matched to your travel interests, pace, ages, and budget.",
};

export default function CompassPage() {
  return (
    <div className="bg-[#F3ECE0]">
      <PageHero
        eyebrow="The Roaming Compass"
        title="Find Experiences That Feel Like You"
        description="Tell us a little about yourself, what you enjoy and how you like to travel. We'll help you discover experiences suited to your interests, budget and travel companions."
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
