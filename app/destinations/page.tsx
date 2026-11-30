import type { Metadata } from "next";
import Link from "next/link";
import { getPublishedDestinations } from "@/lib/data/public";
import { DestinationCard } from "@/components/cards/DestinationCard";

export const metadata: Metadata = {
  title: "Destinations",
  description:
    "Explore Victoria Falls, Zambezi National Park, and Chobe National Park with local specialists based in Victoria Falls, Zimbabwe.",
};

export default async function DestinationsPage() {
  const destinations = await getPublishedDestinations();

  return (
    <div className="bg-[#F4F0E7]">
      <section className="border-b border-[#E3DACB] bg-[#23392B] py-16 text-[#F4F0E7]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold tracking-[0.26em] text-[#D0B78B] uppercase">
            Verified Region Guides
          </p>
          <h1 className="mt-2 font-editorial text-4xl font-semibold sm:text-6xl">
            Destinations
          </h1>
          <p className="mt-4 max-w-2xl text-base text-[#F4F0E7]/85">
            Our operations centre on Victoria Falls, Zambezi National Park, and
            cross-border Chobe National Park in Botswana—regions our local desk
            coordinates daily.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-3">
          {destinations.map((dest) => (
            <DestinationCard
              key={dest.id}
              slug={dest.slug}
              name={dest.name}
              country={dest.country}
              subtitle={dest.subtitle}
              shortDescription={dest.shortDescription}
              featuredImage={dest.featuredImage}
              experienceCount={dest._count.experiences}
            />
          ))}
        </div>

        <div className="mt-16 border border-[#D0B78B] bg-[#FAF8F3] p-8 text-center">
          <h2 className="font-editorial text-3xl font-semibold text-[#23392B]">
            Not sure how to combine Victoria Falls, Zambezi &amp; Chobe?
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-[#5A6058]">
            Use our Personalised Safari Planner to match travel dates, border
            timings, and your preferred pace.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-4">
            <Link
              href="/plan-my-safari"
              className="bg-[#23392B] px-6 py-3 text-xs font-semibold tracking-wider text-[#F4F0E7] uppercase hover:bg-[#18281E]"
            >
              Plan My Safari
            </Link>
            <Link
              href="/safaris"
              className="border border-[#23392B] px-6 py-3 text-xs font-semibold tracking-wider text-[#23392B] uppercase hover:bg-[#23392B] hover:text-[#F4F0E7]"
            >
              Explore Curated Journeys
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
