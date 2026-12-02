import type { Metadata } from "next";
import Link from "next/link";
import {
  getPublishedDestinations,
  getPublishedGalleryAssets,
} from "@/lib/data/public";
import { buildPageMetadata } from "@/lib/seo";
import { GalleryClient } from "@/components/gallery/GalleryClient";
import { PageHero } from "@/components/ui/PageHero";

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata({
    path: "/gallery",
    fallbackTitle: "Safari & Victoria Falls Photography Gallery",
    fallbackDescription:
      "Explore curated photographs from Victoria Falls, Zambezi National Park, Chobe National Park, handpicked lodges, and river & gorge adventures.",
  });
}

export default async function GalleryPage() {
  const [assets, destinations] = await Promise.all([
    getPublishedGalleryAssets(),
    getPublishedDestinations(),
  ]);

  return (
    <div className="bg-[#F3ECE0]">
      <PageHero
        eyebrow="Visual Storytelling"
        title="Africa Through Our Lens"
        description="Browse genuine moments across Victoria Falls, Zambezi National Park, Botswana's Chobe Riverfront, and our curated Victoria Falls lodges and river experiences."
        image="/images/gallery/WhatsApp Image 2026-12-01 at 19.53.40.jpeg"
        imageAlt="Fiery amber sunset reflecting across the upper Zambezi River above Victoria Falls"
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Gallery" }]}
        action={
          <Link
            href="/plan-my-safari"
            className="inline-block bg-[#EA7D19] px-6 py-3 text-xs font-semibold tracking-[0.18em] text-[#0F0D0C] uppercase transition-colors hover:bg-[#F3ECE0]"
          >
            Plan Your Journey
          </Link>
        }
      />

      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <GalleryClient
          items={assets}
          destinations={destinations.map((d) => ({
            slug: d.slug,
            name: d.name,
            country: d.country,
          }))}
        />
      </div>
    </div>
  );
}
