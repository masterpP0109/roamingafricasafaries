import { Suspense } from "react";
import type { Metadata } from "next";
import {
  getPublishedDestinations,
  getPublishedExperiences,
} from "@/lib/data/public";
import { ExperiencesDirectoryClient } from "@/components/experiences/ExperiencesDirectoryClient";

export const metadata: Metadata = {
  title: "Experiences Catalogue",
  description:
    "Discover 17 verified Air, Land & Water experiences in Victoria Falls, Zambezi National Park, and Chobe National Park with transparent USD pricing.",
};

async function ExperiencesLoader({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const [experiences, destinations] = await Promise.all([
    getPublishedExperiences(),
    getPublishedDestinations(),
  ]);

  const str = (v: string | string[] | undefined) =>
    typeof v === "string" ? v : undefined;

  return (
    <ExperiencesDirectoryClient
      experiences={experiences}
      destinations={destinations.map((d) => ({ slug: d.slug, name: d.name }))}
      initialFilters={{
        q: str(sp.q),
        category: str(sp.category)?.toUpperCase(),
        destination: str(sp.destination),
        motivation: str(sp.motivation),
        intensity: str(sp.intensity)?.toUpperCase(),
        maxPrice: str(sp.maxPrice),
        family: str(sp.family),
        accessible: str(sp.accessible),
      }}
    />
  );
}

export default function ExperiencesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <div className="bg-[#F4F0E7]">
      <section className="border-b border-[#E3DACB] bg-[#23392B] py-16 text-[#F4F0E7]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold tracking-[0.26em] text-[#D0B78B] uppercase">
            Air · Land · Water
          </p>
          <h1 className="mt-2 font-editorial text-4xl font-semibold sm:text-6xl">
            Find Your Next Adventure
          </h1>
          <p className="mt-4 max-w-2xl text-base text-[#F4F0E7]/85">
            Every experience below reflects published USD activity rates from our
            Victoria Falls desk—available individually without completing the full
            safari planner.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <Suspense fallback={<div className="py-12 text-center text-sm">Loading experiences...</div>}>
          <ExperiencesLoader searchParams={searchParams} />
        </Suspense>
      </section>
    </div>
  );
}
