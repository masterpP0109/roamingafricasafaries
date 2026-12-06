import type { Metadata } from "next";
import Link from "next/link";
import { getPublishedAccommodations } from "@/lib/data/public";
import { buildPageMetadata } from "@/lib/seo";
import { getSiteCmsConfig } from "@/lib/site-cms";
import { AccommodationsDirectoryClient } from "@/components/accommodations/AccommodationsDirectoryClient";
import { PageHero } from "@/components/ui/PageHero";

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata({
    path: "/accommodations",
    fallbackTitle: "Victoria Falls Hotels & Safari Lodges",
    fallbackDescription:
      "Compare handpicked Victoria Falls hotels, riverfront luxury resorts, boutique garden lodges, family bush chalets, and value stays arranged by Roaming Africa Safaris.",
  });
}

export default async function AccommodationsPage() {
  const [accommodations, siteCms] = await Promise.all([
    getPublishedAccommodations(),
    getSiteCmsConfig(),
  ]);
  const hero = siteCms.content.pages.accommodations;

  return (
    <div className="bg-[#F3ECE0]">
      <PageHero
        eyebrow={hero.eyebrow}
        title={hero.title}
        description={hero.description}
        image={hero.image}
        imageAlt={hero.imageAlt}
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Accommodations" }]}
        action={
          <Link
            href="/plan-my-safari"
            className="inline-block bg-[#EA7D19] px-6 py-3 text-xs font-semibold tracking-[0.18em] text-[#0F0D0C] uppercase transition-colors hover:bg-[#F3ECE0]"
          >
            {hero.ctaLabel || "Request Custom Stay Quote"}
          </Link>
        }
      />

      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <AccommodationsDirectoryClient accommodations={accommodations} />
      </div>
    </div>
  );
}
