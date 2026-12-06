"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { AccommodationCard } from "@/components/cards/AccommodationCard";

export type AccommodationListItem = {
  id: string;
  slug: string;
  name: string;
  style: string;
  tagline: string | null;
  locationLabel: string | null;
  starRatingLabel: string | null;
  description: string;
  startingPriceCents: number | null;
  priceUnitLabel: string | null;
  priceGuideNote: string | null;
  amenities: string[];
  featuredImage: string | null;
  destination: {
    slug: string;
    name: string;
    country: string;
  };
  _count: { rooms: number };
};

export function AccommodationsDirectoryClient({
  accommodations,
}: {
  accommodations: AccommodationListItem[];
}) {
  const [styleFilter, setStyleFilter] = useState("ALL");
  const [sortBy, setSortBy] = useState<"RECOMMENDED" | "PRICE_ASC" | "PRICE_DESC">(
    "RECOMMENDED"
  );
  const [query, setQuery] = useState("");

  const styles = useMemo(() => {
    const unique = new Set<string>();
    for (const a of accommodations) {
      if (a.style) unique.add(a.style);
    }
    return Array.from(unique);
  }, [accommodations]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = accommodations.filter((a) => {
      if (styleFilter !== "ALL" && a.style !== styleFilter) return false;
      if (q) {
        const hay = `${a.name} ${a.style} ${a.tagline || ""} ${a.locationLabel || ""} ${a.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === "PRICE_ASC") {
      return [...list].sort(
        (a, b) =>
          (a.startingPriceCents ?? Number.MAX_SAFE_INTEGER) -
          (b.startingPriceCents ?? Number.MAX_SAFE_INTEGER)
      );
    }
    if (sortBy === "PRICE_DESC") {
      return [...list].sort(
        (a, b) => (b.startingPriceCents ?? -1) - (a.startingPriceCents ?? -1)
      );
    }
    return list;
  }, [accommodations, styleFilter, query, sortBy]);

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 border border-[#E5DAC9] bg-[#FAF6EE] p-5 sm:p-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setStyleFilter("ALL")}
            className={`px-3.5 py-2 text-xs font-semibold tracking-wider uppercase transition-colors ${
              styleFilter === "ALL"
                ? "bg-[#161412] text-[#FAF6EE]"
                : "border border-[#E5DAC9] bg-white text-[#231F1C] hover:border-[#D96B16]"
            }`}
          >
            All Properties ({accommodations.length})
          </button>
          {styles.map((style) => (
            <button
              key={style}
              type="button"
              onClick={() => setStyleFilter(style)}
              className={`px-3.5 py-2 text-xs font-semibold tracking-wider uppercase transition-colors ${
                styleFilter === style
                  ? "bg-[#D96B16] text-white"
                  : "border border-[#E5DAC9] bg-white text-[#231F1C] hover:border-[#D96B16]"
              }`}
            >
              {style}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            value={sortBy}
            onChange={(e) =>
              setSortBy(
                e.target.value as "RECOMMENDED" | "PRICE_ASC" | "PRICE_DESC"
              )
            }
            aria-label="Sort accommodations by rate"
            className="border border-[#E5DAC9] bg-white px-3 py-2 text-xs font-semibold text-[#161412]"
          >
            <option value="RECOMMENDED">Sort: Recommended</option>
            <option value="PRICE_ASC">Price: Low to High</option>
            <option value="PRICE_DESC">Price: High to Low</option>
          </select>

          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#59524C]" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search lodge or hotel..."
              aria-label="Search accommodation properties"
              className="w-full border border-[#E5DAC9] bg-white py-2 pl-9 pr-3 text-sm text-[#231F1C]"
            />
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="border border-[#E5DAC9] bg-[#FAF6EE] p-12 text-center">
          <p className="font-editorial text-2xl font-semibold text-[#161412]">
            No lodges match your current filter.
          </p>
        </div>
      ) : (
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((acc) => (
            <AccommodationCard
              key={acc.id}
              slug={acc.slug}
              name={acc.name}
              style={acc.style}
              tagline={acc.tagline}
              locationLabel={acc.locationLabel}
              starRatingLabel={acc.starRatingLabel}
              description={acc.description}
              startingPriceCents={acc.startingPriceCents}
              priceUnitLabel={acc.priceUnitLabel}
              priceGuideNote={acc.priceGuideNote}
              featuredImage={acc.featuredImage}
              amenities={acc.amenities}
              destinationName={acc.destination.name}
              roomCount={acc._count.rooms}
            />
          ))}
        </div>
      )}
    </div>
  );
}
