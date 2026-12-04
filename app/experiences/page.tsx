import { Suspense } from "react";
import type { Metadata } from "next";
import {
  getCachedPricingReferenceIso,
  getPublishedDestinations,
  getPublishedExperiences,
} from "@/lib/data/public";
import { ExperiencesDirectoryClient } from "@/components/experiences/ExperiencesDirectoryClient";
import { PageHero } from "@/components/ui/PageHero";

export const metadata: Metadata = {
  title: "Experiences Catalogue",
  description:
    "Discover extraordinary experiences across Victoria Falls, the Zambezi and Chobe. From thrilling adventures to peaceful wildlife encounters, find something that inspires you.",
};

async function ExperiencesLoader({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const [experiences, destinations, pricingReferenceIso] = await Promise.all([
    getPublishedExperiences(),
    getPublishedDestinations(),
    getCachedPricingReferenceIso(),
  ]);

  const str = (v: string | string[] | undefined) =>
    typeof v === "string" ? v : undefined;

  return (
    <ExperiencesDirectoryClient
      experiences={experiences}
      destinations={destinations.map((d) => ({ slug: d.slug, name: d.name }))}
      referenceIso={pricingReferenceIso}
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
    <div className="bg-[#F3ECE0]">
      <PageHero
        eyebrow="Air · Land · Water"
        title="Find Your Next Adventure"
        description="Discover extraordinary experiences across Victoria Falls, the Zambezi and Chobe. From thrilling adventures to peaceful wildlife encounters, find something that inspires you."
        image="/images/Experiences/White Water Rafting_/whitewater-rafting-images-2.jpg"
        imageAlt="White-water rafting through dramatic basalt rapids below Victoria Falls"
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Experiences" }]}
      />

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <Suspense fallback={<div className="py-12 text-center text-sm">Loading experiences...</div>}>
          <ExperiencesLoader searchParams={searchParams} />
        </Suspense>
      </section>
    </div>
  );
}
