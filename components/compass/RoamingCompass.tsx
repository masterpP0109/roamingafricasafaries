"use client";

import { useState } from "react";
import Link from "next/link";
import { Compass, Loader2, Sparkles } from "lucide-react";
import { formatUsd } from "@/lib/money";

type CompassResult = {
  experiences: Array<{
    item: {
      slug: string;
      title: string;
      category: string;
      destinationName: string;
      durationLabel: string;
      priceCents: number | null;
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
    <div className="border border-[#D0B78B] bg-[#FAF8F3] p-6 sm:p-8">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E3DACB] pb-5">
        <div>
          <p className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.22em] text-[#967B52] uppercase">
            <Compass className="h-4 w-4" />
            <span>The Roaming Compass</span>
          </p>
          <h3 className="mt-1 font-editorial text-2xl font-semibold text-[#23392B] sm:text-3xl">
            Follow your sense of adventure
          </h3>
          {!compact && (
            <p className="mt-1 text-sm text-[#5A6058]">
              Deterministic recommendations respecting age minimums, accessibility, and budget.
            </p>
          )}
        </div>
        <Link
          href="/plan-my-safari"
          className="text-xs font-semibold tracking-wider text-[#23392B] underline decoration-[#967B52] underline-offset-4 uppercase hover:text-[#967B52]"
        >
          Open Full Safari Planner →
        </Link>
      </div>

      <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <label
            htmlFor="compass-motivation"
            className="block text-xs font-semibold tracking-wider text-[#23392B] uppercase"
          >
            Travel Motivation
          </label>
          <select
            id="compass-motivation"
            value={motivation}
            onChange={(e) => setMotivation(e.target.value)}
            className="mt-2 w-full border border-[#D0B78B] bg-white px-3 py-2.5 text-sm text-[#222622]"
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
            className="block text-xs font-semibold tracking-wider text-[#23392B] uppercase"
          >
            Pace &amp; Intensity
          </label>
          <select
            id="compass-intensity"
            value={intensity}
            onChange={(e) =>
              setIntensity(
                e.target.value as "ANY" | "RELAXED" | "MODERATE" | "ADVENTUROUS"
              )
            }
            className="mt-2 w-full border border-[#D0B78B] bg-white px-3 py-2.5 text-sm text-[#222622]"
          >
            <option value="ANY">Any pace</option>
            <option value="RELAXED">Relaxed &amp; Scenic</option>
            <option value="MODERATE">Balanced &amp; Active</option>
            <option value="ADVENTUROUS">High Adrenaline</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="compass-budget"
            className="block text-xs font-semibold tracking-wider text-[#23392B] uppercase"
          >
            Max Per Activity (USD)
          </label>
          <input
            id="compass-budget"
            type="number"
            min="50"
            step="10"
            placeholder="No limit"
            value={maxBudgetDollars}
            onChange={(e) => setMaxBudgetDollars(e.target.value)}
            className="mt-2 w-full border border-[#D0B78B] bg-white px-3 py-2 text-sm text-[#222622]"
          />
        </div>

        <div className="flex flex-col justify-between gap-2">
          <label className="inline-flex items-center gap-2 text-sm text-[#222622]">
            <input
              type="checkbox"
              checked={familyWithChildren}
              onChange={(e) => setFamilyWithChildren(e.target.checked)}
              className="h-4 w-4 accent-[#23392B]"
            />
            <span>Travelling with children</span>
          </label>

          {familyWithChildren && (
            <div className="flex items-center gap-2">
              <label htmlFor="compass-age" className="text-xs text-[#5A6058]">
                Youngest age:
              </label>
              <input
                id="compass-age"
                type="number"
                min="0"
                max="17"
                value={youngestChildAge}
                onChange={(e) => setYoungestChildAge(e.target.value)}
                className="w-20 border border-[#D0B78B] bg-white px-2 py-1 text-sm"
              />
            </div>
          )}

          <label className="inline-flex items-center gap-2 text-sm text-[#222622]">
            <input
              type="checkbox"
              checked={requiresAccessible}
              onChange={(e) => setRequiresAccessible(e.target.checked)}
              className="h-4 w-4 accent-[#23392B]"
            />
            <span>Step-free / accessible priority</span>
          </label>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-4">
        <button
          type="button"
          onClick={runCompass}
          disabled={loading}
          className="inline-flex items-center gap-2 bg-[#23392B] px-6 py-3 text-xs font-semibold tracking-wider text-[#F4F0E7] uppercase transition-colors hover:bg-[#18281E] disabled:opacity-60"
        >
          {loading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Sparkles className="h-4 w-4 text-[#D0B78B]" />
          )}
          <span>Reveal Matching Experiences</span>
        </button>
        {error && <p className="text-sm text-red-700">{error}</p>}
      </div>

      {result && (
        <div className="mt-8 border-t border-[#E3DACB] pt-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="font-editorial text-xl font-semibold text-[#23392B]">
              Recommended for You ({result.experiences.length})
            </h4>
            {result.excludedCount > 0 && (
              <p className="text-xs text-[#5A6058]">
                {result.excludedCount} unsuitable item(s) automatically filtered by age,
                accessibility, or budget rules.
              </p>
            )}
          </div>

          {result.experiences.length === 0 ? (
            <p className="mt-4 text-sm text-[#5A6058]">
              No individual experiences matched every strict filter. Try relaxing your maximum
              per-activity budget or speak with our specialists for a tailored plan.
            </p>
          ) : (
            <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {result.experiences.map(({ item, matchReasons }) => (
                <Link
                  key={item.slug}
                  href={`/experiences/${item.slug}`}
                  className="flex flex-col justify-between border border-[#E3DACB] bg-white p-4 transition-colors hover:border-[#23392B]"
                >
                  <div>
                    <p className="text-[10px] font-semibold tracking-[0.2em] text-[#967B52] uppercase">
                      {item.category} · {item.destinationName}
                    </p>
                    <h5 className="mt-1 font-editorial text-xl font-semibold text-[#23392B]">
                      {item.title}
                    </h5>
                    <p className="mt-1 text-xs text-[#5A6058]">{matchReasons[0]}</p>
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t border-[#E3DACB] pt-3 text-xs">
                    <span className="font-semibold text-[#23392B]">
                      {formatUsd(item.priceCents)}
                    </span>
                    <span className="text-[#967B52] uppercase">Explore →</span>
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
