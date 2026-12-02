import type { Metadata } from "next";
import Link from "next/link";
import { getPublishedAccommodations } from "@/lib/data/public";
import { buildPageMetadata } from "@/lib/seo";
import { AccommodationsDirectoryClient } from "@/components/accommodations/AccommodationsDirectoryClient";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata({
    path: "/accommodations",
    fallbackTitle: "Victoria Falls Hotels & Safari Lodges",
    fallbackDescription:
      "Compare handpicked Victoria Falls hotels, riverfront luxury resorts, boutique garden lodges, family bush chalets, and value stays arranged by Roaming Africa Safaris.",
  });
}

export default async function AccommodationsPage() {
  const accommodations = await getPublishedAccommodations();

  return (
    <div className="bg-[#F3ECE0] py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-3xl">
            <Breadcrumbs
              tone="light"
              items={[{ label: "Home", href: "/" }, { label: "Accommodations" }]}
            />
            <p className="mt-4 text-xs font-semibold tracking-[0.24em] text-[#B4520B] uppercase">
              Curated Stays · Victoria Falls
            </p>
            <h1 className="mt-2 font-editorial text-4xl font-semibold text-[#161412] sm:text-6xl">
              Hotels, Resorts &amp; Safari Lodges
            </h1>
            <p className="mt-3 text-base text-[#59524C]">
              From iconic Edwardian heritage overlooking the Victoria Falls Bridge
              and 5-star Zambezi riverfront suites to peaceful family bush lodges and
              adventure-ready stays, every property is paired seamlessly with your
              activities and transfers.
            </p>
          </div>
          <Link
            href="/plan-my-safari"
            className="bg-[#D96B16] px-6 py-3 text-xs font-semibold tracking-[0.18em] text-white uppercase hover:bg-[#B4520B]"
          >
            Request Custom Stay Quote
          </Link>
        </div>

        <AccommodationsDirectoryClient accommodations={accommodations} />
      </div>
    </div>
  );
}
