import type { Metadata } from "next";
import Link from "next/link";
import { getPublishedJourneys } from "@/lib/data/public";
import { JourneyCard } from "@/components/cards/JourneyCard";

export const metadata: Metadata = {
  title: "Safari Journeys",
  description:
    "Curated multi-day Air, Land & Water itineraries across Victoria Falls, Zambezi National Park, and Chobe National Park.",
};

export default async function SafarisPage() {
  const journeys = await getPublishedJourneys();

  return (
    <div className="bg-[#F4F0E7]">
      <section className="border-b border-[#E3DACB] bg-[#23392B] py-16 text-[#F4F0E7]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold tracking-[0.26em] text-[#D0B78B] uppercase">
            Multi-Day Itineraries
          </p>
          <h1 className="mt-2 font-editorial text-4xl font-semibold sm:text-6xl">
            Signature Safari Journeys
          </h1>
          <p className="mt-4 max-w-2xl text-base text-[#F4F0E7]/85">
            Structured itineraries combining our verified experiences across Victoria
            Falls, Zambezi National Park, and Botswana&apos;s Chobe Riverfront.
          </p>
        </div>
      </section>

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

        <div className="mt-14 border border-[#D0B78B] bg-[#FAF8F3] p-8 text-center">
          <h2 className="font-editorial text-3xl font-semibold text-[#23392B]">
            Every journey adapts around your pace and accommodation style
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-[#5A6058]">
            Swap activities, add extra nights, or request boutique lodge tiers using
            our Personalised Safari Planner.
          </p>
          <Link
            href="/plan-my-safari"
            className="mt-6 inline-block bg-[#23392B] px-6 py-3 text-xs font-semibold tracking-wider text-[#F4F0E7] uppercase hover:bg-[#18281E]"
          >
            Personalise My Safari
          </Link>
        </div>
      </section>
    </div>
  );
}
