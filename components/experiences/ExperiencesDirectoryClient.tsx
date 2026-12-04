"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Filter, Search, X } from "lucide-react";
import { ExperienceCard } from "@/components/cards/ExperienceCard";

export type DirectoryExperience = {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  category: "AIR" | "LAND" | "WATER";
  shortDescription: string;
  durationLabel: string;
  durationHours: number;
  priceCents: number | null;
  approvedSellingPriceCents?: number | null;
  priceDisplayMode?: "FIXED" | "FROM" | "RANGE" | "ON_REQUEST";
  priceRangeMaxCents?: number | null;
  pricingModel?: "PER_PERSON" | "PER_GROUP" | "PER_VEHICLE" | "PER_BOAT";
  statutoryFeeCents?: number;
  compulsoryFeesConfirmed?: boolean;
  promoPriceCents?: number | null;
  promoValidFrom?: Date | string | null;
  promoValidTo?: Date | string | null;
  intensity: "RELAXED" | "MODERATE" | "ADVENTUROUS";
  familySuitable: boolean;
  accessibleFriendly: boolean;
  minAge: number;
  motivations: string[];
  featuredImage: string;
  bookingMode: "ASSISTED" | "INSTANT";
  destination: {
    slug: string;
    name: string;
  };
};

export function ExperiencesDirectoryClient({
  experiences,
  destinations,
  referenceIso,
  initialFilters,
}: {
  experiences: DirectoryExperience[];
  destinations: Array<{ slug: string; name: string }>;
  referenceIso?: string;
  initialFilters: {
    q?: string;
    category?: string;
    destination?: string;
    motivation?: string;
    family?: string;
    accessible?: string;
    intensity?: string;
    maxPrice?: string;
  };
}) {
  const router = useRouter();
  const [q, setQ] = useState(initialFilters.q || "");
  const [category, setCategory] = useState(initialFilters.category || "ALL");
  const [destination, setDestination] = useState(initialFilters.destination || "ALL");
  const [motivation, setMotivation] = useState(initialFilters.motivation || "ALL");
  const [intensity, setIntensity] = useState(initialFilters.intensity || "ALL");
  const [maxPrice, setMaxPrice] = useState(initialFilters.maxPrice || "");
  const [familyOnly, setFamilyOnly] = useState(initialFilters.family === "true");
  const [accessibleOnly, setAccessibleOnly] = useState(
    initialFilters.accessible === "true"
  );
  const [showAdvanced, setShowAdvanced] = useState(false);

  const syncUrl = (next: Record<string, string | boolean>) => {
    const params = new URLSearchParams();
    const state = {
      q,
      category,
      destination,
      motivation,
      intensity,
      maxPrice,
      family: familyOnly,
      accessible: accessibleOnly,
      ...next,
    };

    if (state.q) params.set("q", String(state.q));
    if (state.category && state.category !== "ALL")
      params.set("category", String(state.category));
    if (state.destination && state.destination !== "ALL")
      params.set("destination", String(state.destination));
    if (state.motivation && state.motivation !== "ALL")
      params.set("motivation", String(state.motivation));
    if (state.intensity && state.intensity !== "ALL")
      params.set("intensity", String(state.intensity));
    if (state.maxPrice) params.set("maxPrice", String(state.maxPrice));
    if (state.family) params.set("family", "true");
    if (state.accessible) params.set("accessible", "true");

    const qs = params.toString();
    router.replace(qs ? `/experiences?${qs}` : "/experiences", { scroll: false });
  };

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    const budgetCents =
      maxPrice && Number(maxPrice) > 0 ? Math.round(Number(maxPrice) * 100) : null;

    return experiences.filter((exp) => {
      if (category !== "ALL" && exp.category !== category) return false;
      if (destination !== "ALL" && exp.destination.slug !== destination) return false;
      if (motivation !== "ALL" && !exp.motivations.includes(motivation)) return false;
      if (intensity !== "ALL" && exp.intensity !== intensity) return false;
      if (familyOnly && !exp.familySuitable) return false;
      if (accessibleOnly && !exp.accessibleFriendly) return false;
      if (budgetCents !== null && exp.priceCents !== null) {
        const effectiveTotal =
          exp.compulsoryFeesConfirmed && exp.statutoryFeeCents
            ? exp.priceCents + exp.statutoryFeeCents
            : exp.priceCents;
        if (effectiveTotal > budgetCents) return false;
      }

      if (query) {
        const hay = `${exp.title} ${exp.subtitle} ${exp.shortDescription} ${exp.destination.name}`.toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });
  }, [
    experiences,
    q,
    category,
    destination,
    motivation,
    intensity,
    familyOnly,
    accessibleOnly,
    maxPrice,
  ]);

  const clearAll = () => {
    setQ("");
    setCategory("ALL");
    setDestination("ALL");
    setMotivation("ALL");
    setIntensity("ALL");
    setMaxPrice("");
    setFamilyOnly(false);
    setAccessibleOnly(false);
    router.replace("/experiences", { scroll: false });
  };

  const hasActiveFilters =
    Boolean(q) ||
    category !== "ALL" ||
    destination !== "ALL" ||
    motivation !== "ALL" ||
    intensity !== "ALL" ||
    Boolean(maxPrice) ||
    familyOnly ||
    accessibleOnly;

  return (
    <div>
      {/* Primary filter bar */}
      <div className="border border-[#E5DAC9] bg-[#FAF6EE] p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-2">
            {(["ALL", "AIR", "LAND", "WATER"] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setCategory(cat);
                  syncUrl({ category: cat });
                }}
                className={`px-4 py-2 text-xs font-semibold tracking-wider uppercase transition-colors ${
                  category === cat
                    ? "bg-[#161412] text-[#F3ECE0]"
                    : "border border-[#EA7D19] bg-white text-[#161412] hover:border-[#161412]"
                }`}
              >
                {cat === "ALL" ? "All Elements" : cat}
              </button>
            ))}
          </div>

          <div className="flex flex-1 flex-wrap items-center gap-3 lg:max-w-xl lg:justify-end">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#59524C]" />
              <input
                type="search"
                value={q}
                onChange={(e) => {
                  setQ(e.target.value);
                  syncUrl({ q: e.target.value });
                }}
                placeholder="Search helicopter, Chobe, rafting..."
                aria-label="Search experiences"
                className="w-full border border-[#EA7D19] bg-white py-2 pl-9 pr-3 text-sm"
              />
            </div>

            <button
              type="button"
              onClick={() => setShowAdvanced((v) => !v)}
              aria-expanded={showAdvanced}
              className="inline-flex items-center gap-2 border border-[#161412] px-4 py-2 text-xs font-semibold tracking-wider text-[#161412] uppercase hover:bg-[#161412] hover:text-[#F3ECE0]"
            >
              <Filter className="h-3.5 w-3.5" />
              <span>More Filters</span>
            </button>
          </div>
        </div>

        {/* Collapsible secondary filter panel */}
        {showAdvanced && (
          <div className="mt-5 grid gap-4 border-t border-[#E5DAC9] pt-5 sm:grid-cols-2 lg:grid-cols-5">
            <div>
              <label className="block text-xs font-semibold text-[#161412] uppercase">
                Destination
              </label>
              <select
                value={destination}
                onChange={(e) => {
                  setDestination(e.target.value);
                  syncUrl({ destination: e.target.value });
                }}
                className="mt-1.5 w-full border border-[#EA7D19] bg-white px-3 py-2 text-sm"
              >
                <option value="ALL">All Destinations</option>
                {destinations.map((d) => (
                  <option key={d.slug} value={d.slug}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#161412] uppercase">
                Motivation
              </label>
              <select
                value={motivation}
                onChange={(e) => {
                  setMotivation(e.target.value);
                  syncUrl({ motivation: e.target.value });
                }}
                className="mt-1.5 w-full border border-[#EA7D19] bg-white px-3 py-2 text-sm"
              >
                <option value="ALL">Any Interest</option>
                <option value="wildlife">Wildlife &amp; Nature</option>
                <option value="adventure">Adventure &amp; Adrenaline</option>
                <option value="romance">Romance &amp; Escape</option>
                <option value="family">Family Memories</option>
                <option value="culture">Culture &amp; Dining</option>
                <option value="luxury">Luxury &amp; Relaxation</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#161412] uppercase">
                Intensity
              </label>
              <select
                value={intensity}
                onChange={(e) => {
                  setIntensity(e.target.value);
                  syncUrl({ intensity: e.target.value });
                }}
                className="mt-1.5 w-full border border-[#EA7D19] bg-white px-3 py-2 text-sm"
              >
                <option value="ALL">Any Pace</option>
                <option value="RELAXED">Relaxed</option>
                <option value="MODERATE">Moderate</option>
                <option value="ADVENTUROUS">Adventurous</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#161412] uppercase">
                Max Price (USD)
              </label>
              <input
                type="number"
                min="50"
                step="10"
                placeholder="Any"
                value={maxPrice}
                onChange={(e) => {
                  setMaxPrice(e.target.value);
                  syncUrl({ maxPrice: e.target.value });
                }}
                className="mt-1.5 w-full border border-[#EA7D19] bg-white px-3 py-2 text-sm"
              />
            </div>

            <div className="flex flex-col justify-center gap-2 pt-2">
              <label className="inline-flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={familyOnly}
                  onChange={(e) => {
                    setFamilyOnly(e.target.checked);
                    syncUrl({ family: e.target.checked });
                  }}
                  className="h-4 w-4 accent-[#161412]"
                />
                <span>Family suitable</span>
              </label>
              <label className="inline-flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={accessibleOnly}
                  onChange={(e) => {
                    setAccessibleOnly(e.target.checked);
                    syncUrl({ accessible: e.target.checked });
                  }}
                  className="h-4 w-4 accent-[#161412]"
                />
                <span>Accessible friendly</span>
              </label>
            </div>
          </div>
        )}
      </div>

      {/* Active filter summary */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4 text-sm text-[#59524C]">
        <p>
          Showing <strong className="text-[#161412]">{filtered.length}</strong> of{" "}
          {experiences.length} verified experiences
        </p>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={clearAll}
            className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider text-[#161412] uppercase underline underline-offset-4"
          >
            <X className="h-3.5 w-3.5" />
            <span>Clear Filters</span>
          </button>
        )}
      </div>

      {/* Results grid or empty state */}
      {filtered.length === 0 ? (
        <div className="mt-8 border border-[#E5DAC9] bg-[#FAF6EE] p-12 text-center">
          <h3 className="font-editorial text-2xl font-semibold text-[#161412]">
            No experiences match every active filter
          </h3>
          <p className="mx-auto mt-2 max-w-md text-sm text-[#59524C]">
            Try clearing one of your filter criteria or explore all Air, Land, and
            Water adventures around Victoria Falls.
          </p>
          <button
            type="button"
            onClick={clearAll}
            className="mt-5 bg-[#161412] px-6 py-2.5 text-xs font-semibold tracking-wider text-[#F3ECE0] uppercase"
          >
            Reset All Filters
          </button>
        </div>
      ) : (
        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((exp) => (
            <ExperienceCard
              key={exp.id}
              slug={exp.slug}
              title={exp.title}
              subtitle={exp.subtitle}
              category={exp.category}
              destinationName={exp.destination.name}
              durationLabel={exp.durationLabel}
              priceCents={exp.priceCents}
              approvedSellingPriceCents={exp.approvedSellingPriceCents}
              priceDisplayMode={exp.priceDisplayMode}
              priceRangeMaxCents={exp.priceRangeMaxCents}
              pricingModel={exp.pricingModel}
              statutoryFeeCents={exp.statutoryFeeCents}
              compulsoryFeesConfirmed={exp.compulsoryFeesConfirmed}
              promoPriceCents={exp.promoPriceCents}
              promoValidFrom={exp.promoValidFrom}
              promoValidTo={exp.promoValidTo}
              referenceIso={referenceIso}
              shortDescription={exp.shortDescription}
              featuredImage={exp.featuredImage}
              minAge={exp.minAge}
              bookingMode={exp.bookingMode}
            />
          ))}
        </div>
      )}
    </div>
  );
}
