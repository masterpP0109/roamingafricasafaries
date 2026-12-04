"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Check,
  CheckCircle2,
  Compass,
  Loader2,
  MessageSquare,
} from "lucide-react";
import { formatExperiencePriceDisplay } from "@/lib/money";
import { buildWhatsAppUrl } from "@/lib/brand";
import { TurnstileWidget } from "@/components/security/TurnstileWidget";

type PlannerState = {
  motivation: string;
  travellerType: string;
  adultsCount: number;
  childrenCount: number;
  childAgesText: string;
  accessibilityNeeds: string;
  requiresAccessible: boolean;
  travelDateMode: "SPECIFIC" | "FLEXIBLE" | "MONTH" | "UNDECIDED";
  preferredMonth: string;
  startDate: string;
  durationDays: number;
  preferredStyle: string;
  budgetTier: string;
  selectedSlugs: string[];
};

const STORAGE_KEY = "ras_planner_draft_v1";

const DEFAULT_STATE: PlannerState = {
  motivation: "wildlife",
  travellerType: "couple",
  adultsCount: 2,
  childrenCount: 0,
  childAgesText: "",
  accessibilityNeeds: "",
  requiresAccessible: false,
  travelDateMode: "FLEXIBLE",
  preferredMonth: "August 2027",
  startDate: "",
  durationDays: 3,
  preferredStyle: "BALANCED",
  budgetTier: "HELP_ME_DECIDE",
  selectedSlugs: [],
};

