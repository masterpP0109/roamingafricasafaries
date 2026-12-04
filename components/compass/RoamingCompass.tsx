"use client";

import { useState } from "react";
import Link from "next/link";
import { Compass, Loader2, Sparkles } from "lucide-react";
import { formatExperiencePriceDisplay } from "@/lib/money";

type CompassResult = {
  experiences: Array<{
    item: {
      slug: string;
      title: string;
      category: string;
      destinationName: string;
      durationLabel: string;
      priceCents: number | null;
      approvedSellingPriceCents?: number | null;
      priceDisplayMode?: "FIXED" | "FROM" | "RANGE" | "ON_REQUEST";
      priceRangeMaxCents?: number | null;
      pricingModel?: "PER_PERSON" | "PER_GROUP" | "PER_VEHICLE" | "PER_BOAT";
      statutoryFeeCents?: number;
      compulsoryFeesConfirmed?: boolean;
      promoPriceCents?: number | null;
      promoValidFrom?: string | null;
      promoValidTo?: string | null;
      minAge: number;
    };
    score: number;
    matchReasons: string[];
  }>;
  journeys: Array<{
    item: {
      slug: string;
      title: string;
      durationDays: number;
      indicativePriceCents: number | null;
    };
    matchReasons: string[];
  }>;
  excludedCount: number;
  referenceIso?: string;
};

const MOTIVATIONS = [
  { id: "wildlife", label: "Wildlife & Nature" },
  { id: "adventure", label: "Adventure & Adrenaline" },
  { id: "romance", label: "Romance & Escape" },
  { id: "family", label: "Family Memories" },
  { id: "culture", label: "Culture & Discovery" },
  { id: "luxury", label: "Luxury & Relaxation" },
];

