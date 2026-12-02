import type { Metadata } from "next";
import Link from "next/link";
import { getPublishedAccommodations } from "@/lib/data/public";
import { buildPageMetadata } from "@/lib/seo";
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
  const accommodations = await getPublishedAccommodations();

  return (
    <div className="bg-[#F3ECE0]">
      <PageHero
        eyebrow="Curated Stays · Victoria Falls"
        title="Hotels, Resorts & Safari Lodges"
        description="From iconic Edwardian heritage overlooking the Victoria Falls Bridge and 5-star Zambezi riverfront suites to peaceful family bush lodges and adventure-ready stays, every property is paired seamlessly with your activities and transfers."
        image="/images/accomodation/Victoria Falls Hotel/the-grande-dame-of-victoria.jpg"
        imageAlt="The historic Edwardian facade and manicured gardens of The Victoria Falls Hotel at dusk"
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Accommodations" }]}
        action={
          <Link
            href="/plan-my-safari"
            className="inline-block bg-[#EA7D19] px-6 py-3 text-xs font-semibold tracking-[0.18em] text-[#0F0D0C] uppercase transition-colors hover:bg-[#F3ECE0]"
          >
            Request Custom Stay Quote
          </Link>
        }
      />

      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <AccommodationsDirectoryClient accommodations={accommodations} />
      </div>
    </div>
  );
}
