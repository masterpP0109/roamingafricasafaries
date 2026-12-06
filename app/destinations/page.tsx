import type { Metadata } from "next";
import Link from "next/link";
import { getPublishedDestinations } from "@/lib/data/public";
import { getSiteCmsConfig } from "@/lib/site-cms";
import { DestinationCard } from "@/components/cards/DestinationCard";
import { PageHero } from "@/components/ui/PageHero";

export const metadata: Metadata = {
  title: "Destinations",
  description:
    "Explore Victoria Falls, Zambezi National Park, and Chobe National Park with local specialists based in Victoria Falls, Zimbabwe.",
};

export default async function DestinationsPage() {
  const [destinations, siteCms] = await Promise.all([
    getPublishedDestinations(),
    getSiteCmsConfig(),
  ]);
  const hero = siteCms.content.pages.destinations;

  return (
    <div className="bg-[#F3ECE0]">
      <PageHero
        eyebrow={hero.eyebrow}
        title={hero.title}
        description={hero.description}
        image={hero.image}
        imageAlt={hero.imageAlt}
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Destinations" }]}
      />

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

        <div className="mt-16 border border-[#EA7D19] bg-[#FAF6EE] p-8 text-center">
          <h2 className="font-editorial text-3xl font-semibold text-[#161412]">
            Not sure how to combine Victoria Falls, Zambezi &amp; Chobe?
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-[#59524C]">
            Use our Personalised Safari Planner to match travel dates, border
            timings, and your preferred pace.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-4">
            <Link
              href="/plan-my-safari"
              className="bg-[#161412] px-6 py-3 text-xs font-semibold tracking-wider text-[#F3ECE0] uppercase hover:bg-[#0F0D0C]"
            >
              Plan My Safari
            </Link>
            <Link
              href="/safaris"
              className="border border-[#161412] px-6 py-3 text-xs font-semibold tracking-wider text-[#161412] uppercase hover:bg-[#161412] hover:text-[#F3ECE0]"
            >
              Explore Curated Journeys
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
