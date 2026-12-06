import type { Metadata } from "next";
import Link from "next/link";
import { getPublishedJourneys } from "@/lib/data/public";
import { getSiteCmsConfig } from "@/lib/site-cms";
import { JourneyCard } from "@/components/cards/JourneyCard";
import { PageHero } from "@/components/ui/PageHero";

export const metadata: Metadata = {
  title: "Safari Journeys",
  description:
    "Curated multi-day Air, Land & Water itineraries across Victoria Falls, Zambezi National Park, and Chobe National Park.",
};

export default async function SafarisPage() {
  const [journeys, siteCms] = await Promise.all([
    getPublishedJourneys(),
    getSiteCmsConfig(),
  ]);
  const hero = siteCms.content.pages.safaris;

  return (
    <div className="bg-[#F3ECE0]">
      <PageHero
        eyebrow={hero.eyebrow}
        title={hero.title}
        description={hero.description}
        image={hero.image}
        imageAlt={hero.imageAlt}
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Safari Journeys" }]}
      />

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-2">
          {journeys.map((journey) => (
            <JourneyCard
              key={journey.id}
              slug={journey.slug}
              title={journey.title}
              subtitle={journey.subtitle}
              durationDays={journey.durationDays}
              durationNights={journey.durationNights}
              travelStyle={journey.travelStyle}
              destinations={journey.destinations.map((d) => d.destination.name)}
              highlights={journey.highlights}
              indicativePriceCents={journey.indicativePriceCents}
              featuredImage={journey.featuredImage}
              isIndicativeOnly={journey.isIndicativeOnly}
            />
          ))}
        </div>

        <div className="mt-14 border border-[#EA7D19] bg-[#FAF6EE] p-8 text-center">
          <h2 className="font-editorial text-3xl font-semibold text-[#161412]">
            Every journey adapts around your pace and accommodation style
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-[#59524C]">
            Swap activities, add extra nights, or request boutique lodge tiers using
            our Personalised Safari Planner.
          </p>
          <Link
            href="/plan-my-safari"
            className="mt-6 inline-block bg-[#161412] px-6 py-3 text-xs font-semibold tracking-wider text-[#F3ECE0] uppercase hover:bg-[#0F0D0C]"
          >
            Personalise My Safari
          </Link>
        </div>
      </section>
    </div>
  );
}