export function RoamingCompass({ compact = false }: { compact?: boolean }) {
  const [motivation, setMotivation] = useState("wildlife");
  const [intensity, setIntensity] = useState<"ANY" | "RELAXED" | "MODERATE" | "ADVENTUROUS">("ANY");
  const [familyWithChildren, setFamilyWithChildren] = useState(false);
  const [youngestChildAge, setYoungestChildAge] = useState<string>("8");
  const [requiresAccessible, setRequiresAccessible] = useState(false);
  const [maxBudgetDollars, setMaxBudgetDollars] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<CompassResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function runCompass() {
    setLoading(true);
    setError(null);
    try {
      const budgetCents =
        maxBudgetDollars && Number(maxBudgetDollars) > 0
          ? Math.round(Number(maxBudgetDollars) * 100)
          : null;

      const res = await fetch("/api/compass/recommend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          motivation,
          intensity,
          familyWithChildren,
          youngestChildAge: familyWithChildren ? Number(youngestChildAge || 0) : null,
          requiresAccessible,
          maxBudgetPerPersonCents: budgetCents,
        }),
      });
      if (!res.ok) throw new Error("Unable to match experiences");
      const data = (await res.json()) as CompassResult;
      setResult(data);
    } catch {
      setError("Could not retrieve Compass matches. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="border border-[#EA7D19] bg-[#FAF6EE] p-6 sm:p-8">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E5DAC9] pb-5">
        <div>
          <p className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.22em] text-[#B4520B] uppercase">
            <Compass className="h-4 w-4" />
            <span>The Roaming Compass</span>
          </p>
          <h3 className="mt-1 font-editorial text-2xl font-semibold text-[#161412] sm:text-3xl">
            Find Experiences That Feel Like You
          </h3>
          {!compact && (
            <p className="mt-1 max-w-2xl text-sm text-[#59524C]">
              Tell us a little about yourself, what you enjoy and how you like to
              travel. We&apos;ll help you discover experiences suited to your
              interests, budget and travel companions.
            </p>
          )}
        </div>
        <Link
          href="/plan-my-safari"
          className="text-xs font-semibold tracking-wider text-[#161412] underline decoration-[#B4520B] underline-offset-4 uppercase hover:text-[#B4520B]"
        >
          Open Full Safari Planner →
        </Link>
      </div>

      <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <label
            htmlFor="compass-motivation"
            className="block text-xs font-semibold tracking-wider text-[#161412] uppercase"
          >
            What inspires you?
          </label>
          <select
            id="compass-motivation"
            aria-label="Travel interests"
            value={motivation}
            onChange={(e) => setMotivation(e.target.value)}
            className="mt-2 w-full border border-[#EA7D19] bg-white px-3 py-2.5 text-sm text-[#231F1C]"
          >
            {MOTIVATIONS.map((m) => (
              <option key={m.id} value={m.id}>
                {m.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="compass-intensity"
            className="block text-xs font-semibold tracking-wider text-[#161412] uppercase"
          >
            How do you like to travel?
          </label>
          <select
            id="compass-intensity"
            aria-label="Travel style"
            value={intensity}
            onChange={(e) =>
              setIntensity(
                e.target.value as "ANY" | "RELAXED" | "MODERATE" | "ADVENTUROUS"
              )
            }
            className="mt-2 w-full border border-[#EA7D19] bg-white px-3 py-2.5 text-sm text-[#231F1C]"
          >
            <option value="ANY">Any travel style</option>
            <option value="RELAXED">Relaxed &amp; Scenic</option>
            <option value="MODERATE">Balanced &amp; Active</option>
            <option value="ADVENTUROUS">High Adrenaline</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="compass-budget"
            className="block text-xs font-semibold tracking-wider text-[#161412] uppercase"
          >
            Budget per activity (USD)
          </label>
          <input
            id="compass-budget"
            type="number"
            min="50"
            step="10"
            placeholder="Enter your preferred budget"
            value={maxBudgetDollars}
            onChange={(e) => setMaxBudgetDollars(e.target.value)}
            className="mt-2 w-full border border-[#EA7D19] bg-white px-3 py-2 text-sm text-[#231F1C]"
          />
        </div>

        <div className="flex flex-col justify-between gap-2">
          <label className="inline-flex items-center gap-2 text-sm text-[#231F1C]">
            <input
              type="checkbox"
              checked={familyWithChildren}
              onChange={(e) => setFamilyWithChildren(e.target.checked)}
              className="h-4 w-4 accent-[#161412]"
            />
            <span>I&apos;m travelling with children</span>
          </label>

          {familyWithChildren && (
            <div className="flex items-center gap-2">
              <label htmlFor="compass-age" className="text-xs text-[#59524C]">
                Youngest age:
              </label>
              <input
                id="compass-age"
                type="number"
                min="0"
                max="17"
                value={youngestChildAge}
                onChange={(e) => setYoungestChildAge(e.target.value)}
                className="w-20 border border-[#EA7D19] bg-white px-2 py-1 text-sm"
              />
            </div>
          )}

          <label className="inline-flex items-center gap-2 text-sm text-[#231F1C]">
            <input
              type="checkbox"
              checked={requiresAccessible}
              onChange={(e) => setRequiresAccessible(e.target.checked)}
              className="h-4 w-4 accent-[#161412]"
            />
            <span>I have accessibility requirements</span>
          </label>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-4">
        <button
          type="button"
          onClick={runCompass}
          disabled={loading}
          className="inline-flex items-center gap-2 bg-[#161412] px-6 py-3 text-xs font-semibold tracking-wider text-[#F3ECE0] uppercase transition-colors hover:bg-[#0F0D0C] disabled:opacity-60"
        >
          {loading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Sparkles className="h-4 w-4 text-[#EA7D19]" />
          )}
          <span>Find My Experiences</span>
        </button>
        {error && <p className="text-sm text-red-700">{error}</p>}
      </div>

      {result && (
        <div className="mt-8 border-t border-[#E5DAC9] pt-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="font-editorial text-xl font-semibold text-[#161412]">
              Personalised Recommendations ({result.experiences.length})
            </h4>
            {result.excludedCount > 0 && (
              <p className="text-xs text-[#59524C]">
                {result.excludedCount} option(s) set aside to match your age,
                accessibility, and budget preferences.
              </p>
            )}
          </div>

          {result.experiences.length === 0 ? (
            <p className="mt-4 text-sm text-[#59524C]">
              No individual experiences matched every selected preference. Try adjusting
              your budget or speak with our local travel specialists for a tailored plan.
            </p>
          ) : (
            <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {result.experiences.map(({ item, matchReasons }) => (
                <Link
                  key={item.slug}
                  href={`/experiences/${item.slug}`}
                  className="flex flex-col justify-between border border-[#E5DAC9] bg-white p-4 transition-colors hover:border-[#161412]"
                >
                  <div>
                    <p className="text-[10px] font-semibold tracking-[0.2em] text-[#B4520B] uppercase">
                      {item.category} · {item.destinationName}
                    </p>
                    <h5 className="mt-1 font-editorial text-xl font-semibold text-[#161412]">
                      {item.title}
                    </h5>
                    <p className="mt-1 text-xs text-[#59524C]">{matchReasons[0]}</p>
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t border-[#E5DAC9] pt-3 text-xs">
                    <span className="font-semibold text-[#161412]">
                      {formatExperiencePriceDisplay(item, result.referenceIso).headline}
                    </span>
                    <span className="text-[#B4520B] uppercase">Explore →</span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
