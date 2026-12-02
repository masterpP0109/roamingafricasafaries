import type { Metadata } from "next";
import Link from "next/link";
import {
  getPublishedDestinations,
  getPublishedGalleryAssets,
} from "@/lib/data/public";
import { buildPageMetadata } from "@/lib/seo";
import { GalleryClient } from "@/components/gallery/GalleryClient";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";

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
    <div className="bg-[#F3ECE0] py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-3xl">
            <Breadcrumbs
              tone="light"
              items={[{ label: "Home", href: "/" }, { label: "Gallery" }]}
            />
            <p className="mt-4 text-xs font-semibold tracking-[0.24em] text-[#B4520B] uppercase">
              Visual Storytelling
            </p>
            <h1 className="mt-2 font-editorial text-4xl font-semibold text-[#161412] sm:text-6xl">
              Africa Through Our Lens
            </h1>
            <p className="mt-3 text-base text-[#59524C]">
              Browse genuine moments across Victoria Falls, Zambezi National Park,
              Botswana&apos;s Chobe Riverfront, and our curated Victoria Falls lodges
              and river experiences.
            </p>
          </div>

          <Link
            href="/plan-my-safari"
            className="bg-[#D96B16] px-6 py-3 text-xs font-semibold tracking-[0.18em] text-white uppercase hover:bg-[#B4520B]"
          >
            Plan Your Journey
          </Link>
        </div>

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
