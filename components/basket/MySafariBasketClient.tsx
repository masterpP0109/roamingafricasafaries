"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  Calendar,
  Check,
  Loader2,
  Share2,
  ShoppingBag,
  Trash2,
} from "lucide-react";
import {
  BasketItem,
  TimeSlotPreference,
  useSaved,
} from "@/components/saved/SavedProvider";
import { formatUsd } from "@/lib/money";
import { detectBasketConflicts } from "@/lib/pricing";

export function MySafariBasketClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const {
    basketItems,
    updateBasketItem,
    removeFromBasket,
    clearBasket,
    replaceBasket,
  } = useSaved();

  const [step, setStep] = useState<"BASKET" | "TRAVELLER">("BASKET");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [shareCopied, setShareCopied] = useState(false);

  // Step 3 Traveller Details
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [country, setCountry] = useState("");
  const [accommodationLocation, setAccommodationLocation] = useState("");
  const [accommodationNotBooked, setAccommodationNotBooked] = useState(false);
  const [specialRequirements, setSpecialRequirements] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // Support opening a shared basket URL (?share=...)
  useEffect(() => {
    const encoded = searchParams.get("share");
    if (!encoded) return;
    void Promise.resolve().then(() => {
      try {
        const json = decodeURIComponent(escape(atob(encoded)));
        const parsed = JSON.parse(json) as BasketItem[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          replaceBasket(parsed);
        }
      } catch {
        // ignore invalid share string
      }
    });
  }, [searchParams, replaceBasket]);

  const conflicts = useMemo(
    () =>
      detectBasketConflicts(
        basketItems.map((it) => ({
          id: it.id,
          slug: it.slug,
          title: it.title,
          preferredDate: it.preferredDate,
          timeSlot: it.timeSlot,
          durationHours: it.durationHours,
          minAge: it.minAge,
          childAges: it.childAges,
          destinationName: it.destinationName,
        }))
      ),
    [basketItems]
  );

  const hasBlockingConflict = conflicts.some((c) => c.severity === "ERROR");
  const subtotalCents = basketItems.reduce(
    (sum, item) => sum + (item.estimatedSubtotalCents || 0),
    0
  );

  async function handleShareBasket() {
    try {
      const encoded = btoa(unescape(encodeURIComponent(JSON.stringify(basketItems))));
      const url = `${window.location.origin}/my-safari-basket?share=${encodeURIComponent(
        encoded
      )}`;
      await navigator.clipboard.writeText(url);
      setShareCopied(true);
      setTimeout(() => setShareCopied(false), 3000);
    } catch {
      // ignore clipboard errors
    }
  }

  async function submitBookingRequest(e: React.FormEvent) {
    e.preventDefault();
    if (hasBlockingConflict || basketItems.length === 0) return;
    setSubmitting(true);
    setSubmitError(null);
    try {
      const res = await fetch("/api/bookings/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: basketItems.map((it) => ({
            id: it.id,
            type: it.type,
            slug: it.slug,
            title: it.title,
            preferredDate: it.preferredDate,
            timeSlot: it.timeSlot,
            adultsCount: it.adultsCount,
            childrenCount: it.childrenCount,
            childAges: it.childAges,
          })),
          traveller: {
            firstName,
            lastName,
            email,
            phone,
            country: country || undefined,
            accommodationLocation: accommodationNotBooked
              ? undefined
              : accommodationLocation || undefined,
            accommodationNotBooked,
            specialRequirements: specialRequirements || undefined,
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSubmitError(data.error || "Unable to submit your availability request.");
        return;
      }
      clearBasket();
      router.push(data.statusUrl);
    } catch {
      setSubmitError("Network error submitting your booking request. Your details are preserved.");
    } finally {
      setSubmitting(false);
    }
  }

  if (basketItems.length === 0) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16">
        <div className="border border-[#E3DACB] bg-[#FAF8F3] p-12 text-center">
          <ShoppingBag className="mx-auto h-9 w-9 text-[#967B52]" />
          <h2 className="mt-3 font-editorial text-3xl font-semibold text-[#23392B]">
            Your Safari Basket is currently empty
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-[#5A6058]">
            Explore individual Victoria Falls experiences, curated safari packages,
            or launch the Personalised Safari Planner.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/experiences"
              className="bg-[#23392B] px-6 py-3 text-xs font-semibold tracking-wider text-[#F4F0E7] uppercase"
            >
              Explore Experiences
            </Link>
            <Link
              href="/safaris"
              className="border border-[#23392B] px-6 py-3 text-xs font-semibold tracking-wider text-[#23392B] uppercase"
            >
              Browse Safari Packages
            </Link>
            <Link
              href="/plan-my-safari"
              className="border border-[#D0B78B] bg-white px-6 py-3 text-xs font-semibold tracking-wider text-[#23392B] uppercase"
            >
              Plan My Safari
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      {/* Progress indicator */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-[#E3DACB] pb-4">
        <div>
          <p className="text-xs font-semibold tracking-[0.22em] text-[#967B52] uppercase">
            {step === "BASKET"
              ? "Step 1 of 4 · My Safari Basket"
              : "Step 2 of 4 · Booking Request"}
          </p>
          <h2 className="font-editorial text-3xl font-semibold text-[#23392B]">
            {step === "BASKET"
              ? `My Safari (${basketItems.length} ${
                  basketItems.length === 1 ? "item" : "items"
                })`
              : "Tell us about your trip"}
          </h2>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleShareBasket}
            className="inline-flex items-center gap-1.5 border border-[#D0B78B] bg-white px-3.5 py-2 text-xs font-semibold text-[#23392B] hover:border-[#23392B]"
          >
            {shareCopied ? (
              <Check className="h-3.5 w-3.5 text-[#23392B]" />
            ) : (
              <Share2 className="h-3.5 w-3.5 text-[#967B52]" />
            )}
            <span>{shareCopied ? "Share Link Copied" : "Share Planned Safari"}</span>
          </button>
        </div>
      </div>

      {/* Conflicts / Eligibility Banner */}
      {conflicts.length > 0 && (
        <div className="mb-6 space-y-2">
          {conflicts.map((c, idx) => (
            <div
              key={idx}
              className={`flex items-start gap-2.5 border p-4 text-xs ${
                c.severity === "ERROR"
                  ? "border-red-300 bg-red-50 text-red-900"
                  : "border-amber-300 bg-amber-50 text-amber-950"
              }`}
            >
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{c.message}</span>
            </div>
          ))}
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-8">
          {step === "BASKET" ? (
            <>
              {basketItems.map((item) => {
                const isEditing = editingId === item.id;
                return (
                  <article
                    key={item.id}
                    className="border border-[#E3DACB] bg-[#FAF8F3] p-5"
                  >
                    <div className="flex flex-col gap-4 sm:flex-row">
                      <div className="relative aspect-[4/3] w-full shrink-0 overflow-hidden bg-[#23392B]/10 sm:w-40">
                        <Image
                          src={item.image}
                          alt={item.title}
                          fill
                          sizes="160px"
                          className="object-cover"
                        />
                      </div>

                      <div className="flex flex-1 flex-col justify-between">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div>
                            <p className="text-[10px] font-semibold tracking-[0.2em] text-[#967B52] uppercase">
                              {item.category} · {item.destinationName}
                            </p>
                            <h3 className="mt-1 font-editorial text-2xl font-semibold text-[#23392B]">
                              <Link
                                href={
                                  item.type === "experience"
                                    ? `/experiences/${item.slug}`
                                    : `/safaris/${item.slug}`
                                }
                                className="hover:underline"
                              >
                                {item.title}
                              </Link>
                            </h3>
                            <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-[#5A6058]">
                              <Calendar className="h-3.5 w-3.5 text-[#967B52]" />
                              <span>
                                {item.preferredDate || "Flexible date"} ·{" "}
                                {item.timeSlot.replace("_", " ")} ·{" "}
                                {item.adultsCount} adult(s)
                                {item.childrenCount > 0
                                  ? `, ${item.childrenCount} child(ren)`
                                  : ""}
                              </span>
                            </p>
                          </div>

                          <div className="text-right">
                            <p className="font-editorial text-2xl font-semibold text-[#23392B]">
                              {formatUsd(item.estimatedSubtotalCents)}
                            </p>
                            {item.unitPriceCents && (
                              <p className="text-[11px] text-[#5A6058]">
                                from {formatUsd(item.unitPriceCents)} / adult
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="mt-4 flex flex-wrap items-center gap-4 border-t border-[#E3DACB] pt-3 text-xs">
                          <button
                            type="button"
                            onClick={() =>
                              setEditingId(isEditing ? null : item.id)
                            }
                            className="font-semibold text-[#23392B] underline underline-offset-4"
                          >
                            {isEditing ? "Done Editing" : "Edit Date / Travellers"}
                          </button>
                          <button
                            type="button"
                            onClick={() => removeFromBasket(item.id)}
                            className="inline-flex items-center gap-1 text-[#5A6058] hover:text-red-700"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            <span>Remove</span>
                          </button>
                        </div>
                      </div>
                    </div>

                    {isEditing && (
                      <div className="mt-4 grid gap-3 border-t border-[#E3DACB] bg-white p-4 sm:grid-cols-4">
                        <div>
                          <label className="block text-[11px] font-semibold uppercase">
                            Date
                          </label>
                          <input
                            type="date"
                            value={item.preferredDate}
                            onChange={(e) =>
                              updateBasketItem(item.id, {
                                preferredDate: e.target.value,
                              })
                            }
                            className="mt-1 w-full border border-[#D0B78B] px-2.5 py-1.5 text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold uppercase">
                            Departure Window
                          </label>
                          <select
                            value={item.timeSlot}
                            onChange={(e) =>
                              updateBasketItem(item.id, {
                                timeSlot: e.target.value as TimeSlotPreference,
                              })
                            }
                            className="mt-1 w-full border border-[#D0B78B] px-2.5 py-1.5 text-xs"
                          >
                            <option value="FLEXIBLE">Flexible</option>
                            <option value="MORNING">Morning</option>
                            <option value="AFTERNOON">Afternoon</option>
                            <option value="EVENING">Evening</option>
                            <option value="FULL_DAY">Full Day</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold uppercase">
                            Adults
                          </label>
                          <input
                            type="number"
                            min={1}
                            max={30}
                            value={item.adultsCount}
                            onChange={(e) => {
                              const nextAdults = Math.max(1, Number(e.target.value));
                              const unit = item.unitPriceCents ?? 0;
                              updateBasketItem(item.id, {
                                adultsCount: nextAdults,
                                estimatedSubtotalCents:
                                  unit * (nextAdults + item.childrenCount),
                              });
                            }}
                            className="mt-1 w-full border border-[#D0B78B] px-2.5 py-1.5 text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold uppercase">
                            Children
                          </label>
                          <input
                            type="number"
                            min={0}
                            max={20}
                            value={item.childrenCount}
                            onChange={(e) => {
                              const nextChildren = Math.max(0, Number(e.target.value));
                              const unit = item.unitPriceCents ?? 0;
                              updateBasketItem(item.id, {
                                childrenCount: nextChildren,
                                estimatedSubtotalCents:
                                  unit * (item.adultsCount + nextChildren),
                              });
                            }}
                            className="mt-1 w-full border border-[#D0B78B] px-2.5 py-1.5 text-xs"
                          />
                        </div>
                      </div>
                    )}
                  </article>
                );
              })}

              <div className="pt-2">
                <Link
                  href="/experiences"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider text-[#23392B] uppercase underline underline-offset-4"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Continue exploring experiences</span>
                </Link>
              </div>
            </>
          ) : (
            <form
              id="traveller-request-form"
              onSubmit={submitBookingRequest}
              className="space-y-5 border border-[#E3DACB] bg-[#FAF8F3] p-6 sm:p-8"
            >
              <p className="text-sm text-[#5A6058]">
                Our Victoria Falls team will verify supplier availability for every
                activity before you make a payment. No account required; passport
                numbers are only requested later if required for cross-border Chobe
                entry.
              </p>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-[#23392B] uppercase">
                    First Name *
                  </label>
                  <input
                    required
                    type="text"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    className="mt-1.5 w-full border border-[#D0B78B] bg-white px-3 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#23392B] uppercase">
                    Last Name *
                  </label>
                  <input
                    required
                    type="text"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    className="mt-1.5 w-full border border-[#D0B78B] bg-white px-3 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-[#23392B] uppercase">
                    Email Address *
                  </label>
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="mt-1.5 w-full border border-[#D0B78B] bg-white px-3 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#23392B] uppercase">
                    WhatsApp / Phone Number *
                  </label>
                  <input
                    required
                    type="tel"
                    placeholder="+263 ..."
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="mt-1.5 w-full border border-[#D0B78B] bg-white px-3 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-[#23392B] uppercase">
                    Country of Residence
                  </label>
                  <input
                    type="text"
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    className="mt-1.5 w-full border border-[#D0B78B] bg-white px-3 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#23392B] uppercase">
                    Accommodation / Pickup Location
                  </label>
                  <input
                    type="text"
                    disabled={accommodationNotBooked}
                    placeholder="Hotel or lodge in Victoria Falls"
                    value={accommodationNotBooked ? "" : accommodationLocation}
                    onChange={(e) => setAccommodationLocation(e.target.value)}
                    className="mt-1.5 w-full border border-[#D0B78B] bg-white px-3 py-2.5 text-sm disabled:bg-gray-100"
                  />
                  <label className="mt-2 inline-flex items-center gap-2 text-xs text-[#5A6058]">
                    <input
                      type="checkbox"
                      checked={accommodationNotBooked}
                      onChange={(e) => setAccommodationNotBooked(e.target.checked)}
                      className="h-3.5 w-3.5 accent-[#23392B]"
                    />
                    <span>My accommodation has not yet been booked.</span>
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#23392B] uppercase">
                  Special Requirements (Optional)
                </label>
                <textarea
                  rows={3}
                  value={specialRequirements}
                  onChange={(e) => setSpecialRequirements(e.target.value)}
                  placeholder="Dietary notes, mobility needs, flight times, or lodge suggestions..."
                  className="mt-1.5 w-full border border-[#D0B78B] bg-white px-3 py-2 text-sm"
                />
              </div>

              {submitError && (
                <div className="border border-red-300 bg-red-50 p-3 text-xs text-red-900">
                  {submitError}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setStep("BASKET")}
                  className="border border-[#23392B] px-5 py-2.5 text-xs font-semibold uppercase"
                >
                  ← Back to Basket
                </button>
                <button
                  type="submit"
                  disabled={submitting || hasBlockingConflict}
                  className="inline-flex items-center gap-2 bg-[#23392B] px-7 py-3.5 text-xs font-semibold tracking-wider text-[#F4F0E7] uppercase hover:bg-[#18281E] disabled:opacity-50"
                >
                  {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                  <span>Request Availability</span>
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Persistent Basket Summary */}
        <aside className="lg:col-span-4">
          <div className="border border-[#D0B78B] bg-[#FAF8F3] p-6 lg:sticky lg:top-24">
            <p className="text-xs font-semibold tracking-[0.2em] text-[#967B52] uppercase">
              My Safari Summary
            </p>
            <div className="mt-4 space-y-2.5 border-b border-[#E3DACB] pb-4 text-xs">
              {basketItems.map((it) => (
                <div key={it.id} className="flex justify-between gap-2">
                  <span className="text-[#222622]">
                    {it.title} ({it.adultsCount + it.childrenCount})
                  </span>
                  <span className="font-semibold text-[#23392B]">
                    {formatUsd(it.estimatedSubtotalCents)}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-[#5A6058]">Activity subtotal</span>
                <span className="font-editorial text-2xl font-semibold text-[#23392B]">
                  {formatUsd(subtotalCents)}
                </span>
              </div>
              <div className="flex justify-between text-xs text-[#5A6058]">
                <span>Additional statutory fees</span>
                <span>To be confirmed</span>
              </div>
            </div>

            {step === "BASKET" && (
              <div className="mt-6 space-y-2.5">
                <button
                  type="button"
                  disabled={hasBlockingConflict}
                  onClick={() => setStep("TRAVELLER")}
                  className="w-full bg-[#23392B] px-5 py-3.5 text-xs font-semibold tracking-wider text-[#F4F0E7] uppercase hover:bg-[#18281E] disabled:opacity-50"
                >
                  Continue to Traveller Details →
                </button>
                <p className="text-center text-[11px] text-[#5A6058]">
                  No payment required until availability is verified in your Safari
                  Storybook.
                </p>
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
