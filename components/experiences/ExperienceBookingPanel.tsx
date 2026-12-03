"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, Loader2, MessageSquare, ShoppingBag } from "lucide-react";
import { formatUsd } from "@/lib/money";
import { buildWhatsAppUrl } from "@/lib/brand";
import {
  SaveButton,
  TimeSlotPreference,
  useSaved,
} from "@/components/saved/SavedProvider";
import { TurnstileWidget } from "@/components/security/TurnstileWidget";

export function ExperienceBookingPanel({
  experience,
}: {
  experience: {
    id: string;
    slug: string;
    title: string;
    category?: string;
    destinationName: string;
    durationLabel: string;
    durationHours?: number;
    priceCents: number | null;
    minAge: number;
    minGroupSize: number;
    maxCapacity: number;
    bookingMode: "ASSISTED" | "INSTANT";
    featuredImage: string;
  };
}) {
  const router = useRouter();
  const { addToBasket, basketItems } = useSaved();
  const [adults, setAdults] = useState(Math.max(2, experience.minGroupSize));
  const [children, setChildren] = useState(0);
  const [childAgesStr, setChildAgesStr] = useState("");
  const [preferredDate, setPreferredDate] = useState("");
  const [timeSlot, setTimeSlot] = useState<TimeSlotPreference>(
    (experience.durationHours ?? 2) >= 6 ? "FULL_DAY" : "FLEXIBLE"
  );
  const [addedFeedback, setAddedFeedback] = useState(false);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [showRequestForm, setShowRequestForm] = useState(false);

  const [quoteCalc, setQuoteCalc] = useState<{
    subtotalCents: number;
    totalCents: number;
    depositCents: number;
    balanceCents: number;
    depositPercent: number;
    within30DaysOfTravel?: boolean;
  } | null>(null);
  const [calcError, setCalcError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  const [turnstileResetKey, setTurnstileResetKey] = useState(0);

  const parsedChildAges = childAgesStr
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
    .map((n) => Number(n))
    .filter((n) => Number.isFinite(n) && n >= 0 && n <= 17);

  useEffect(() => {
    let active = true;
    const ages = childAgesStr
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
      .map((n) => Number(n))
      .filter((n) => Number.isFinite(n) && n >= 0 && n <= 17);

    async function runCalc() {
      try {
        const res = await fetch("/api/pricing/calculate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            experienceId: experience.id,
            adultsCount: adults,
            childrenCount: children,
            childAges: children > 0 ? ages : [],
            travelDate: preferredDate || undefined,
          }),
        });
        const data = await res.json();
        if (!active) return;
        if (!res.ok) {
          setCalcError(data.error || "Check participant eligibility.");
          setQuoteCalc(null);
          return;
        }
        setCalcError(null);
        setQuoteCalc(data);
      } catch {
        if (active) setCalcError("Unable to compute total right now.");
      }
    }
    void runCalc();
    return () => {
      active = false;
    };
  }, [experience.id, adults, children, childAgesStr, preferredDate]);

  function handleAddToBasket() {
    if (calcError) return;
    addToBasket({
      type: "experience",
      experienceId: experience.id,
      slug: experience.slug,
      title: experience.title,
      category: experience.category || "EXPERIENCE",
      destinationName: experience.destinationName,
      image: experience.featuredImage,
      preferredDate,
      timeSlot,
      adultsCount: adults,
      childrenCount: children,
      childAges: parsedChildAges,
      unitPriceCents: experience.priceCents,
      estimatedSubtotalCents:
        quoteCalc?.totalCents ?? (experience.priceCents ?? 0) * (adults + children),
      durationHours: experience.durationHours ?? 2,
      minAge: experience.minAge,
    });
    setAddedFeedback(true);
  }

  async function handleRequestSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!turnstileToken) {
      setSubmitError("Please complete the security verification check first.");
      return;
    }
    setSubmitting(true);
    setSubmitError(null);
    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          email,
          phone,
          contactChannel: "EXPERIENCE_PAGE",
          leadSource: `EXPERIENCE:${experience.slug}`,
          adultsCount: adults,
          childrenCount: children,
          childAges: parsedChildAges,
          travelDateMode: preferredDate ? "SPECIFIC" : "FLEXIBLE",
          startDate: preferredDate || undefined,
          selectedSlugs: [experience.slug],
          message:
            notes ||
            `Requesting availability for ${experience.title} (${adults} adults, ${children} children, ${timeSlot} window).`,
          turnstileToken,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSubmitError(data.error || "Unable to send request.");
        setTurnstileResetKey((k) => k + 1);
        return;
      }
      setSubmittedRef(data.referenceCode);
    } catch {
      setSubmitError("Network error submitting your request.");
      setTurnstileResetKey((k) => k + 1);
    } finally {
      setSubmitting(false);
    }
  }

  const waUrl = buildWhatsAppUrl(
    `Hello Roaming Africa Safaris, I'd like to check availability for ${experience.title} (${adults} adults${
      children > 0 ? `, ${children} children` : ""
    }${preferredDate ? ` on ${preferredDate}` : ""}).`
  );

  const handleInstantProceed = () => {
    const params = new URLSearchParams({
      experienceSlug: experience.slug,
      adults: String(adults),
      children: String(children),
      ...(preferredDate ? { date: preferredDate } : {}),
    });
    router.push(`/checkout?${params.toString()}`);
  };

  return (
    <>
      <aside className="border border-[#EA7D19] bg-[#FAF6EE] p-6 lg:sticky lg:top-24">
        <div className="flex items-start justify-between gap-2 border-b border-[#E5DAC9] pb-4">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.2em] text-[#B4520B] uppercase">
              {experience.bookingMode === "INSTANT"
                ? "Instant Booking Eligible"
                : "Specialist-Confirmed Availability"}
            </p>
            <p className="mt-1 font-editorial text-3xl font-semibold text-[#161412]">
              {formatUsd(experience.priceCents)}
              <span className="font-sans text-xs font-normal text-[#59524C]">
                {" "}
                / adult
              </span>
            </p>
          </div>
          <SaveButton
            compact
            item={{
              type: "experience",
              slug: experience.slug,
              title: experience.title,
              subtitle: experience.destinationName,
              image: experience.featuredImage,
              priceCents: experience.priceCents,
            }}
          />
        </div>

        <div className="mt-5 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#161412] uppercase">
                Preferred Date
              </label>
              <input
                type="date"
                value={preferredDate}
                onChange={(e) => setPreferredDate(e.target.value)}
                className="mt-1 w-full border border-[#EA7D19] bg-white px-2.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#161412] uppercase">
                Departure Window
              </label>
              <select
                value={timeSlot}
                onChange={(e) => setTimeSlot(e.target.value as TimeSlotPreference)}
                className="mt-1 w-full border border-[#EA7D19] bg-white px-2.5 py-2 text-sm"
              >
                <option value="FLEXIBLE">Flexible</option>
                <option value="MORNING">Morning</option>
                <option value="AFTERNOON">Afternoon</option>
                <option value="EVENING">Evening</option>
                <option value="FULL_DAY">Full Day</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#161412] uppercase">
                Adults
              </label>
              <input
                type="number"
                min={1}
                max={experience.maxCapacity}
                value={adults}
                onChange={(e) => setAdults(Math.max(1, Number(e.target.value)))}
                className="mt-1 w-full border border-[#EA7D19] bg-white px-3 py-2 text-sm"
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
                value={children}
                onChange={(e) => setChildren(Math.max(0, Number(e.target.value)))}
                className="mt-1 w-full border border-[#EA7D19] bg-white px-3 py-2 text-sm"
              />
            </div>
          </div>

          {children > 0 && (
            <div>
              <label className="block text-xs font-semibold text-[#161412] uppercase">
                Children&apos;s Ages (comma-separated)
              </label>
              <input
                type="text"
                placeholder={`e.g. 10, 14 (min age ${experience.minAge})`}
                value={childAgesStr}
                onChange={(e) => setChildAgesStr(e.target.value)}
                className="mt-1 w-full border border-[#EA7D19] bg-white px-3 py-2 text-sm"
              />
            </div>
          )}

          {calcError ? (
            <div className="border border-amber-300 bg-amber-50 p-3 text-xs text-amber-900">
              {calcError}
            </div>
          ) : (
            quoteCalc && (
              <div className="border border-[#E5DAC9] bg-white p-4 text-sm">
                <div className="flex justify-between">
                  <span className="text-[#59524C]">Estimated Activity Subtotal</span>
                  <span className="font-semibold text-[#161412]">
                    {formatUsd(quoteCalc.totalCents)}
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-[#59524C]">
                  Park fees and final availability to be confirmed.{" "}
                  {quoteCalc.within30DaysOfTravel
                    ? "Within 30 days of travel: full settlement applies on confirmation."
                    : `Standard ${quoteCalc.depositPercent}% deposit (${formatUsd(
                        quoteCalc.depositCents
                      )}) once verified.`}
                </p>
              </div>
            )
          )}

          {/* Primary Action: Add to My Safari Basket */}
          <button
            type="button"
            disabled={Boolean(calcError)}
            onClick={handleAddToBasket}
            className="inline-flex w-full items-center justify-center gap-2 bg-[#161412] px-5 py-3.5 text-xs font-semibold tracking-[0.16em] text-[#F3ECE0] uppercase hover:bg-[#0F0D0C] disabled:opacity-50"
          >
            <ShoppingBag className="h-4 w-4 text-[#EA7D19]" />
            <span>Add to My Safari</span>
          </button>
          <p className="text-center text-[11px] text-[#59524C]">
            No payment required at this stage.
          </p>

          {addedFeedback && (
            <div className="border border-[#161412] bg-white p-3.5 text-xs">
              <p className="font-semibold text-[#161412]">
                Added to My Safari Basket ({basketItems.length} item
                {basketItems.length === 1 ? "" : "s"})
              </p>
              <div className="mt-2 flex gap-2">
                <Link
                  href="/my-safari-basket"
                  className="bg-[#161412] px-3 py-1.5 font-semibold text-[#F3ECE0] uppercase"
                >
                  Open Basket &amp; Request →
                </Link>
              </div>
            </div>
          )}

          {submittedRef ? (
            <div className="border border-[#161412] bg-[#161412]/5 p-4 text-sm">
              <p className="inline-flex items-center gap-2 font-semibold text-[#161412]">
                <CheckCircle2 className="h-4 w-4" />
                Availability Request Received
              </p>
              <p className="mt-1 text-xs text-[#59524C]">
                Reference: <strong>{submittedRef}</strong>. Our Victoria Falls specialists will
                confirm availability and send your personalised safari quotation.
              </p>
            </div>
          ) : (
            <>
              {experience.bookingMode === "INSTANT" ? (
                <button
                  type="button"
                  disabled={Boolean(calcError)}
                  onClick={handleInstantProceed}
                  className="w-full border border-[#161412] px-5 py-2.5 text-xs font-semibold tracking-[0.16em] text-[#161412] uppercase hover:bg-[#161412] hover:text-[#F3ECE0] disabled:opacity-50"
                >
                  Instant Book Now
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowRequestForm((v) => !v)}
                  className="w-full border border-[#161412] px-5 py-2.5 text-xs font-semibold tracking-[0.16em] text-[#161412] uppercase hover:bg-[#161412] hover:text-[#F3ECE0]"
                >
                  {showRequestForm ? "Hide Quick Enquiry" : "Quick Single-Item Request"}
                </button>
              )}

              {showRequestForm && (
                <form
                  onSubmit={handleRequestSubmit}
                  className="space-y-3 border-t border-[#E5DAC9] pt-4"
                >
                  <input
                    required
                    type="text"
                    placeholder="Full name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full border border-[#EA7D19] bg-white px-3 py-2 text-sm"
                  />
                  <input
                    required
                    type="email"
                    placeholder="Email address"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full border border-[#EA7D19] bg-white px-3 py-2 text-sm"
                  />
                  <input
                    type="tel"
                    placeholder="Phone or WhatsApp (optional)"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full border border-[#EA7D19] bg-white px-3 py-2 text-sm"
                  />
                  <textarea
                    rows={2}
                    placeholder="Hotel pickup or special notes"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full border border-[#EA7D19] bg-white px-3 py-2 text-sm"
                  />
                  <TurnstileWidget
                    action="experience_enquiry"
                    onToken={setTurnstileToken}
                    resetKey={turnstileResetKey}
                  />
                  {submitError && (
                    <p className="text-xs text-red-700">{submitError}</p>
                  )}
                  <button
                    type="submit"
                    disabled={submitting || Boolean(calcError)}
                    className="inline-flex w-full items-center justify-center gap-2 bg-[#B4520B] px-4 py-2.5 text-xs font-semibold tracking-wider text-white uppercase hover:bg-[#7A623F] disabled:opacity-50"
                  >
                    {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                    <span>Send Quick Request</span>
                  </button>
                </form>
              )}
            </>
          )}

          <div className="grid grid-cols-2 gap-2 pt-1 text-center text-xs">
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 border border-[#EA7D19] bg-white px-3 py-2 font-medium text-[#161412] hover:border-[#161412]"
            >
              <MessageSquare className="h-3.5 w-3.5 text-[#B4520B]" />
              <span>WhatsApp</span>
            </a>
            <Link
              href={`/plan-my-safari?experience=${experience.slug}`}
              className="border border-[#EA7D19] bg-white px-3 py-2 font-medium text-[#161412] hover:border-[#161412]"
            >
              Add to Planner
            </Link>
          </div>
        </div>
      </aside>

      {/* Mobile sticky non-obstructive CTA */}
      <div className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-between border-t border-[#EA7D19] bg-[#FAF6EE]/95 px-4 py-3 backdrop-blur-sm lg:hidden">
        <div>
          <p className="text-[10px] tracking-wider text-[#59524C] uppercase">Per adult</p>
          <p className="font-editorial text-xl font-semibold text-[#161412]">
            {formatUsd(experience.priceCents)}
          </p>
        </div>
        <button
          type="button"
          onClick={handleAddToBasket}
          className="bg-[#161412] px-5 py-2.5 text-xs font-semibold tracking-wider text-[#F3ECE0] uppercase"
        >
          Add to My Safari
        </button>
      </div>
    </>
  );
}