type RecResponse = {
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

export function SafariPlannerWizard() {
  const searchParams = useSearchParams();
  const [step, setStep] = useState(1);
  const [state, setState] = useState<PlannerState>(DEFAULT_STATE);
  const [recs, setRecs] = useState<RecResponse | null>(null);
  const [loadingRecs, setLoadingRecs] = useState(false);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  const [turnstileResetKey, setTurnstileResetKey] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState<{
    referenceCode: string;
    resumeUrl: string;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const resumeToken = searchParams.get("resume");
    const preselected = searchParams.get("selected");
    const expSlug = searchParams.get("experience");

    if (resumeToken) {
      fetch(`/api/enquiries/resume?token=${encodeURIComponent(resumeToken)}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          if (data?.enquiry) {
            setState((prev) => ({
              ...prev,
              motivation: data.enquiry.motivation || prev.motivation,
              travellerType: data.enquiry.travellerType || prev.travellerType,
              adultsCount: data.enquiry.adultsCount || 2,
              childrenCount: data.enquiry.childrenCount || 0,
              childAgesText: Array.isArray(data.enquiry.childAges)
                ? data.enquiry.childAges.join(", ")
                : "",
              accessibilityNeeds: data.enquiry.accessibilityNeeds || "",
              preferredMonth: data.enquiry.preferredMonth || "",
              durationDays: data.enquiry.durationDays || 3,
              budgetTier: data.enquiry.budgetTier || "HELP_ME_DECIDE",
              selectedSlugs: data.enquiry.selectedSlugs || [],
            }));
          }
        })
        .catch(() => {});
      return;
    }

    void Promise.resolve().then(() => {
      try {
        const saved = localStorage.getItem(STORAGE_KEY);
        const parsed = saved ? (JSON.parse(saved) as Partial<PlannerState>) : {};
        const slugs = [
          ...(preselected ? preselected.split(",").filter(Boolean) : []),
          ...(expSlug ? [expSlug] : []),
        ];
        setState((prev) => ({
          ...prev,
          ...parsed,
          selectedSlugs:
            slugs.length > 0
              ? Array.from(new Set([...(parsed.selectedSlugs || prev.selectedSlugs), ...slugs]))
              : parsed.selectedSlugs || prev.selectedSlugs,
        }));
      } catch {
        // ignore
      }
    });
  }, [searchParams]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore
    }
  }, [state]);

  const parsedChildAges = state.childAgesText
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
    .map(Number)
    .filter((n) => Number.isFinite(n) && n >= 0 && n <= 17);

  const youngestChildAge =
    state.childrenCount > 0 && parsedChildAges.length > 0
      ? Math.min(...parsedChildAges)
      : null;

  async function loadRecommendations() {
    setLoadingRecs(true);
    try {
      const budgetMap: Record<string, number | null> = {
        VALUE: 13000,
        COMFORT: 22000,
        LUXURY: null,
        HELP_ME_DECIDE: null,
      };
      const res = await fetch("/api/compass/recommend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          motivation: state.motivation,
          travellerType: state.travellerType,
          durationDays: state.durationDays,
          familyWithChildren: state.childrenCount > 0,
          youngestChildAge,
          requiresAccessible: state.requiresAccessible,
          maxBudgetPerPersonCents: budgetMap[state.budgetTier] ?? null,
        }),
      });
      if (res.ok) {
        setRecs((await res.json()) as RecResponse);
      }
    } finally {
      setLoadingRecs(false);
    }
  }

  const goToStep = (next: number) => {
    setStep(next);
    if (next === 5) {
      void loadRecommendations();
    }
  };

  const toggleSlug = (slug: string) => {
    setState((prev) => ({
      ...prev,
      selectedSlugs: prev.selectedSlugs.includes(slug)
        ? prev.selectedSlugs.filter((s) => s !== slug)
        : [...prev.selectedSlugs, slug],
    }));
  };

  async function submitProposalRequest(e: React.FormEvent) {
    e.preventDefault();
    if (!turnstileToken) {
      setError("Please complete the security verification check before submitting.");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          email,
          phone,
          contactChannel: "PLANNER",
          leadSource: "SAFARI_PLANNER",
          motivation: state.motivation,
          travellerType: state.travellerType,
          adultsCount: state.adultsCount,
          childrenCount: state.childrenCount,
          childAges: parsedChildAges,
          accessibilityNeeds: state.accessibilityNeeds || undefined,
          travelDateMode: state.travelDateMode,
          preferredMonth: state.preferredMonth || undefined,
          startDate: state.startDate || undefined,
          durationDays: state.durationDays,
          budgetTier: state.budgetTier,
          preferredStyle: state.preferredStyle,
          selectedSlugs: state.selectedSlugs,
          message: notes || undefined,
          turnstileToken,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to submit planning request.");
        setTurnstileResetKey((k) => k + 1);
        return;
      }
      setSubmitted({
        referenceCode: data.referenceCode,
        resumeUrl: data.resumeUrl,
      });
    } catch {
      setError("Network error while saving your safari plan.");
      setTurnstileResetKey((k) => k + 1);
    } finally {
      setSubmitting(false);
    }
  }

  const whatsappSummaryUrl = buildWhatsAppUrl(
    `Hello Roaming Africa Safaris! My Safari Planner summary: Motivation=${state.motivation}, Adults=${state.adultsCount}, Children=${state.childrenCount}, Dates=${
      state.startDate || state.preferredMonth || state.travelDateMode
    }, Duration=${state.durationDays} days, Selected=${
      state.selectedSlugs.join(", ") || "Open to recommendations"
    }.`
  );

  return (
    <div className="border border-[#EA7D19] bg-[#FAF6EE] p-6 sm:p-10">
      {/* Progress indicator */}
      <div className="mb-8 border-b border-[#E5DAC9] pb-5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold tracking-wider text-[#B4520B] uppercase">
          <span className="inline-flex items-center gap-1.5">
            <Compass className="h-4 w-4" />
            Stage {step} of 6
          </span>
          <span>No account required · Progress saved automatically</span>
        </div>
        <div className="mt-3 grid grid-cols-6 gap-1.5">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div
              key={n}
              className={`h-1.5 ${n <= step ? "bg-[#161412]" : "bg-[#E5DAC9]"}`}
            />
          ))}
        </div>
      </div>

      {step === 1 && (
        <div className="space-y-6">
          <h2 className="font-editorial text-3xl font-semibold text-[#161412]">
            1. What brings you to Victoria Falls &amp; Southern Africa?
          </h2>
          <div className="grid gap-3 sm:grid-cols-3">
            {[
              { id: "wildlife", label: "Wildlife & Nature" },
              { id: "adventure", label: "Adventure & Adrenaline" },
              { id: "romance", label: "Romance & Escape" },
              { id: "family", label: "Family Memories" },
              { id: "culture", label: "Culture & Discovery" },
              { id: "luxury", label: "Luxury & Relaxation" },
            ].map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setState({ ...state, motivation: m.id })}
                className={`border p-4 text-left transition-colors ${
                  state.motivation === m.id
                    ? "border-[#161412] bg-[#161412] text-[#F3ECE0]"
                    : "border-[#EA7D19] bg-white text-[#231F1C] hover:border-[#161412]"
                }`}
              >
                <p className="font-editorial text-xl font-semibold">{m.label}</p>
              </button>
            ))}
          </div>
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => goToStep(2)}
              className="bg-[#161412] px-6 py-3 text-xs font-semibold tracking-wider text-[#F3ECE0] uppercase"
            >
              Continue →
            </button>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-6">
          <h2 className="font-editorial text-3xl font-semibold text-[#161412]">
            2. Who is travelling?
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-[#161412] uppercase">
                Traveller Type
              </label>
              <select
                value={state.travellerType}
                onChange={(e) => setState({ ...state, travellerType: e.target.value })}
                className="mt-1.5 w-full border border-[#EA7D19] bg-white px-3 py-2.5 text-sm"
              >
                <option value="couple">Couple / Honeymoon</option>
                <option value="family">Family</option>
                <option value="solo">Solo Traveller</option>
                <option value="friends">Friends / Small Group</option>
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#161412] uppercase">
                  Adults
                </label>
                <input
                  type="number"
                  min={1}
                  max={30}
                  value={state.adultsCount}
                  onChange={(e) =>
                    setState({ ...state, adultsCount: Math.max(1, Number(e.target.value)) })
                  }
                  className="mt-1.5 w-full border border-[#EA7D19] bg-white px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#161412] uppercase">
                  Children
                </label>
                <input
                  type="number"
                  min={0}
                  max={20}
                  value={state.childrenCount}
                  onChange={(e) =>
                    setState({ ...state, childrenCount: Math.max(0, Number(e.target.value)) })
                  }
                  className="mt-1.5 w-full border border-[#EA7D19] bg-white px-3 py-2 text-sm"
                />
              </div>
            </div>
          </div>

          {state.childrenCount > 0 && (
            <div>
              <label className="block text-xs font-semibold text-[#161412] uppercase">
                Children&apos;s Ages (comma-separated, so we respect activity age limits)
              </label>
              <input
                type="text"
                placeholder="e.g. 7, 11"
                value={state.childAgesText}
                onChange={(e) => setState({ ...state, childAgesText: e.target.value })}
                className="mt-1.5 w-full border border-[#EA7D19] bg-white px-3 py-2 text-sm"
              />
            </div>
          )}

          <div className="space-y-3 border-t border-[#E5DAC9] pt-4">
            <label className="inline-flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={state.requiresAccessible}
                onChange={(e) =>
                  setState({ ...state, requiresAccessible: e.target.checked })
                }
                className="h-4 w-4 accent-[#161412]"
              />
              <span>Prioritise step-free / accessible-friendly experiences</span>
            </label>
            <input
              type="text"
              placeholder="Optional mobility or dietary considerations..."
              value={state.accessibilityNeeds}
              onChange={(e) =>
                setState({ ...state, accessibilityNeeds: e.target.value })
              }
              className="w-full border border-[#EA7D19] bg-white px-3 py-2 text-sm"
            />
          </div>

          <div className="flex justify-between">
            <button
              type="button"
              onClick={() => goToStep(1)}
              className="border border-[#161412] px-5 py-2.5 text-xs font-semibold uppercase"
            >
              ← Back
            </button>
            <button
              type="button"
              onClick={() => goToStep(3)}
              className="bg-[#161412] px-6 py-3 text-xs font-semibold tracking-wider text-[#F3ECE0] uppercase"
            >
              Continue →
            </button>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="space-y-6">
          <h2 className="font-editorial text-3xl font-semibold text-[#161412]">
            3. When are you thinking of travelling?
          </h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {(
              [
                { id: "SPECIFIC", label: "Specific Dates" },
                { id: "FLEXIBLE", label: "Flexible Window" },
                { id: "MONTH", label: "Preferred Month" },
                { id: "UNDECIDED", label: "Still Deciding" },
              ] as const
            ).map((mode) => (
              <button
                key={mode.id}
                type="button"
                onClick={() => setState({ ...state, travelDateMode: mode.id })}
                className={`border p-4 text-left text-sm font-semibold ${
                  state.travelDateMode === mode.id
                    ? "border-[#161412] bg-[#161412] text-[#F3ECE0]"
                    : "border-[#EA7D19] bg-white text-[#161412]"
                }`}
              >
                {mode.label}
              </button>
            ))}
          </div>

          {state.travelDateMode === "SPECIFIC" && (
            <div>
              <label className="block text-xs font-semibold text-[#161412] uppercase">
                Preferred Arrival Date
              </label>
              <input
                type="date"
                value={state.startDate}
                onChange={(e) => setState({ ...state, startDate: e.target.value })}
                className="mt-1.5 border border-[#EA7D19] bg-white px-3 py-2 text-sm"
              />
            </div>
          )}

          {(state.travelDateMode === "MONTH" || state.travelDateMode === "FLEXIBLE") && (
            <div>
              <label className="block text-xs font-semibold text-[#161412] uppercase">
                Preferred Month / Season
              </label>
              <input
                type="text"
                placeholder="e.g. August 2027"
                value={state.preferredMonth}
                onChange={(e) => setState({ ...state, preferredMonth: e.target.value })}
                className="mt-1.5 w-full max-w-sm border border-[#EA7D19] bg-white px-3 py-2 text-sm"
              />
            </div>
          )}

          <div className="flex justify-between">
            <button
              type="button"
              onClick={() => goToStep(2)}
              className="border border-[#161412] px-5 py-2.5 text-xs font-semibold uppercase"
            >
              ← Back
            </button>
            <button
              type="button"
              onClick={() => goToStep(4)}
              className="bg-[#161412] px-6 py-3 text-xs font-semibold tracking-wider text-[#F3ECE0] uppercase"
            >
              Continue →
            </button>
          </div>
        </div>
      )}

      {step === 4 && (
        <div className="space-y-6">
          <h2 className="font-editorial text-3xl font-semibold text-[#161412]">
            4. Duration, Style &amp; Budget Guidance
          </h2>
          <div className="grid gap-5 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold text-[#161412] uppercase">
                Days in Region
              </label>
              <select
                value={state.durationDays}
                onChange={(e) =>
                  setState({ ...state, durationDays: Number(e.target.value) })
                }
                className="mt-1.5 w-full border border-[#EA7D19] bg-white px-3 py-2.5 text-sm"
              >
                <option value={1}>1 Day / Transit</option>
                <option value={2}>2 Days</option>
                <option value={3}>3 Days (Classic)</option>
                <option value={4}>4 Days (With Chobe)</option>
                <option value={5}>5+ Days</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#161412] uppercase">
                Accommodation &amp; Pace Style
              </label>
              <select
                value={state.preferredStyle}
                onChange={(e) =>
                  setState({ ...state, preferredStyle: e.target.value })
                }
                className="mt-1.5 w-full border border-[#EA7D19] bg-white px-3 py-2.5 text-sm"
              >
                <option value="BALANCED">Balanced Boutique</option>
                <option value="ADVENTURE">Active &amp; Outdoors</option>
                <option value="LUXURY">Luxury Riverfront</option>
                <option value="ACTIVITY_ONLY">Activities Only (Have Hotel)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#161412] uppercase">
                Per-Activity Budget Guidance
              </label>
              <select
                value={state.budgetTier}
                onChange={(e) => setState({ ...state, budgetTier: e.target.value })}
                className="mt-1.5 w-full border border-[#EA7D19] bg-white px-3 py-2.5 text-sm"
              >
                <option value="HELP_ME_DECIDE">Help Me Decide</option>
                <option value="VALUE">Under $130 per activity</option>
                <option value="COMFORT">Up to $220 per activity</option>
                <option value="LUXURY">All options (incl. 25-min flight)</option>
              </select>
            </div>
          </div>

          <div className="flex justify-between">
            <button
              type="button"
              onClick={() => goToStep(3)}
              className="border border-[#161412] px-5 py-2.5 text-xs font-semibold uppercase"
            >
              ← Back
            </button>
            <button
              type="button"
              onClick={() => goToStep(5)}
              className="bg-[#161412] px-6 py-3 text-xs font-semibold tracking-wider text-[#F3ECE0] uppercase"
            >
              See Matched Experiences →
            </button>
          </div>
        </div>
      )}

      {step === 5 && (
        <div className="space-y-6">
          <div>
            <h2 className="font-editorial text-3xl font-semibold text-[#161412]">
              5. Tailored Recommendations
            </h2>
            <p className="mt-1 text-sm text-[#59524C]">
              Select the experiences you&apos;d like our Victoria Falls specialist to
              price and verify for your dates.
            </p>
          </div>

          {loadingRecs ? (
            <div className="flex items-center gap-2 py-8 text-sm text-[#59524C]">
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Matching verified experiences against your party rules...</span>
            </div>
          ) : (
            recs && (
              <>
                {recs.excludedCount > 0 && (
                  <p className="border border-[#EA7D19] bg-white px-4 py-2.5 text-xs text-[#59524C]">
                    {recs.excludedCount} experience(s) were automatically excluded based
                    on child age requirements, accessibility priority, or budget cap.
                  </p>
                )}

                <div className="grid gap-4 md:grid-cols-2">
                  {recs.experiences.map(({ item, matchReasons }) => {
                    const selected = state.selectedSlugs.includes(item.slug);
                    return (
                      <button
                        key={item.slug}
                        type="button"
                        onClick={() => toggleSlug(item.slug)}
                        className={`flex flex-col justify-between border p-4 text-left transition-colors ${
                          selected
                            ? "border-[#161412] bg-[#161412]/5 ring-1 ring-[#161412]"
                            : "border-[#E5DAC9] bg-white hover:border-[#B4520B]"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="text-[10px] font-semibold tracking-[0.2em] text-[#B4520B] uppercase">
                              {item.category} · {item.destinationName}
                            </p>
                            <h3 className="mt-1 font-editorial text-xl font-semibold text-[#161412]">
                              {item.title}
                            </h3>
                            <p className="mt-1 text-xs text-[#59524C]">
                              {matchReasons[0]}
                            </p>
                          </div>
                          <span
                            className={`flex h-6 w-6 shrink-0 items-center justify-center border ${
                              selected
                                ? "border-[#161412] bg-[#161412] text-white"
                                : "border-[#EA7D19]"
                            }`}
                          >
                            {selected && <Check className="h-3.5 w-3.5" />}
                          </span>
                        </div>
                        <div className="mt-3 flex justify-between border-t border-[#E5DAC9] pt-2 text-xs">
                          <span>{item.durationLabel}</span>
                          <span className="font-semibold text-[#161412]">
                            {formatExperiencePriceDisplay(item, recs.referenceIso).headline}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </>
            )
          )}

          <div className="flex justify-between">
            <button
              type="button"
              onClick={() => goToStep(4)}
              className="border border-[#161412] px-5 py-2.5 text-xs font-semibold uppercase"
            >
              ← Back
            </button>
            <button
              type="button"
              onClick={() => goToStep(6)}
              className="bg-[#161412] px-6 py-3 text-xs font-semibold tracking-wider text-[#F3ECE0] uppercase"
            >
              Continue to Proposal Options →
            </button>
          </div>
        </div>
      )}

      {step === 6 && (
        <div className="space-y-6">
          {submitted ? (
            <div className="space-y-4 border border-[#161412] bg-white p-8">
              <p className="inline-flex items-center gap-2 font-editorial text-3xl font-semibold text-[#161412]">
                <CheckCircle2 className="h-6 w-6" />
                Tailored Proposal Request Received ({submitted.referenceCode})
              </p>
              <p className="text-sm text-[#59524C]">
                Thank you, {fullName}. Our Victoria Falls specialists have received your plan and
                will check availability before sending your personalised safari quotation
                link to <strong>{email}</strong>.
              </p>
              <div className="border border-[#E5DAC9] bg-[#FAF6EE] p-4 text-xs">
                <p className="font-semibold text-[#161412]">
                  Bookmarkable Resume Link (save or share across devices):
                </p>
                <p className="mt-1 break-all font-mono text-[#59524C]">
                  {submitted.resumeUrl}
                </p>
              </div>
              <div className="flex flex-wrap gap-3 pt-2">
                <a
                  href={whatsappSummaryUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 bg-[#161412] px-5 py-2.5 text-xs font-semibold tracking-wider text-[#F3ECE0] uppercase"
                >
                  <MessageSquare className="h-4 w-4 text-[#EA7D19]" />
                  <span>Continue on WhatsApp</span>
                </a>
                <Link
                  href="/experiences"
                  className="border border-[#161412] px-5 py-2.5 text-xs font-semibold tracking-wider text-[#161412] uppercase"
                >
                  Browse More Experiences
                </Link>
              </div>
            </div>
          ) : (
            <>
              <div>
                <h2 className="font-editorial text-3xl font-semibold text-[#161412]">
                  6. Request Your Personalised Safari Quotation
                </h2>
                <p className="mt-1 text-sm text-[#59524C]">
                  Selected items: {state.selectedSlugs.length || "Specialist recommendations"} ·{" "}
                  {state.adultsCount} adult(s)
                  {state.childrenCount > 0 ? `, ${state.childrenCount} child(ren)` : ""}
                </p>
              </div>

              <form onSubmit={submitProposalRequest} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-[#161412] uppercase">
                      Your Name *
                    </label>
                    <input
                      required
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="mt-1.5 w-full border border-[#EA7D19] bg-white px-3 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#161412] uppercase">
                      Email for Personalised Quotation Link *
                    </label>
                    <input
                      required
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="mt-1.5 w-full border border-[#EA7D19] bg-white px-3 py-2.5 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#161412] uppercase">
                    WhatsApp or Phone (Optional)
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="mt-1.5 w-full border border-[#EA7D19] bg-white px-3 py-2.5 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#161412] uppercase">
                    Special Occasions, Accommodation Tier or Questions
                  </label>
                  <textarea
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="mt-1.5 w-full border border-[#EA7D19] bg-white px-3 py-2.5 text-sm"
                  />
                </div>

                <TurnstileWidget
                  action="safari_planner"
                  onToken={setTurnstileToken}
                  resetKey={turnstileResetKey}
                />

                {error && <p className="text-sm text-red-700">{error}</p>}

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => goToStep(5)}
                    className="border border-[#161412] px-5 py-2.5 text-xs font-semibold uppercase"
                  >
                    ← Back
                  </button>
                  <div className="flex flex-wrap gap-3">
                    <a
                      href={whatsappSummaryUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 border border-[#161412] bg-white px-5 py-3 text-xs font-semibold tracking-wider text-[#161412] uppercase"
                    >
                      <MessageSquare className="h-4 w-4 text-[#B4520B]" />
                      <span>Send via WhatsApp</span>
                    </a>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex items-center gap-2 bg-[#161412] px-6 py-3 text-xs font-semibold tracking-wider text-[#F3ECE0] uppercase disabled:opacity-50"
                    >
                      {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                      <span>Request Tailored Proposal</span>
                    </button>
                  </div>
                </div>
              </form>
            </>
          )}
        </div>
      )}
    </div>
  );
}
