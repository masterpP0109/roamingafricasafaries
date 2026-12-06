import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import {
  getPublishedDestinations,
  getPublishedGalleryAssets,
} from "@/lib/data/public";
import { buildPageMetadata } from "@/lib/seo";
import { getSiteCmsConfig } from "@/lib/site-cms";
import { GalleryClient } from "@/components/gallery/GalleryClient";
import { PageHero } from "@/components/ui/PageHero";

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata({
    path: "/gallery",
    fallbackTitle: "Safari & Victoria Falls Video Gallery",
    fallbackDescription:
      "Watch curated safari field videos from Victoria Falls, Zambezi National Park, Chobe National Park, and upper Zambezi river cruises.",
  });
}

export default async function GalleryPage() {
  const [assets, destinations, siteCms] = await Promise.all([
    getPublishedGalleryAssets(),
    getPublishedDestinations(),
    getSiteCmsConfig(),
  ]);
  const videoAssets = assets.filter(
    (item) => item.mediaType.toUpperCase() === "VIDEO"
  );
  const hero = siteCms.content.pages.gallery;

  return (
    <div className="bg-[#F3ECE0]">
      <PageHero
        eyebrow={hero.eyebrow}
        title={hero.title}
        description={hero.description}
        image={hero.image}
        imageAlt={hero.imageAlt}
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Gallery" }]}
        action={
          <Link
            href="/plan-my-safari"
            className="inline-block bg-[#EA7D19] px-6 py-3 text-xs font-semibold tracking-[0.18em] text-[#0F0D0C] uppercase transition-colors hover:bg-[#F3ECE0]"
          >
            {hero.ctaLabel || "Plan Your Journey"}
          </Link>
        }
      />

      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <Suspense fallback={<div className="py-12 text-center text-sm">Loading video gallery...</div>}>
          <GalleryClient
            items={videoAssets}
            destinations={destinations.map((d) => ({
              slug: d.slug,
              name: d.name,
              country: d.country,
            }))}
          />
        </Suspense>
      </div>
    </div>
  );
}
