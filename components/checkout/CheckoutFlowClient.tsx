"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { CheckCircle2, Loader2, Lock, ShieldCheck } from "lucide-react";
import { formatUsd } from "@/lib/money";
import { TurnstileWidget } from "@/components/security/TurnstileWidget";

type MethodInfo = {
  provider: "PAYNOW" | "PESEPAY" | "BANK_TRANSFER";
  displayName: string;
  description: string;
  configured: boolean;
};

type QuoteSummary = {
  referenceCode: string;
  title: string;
  travelDateLabel: string;
  adultsCount: number;
  childrenCount: number;
  within30DaysOfTravel?: boolean;
  versions: Array<{
    versionNumber: number;
    subtotalCents: number;
    feesCents: number;
    discountCents: number;
    totalCents: number;
    depositPercent: number;
    cancellationTerms: string;
    items: Array<{ id: string; title: string; totalCents: number }>;
  }>;
};

export function CheckoutFlowClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const quoteRef = searchParams.get("quote") || "";
  const quoteToken = searchParams.get("token") || "";
  const bookingRef = searchParams.get("bookingRef") || "";
  const passportToken = searchParams.get("passportToken") || "";

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [methods, setMethods] = useState<MethodInfo[]>([]);
  const [quote, setQuote] = useState<QuoteSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [country, setCountry] = useState("");
  const [dietaryOrNotes, setDietaryOrNotes] = useState("");

  const [paymentChoice, setPaymentChoice] = useState<"DEPOSIT" | "FULL" | "BALANCE">(
    bookingRef ? "BALANCE" : "DEPOSIT"
  );
  const [provider, setProvider] = useState<"BANK_TRANSFER" | "PAYNOW" | "PESEPAY">(
    "BANK_TRANSFER"
  );
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [idempotencyKey] = useState(() => `idem-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`);

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  const [turnstileResetKey, setTurnstileResetKey] = useState(0);

  useEffect(() => {
    async function init() {
      setLoading(true);
      setLoadError(null);
      try {
        const mRes = await fetch("/api/payments/methods");
        if (mRes.ok) {
          const mData = (await mRes.json()) as { methods: MethodInfo[] };
          setMethods(mData.methods);
        }

        if (quoteRef && quoteToken) {
          const qRes = await fetch(
            `/api/quotes/${encodeURIComponent(quoteRef)}?token=${encodeURIComponent(
              quoteToken
            )}`
          );
          const qData = await qRes.json();
          if (!qRes.ok) {
            setLoadError(qData.error || "Unable to load quotation for checkout.");
          } else {
            setQuote(qData.quotation);
            setFullName(qData.quotation.travellerName || "");
            if (qData.quotation.within30DaysOfTravel) {
              setPaymentChoice("FULL");
            }
          }
        } else if (bookingRef && passportToken) {
          const pRes = await fetch("/api/passport", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ reference: bookingRef, token: passportToken }),
          });
          const pData = await pRes.json();
          if (!pRes.ok) {
            setLoadError(pData.error || "Unable to load booking balance.");
          } else {
            const b = pData.booking;
            setFullName(b.customer?.fullName || "");
            setEmail(b.customer?.email || "");
            setPhone(b.customer?.phone || "");
            const remaining = Math.max(0, b.totalCents - b.paidCents);
            setQuote({
              referenceCode: b.referenceCode,
              title: `${b.title} (Remaining Balance)`,
              travelDateLabel: b.travelDateLabel,
              adultsCount: b.adultsCount,
              childrenCount: b.childrenCount,
              versions: [
                {
                  versionNumber: 1,
                  subtotalCents: remaining,
                  feesCents: 0,
                  discountCents: 0,
                  totalCents: remaining,
                  depositPercent: 100,
                  cancellationTerms: b.cancellationTerms,
                  items: [
                    {
                      id: "balance",
                      title: `Remaining Balance on ${b.referenceCode}`,
                      totalCents: remaining,
                    },
                  ],
                },
              ],
            });
          }
        } else {
          setLoadError(
            "Checkout opens from an approved personalised safari quotation or your Journey Passport balance link."
          );
        }
      } finally {
        setLoading(false);
      }
    }
    void init();
  }, [quoteRef, quoteToken, bookingRef, passportToken]);

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-20 text-center text-sm text-[#59524C]">
        Preparing secure checkout...
      </div>
    );
  }

  if (loadError || !quote) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20">
        <div className="border border-[#EA7D19] bg-[#FAF6EE] p-8 text-center">
          <Lock className="mx-auto h-8 w-8 text-[#B4520B]" />
          <h1 className="mt-3 font-editorial text-3xl font-semibold text-[#161412]">
            Protected Booking Checkout
          </h1>
          <p className="mt-2 text-sm text-[#59524C]">{loadError}</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/plan-my-safari"
              className="bg-[#161412] px-5 py-2.5 text-xs font-semibold tracking-wider text-[#F3ECE0] uppercase"
            >
              Plan My Safari
            </Link>
            <Link
              href="/my-safari"
              className="border border-[#161412] px-5 py-2.5 text-xs font-semibold tracking-wider text-[#161412] uppercase"
            >
              Open Journey Passport
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const version = quote.versions[0];
  const within30Days = Boolean(quote.within30DaysOfTravel || version.depositPercent >= 100);
  const depositCents = within30Days
    ? version.totalCents
    : Math.round((version.totalCents * version.depositPercent) / 100);
  const effectiveChoice = within30Days && !bookingRef ? "FULL" : paymentChoice;
  const dueTodayCents =
    effectiveChoice === "DEPOSIT" && !bookingRef ? depositCents : version.totalCents;
  const remainingAfterPaymentCents = Math.max(0, version.totalCents - dueTodayCents);

  async function submitCheckout() {
    if (!turnstileToken) {
      setSubmitError("Please complete the security verification check before paying.");
      return;
    }
    setSubmitting(true);
    setSubmitError(null);
    try {
      const res = await fetch("/api/checkout/initiate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          idempotencyKey,
          provider,
          paymentChoice: bookingRef ? "BALANCE" : paymentChoice,
          acceptedTerms: true,
          quoteReference: quoteRef || undefined,
          quoteToken: quoteToken || undefined,
          bookingReference: bookingRef || undefined,
          passportToken: passportToken || undefined,
          traveller: {
            fullName,
            email,
            phone,
            country: country || undefined,
            dietaryOrNotes: dietaryOrNotes || undefined,
          },
          turnstileToken,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSubmitError(data.error || "Unable to initiate payment.");
        setTurnstileResetKey((k) => k + 1);
        return;
      }

      if (data.mode === "HOSTED_REDIRECT" && data.redirectUrl) {
        window.location.href = data.redirectUrl;
        return;
      }

      router.push(data.confirmationUrl);
    } catch {
      setSubmitError("Network error while initiating checkout. Your entered details are preserved.");
      setTurnstileResetKey((k) => k + 1);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="bg-[#F3ECE0] py-12">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* 3-Step Indicator */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-[#E5DAC9] pb-4">
          <div>
            <p className="text-xs font-semibold tracking-[0.22em] text-[#B4520B] uppercase">
              Guest Checkout · No Account Required
            </p>
            <h1 className="font-editorial text-3xl font-semibold text-[#161412]">
              Complete Your Booking
            </h1>
          </div>
          <div className="flex items-center gap-3 text-xs font-semibold uppercase">
            <span className={step >= 1 ? "text-[#161412]" : "text-[#59524C]"}>
              1. Traveller Details
            </span>
            <span>→</span>
            <span className={step >= 2 ? "text-[#161412]" : "text-[#59524C]"}>
              2. Booking Review
            </span>
            <span>→</span>
            <span className={step >= 3 ? "text-[#161412]" : "text-[#59524C]"}>
              3. Secure Payment
            </span>
          </div>
        </div>

        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            {step === 1 && (
              <div className="space-y-4 border border-[#E5DAC9] bg-[#FAF6EE] p-6 sm:p-8">
                <h2 className="font-editorial text-2xl font-semibold text-[#161412]">
                  Step 1 — Lead Traveller Details
                </h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-[#161412] uppercase">
                      Full Name *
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
                      Email Address (for receipts) *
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

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-[#161412] uppercase">
                      Phone / WhatsApp *
                    </label>
                    <input
                      required
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="mt-1.5 w-full border border-[#EA7D19] bg-white px-3 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#161412] uppercase">
                      Country of Residence
                    </label>
                    <input
                      type="text"
                      value={country}
                      onChange={(e) => setCountry(e.target.value)}
                      className="mt-1.5 w-full border border-[#EA7D19] bg-white px-3 py-2.5 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#161412] uppercase">
                    Hotel Pickup / Dietary Notes
                  </label>
                  <textarea
                    rows={2}
                    value={dietaryOrNotes}
                    onChange={(e) => setDietaryOrNotes(e.target.value)}
                    className="mt-1.5 w-full border border-[#EA7D19] bg-white px-3 py-2 text-sm"
                  />
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    type="button"
                    disabled={!fullName.trim() || !email.trim() || !phone.trim()}
                    onClick={() => setStep(2)}
                    className="bg-[#161412] px-6 py-3 text-xs font-semibold tracking-wider text-[#F3ECE0] uppercase disabled:opacity-50"
                  >
                    Continue to Booking Review →
                  </button>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-5 border border-[#E5DAC9] bg-[#FAF6EE] p-6 sm:p-8">
                <h2 className="font-editorial text-2xl font-semibold text-[#161412]">
                  Step 2 — Review Conditions &amp; Payment Schedule
                </h2>
                <div className="border border-[#E5DAC9] bg-white p-4 text-xs leading-relaxed text-[#59524C]">
                  <p className="font-semibold text-[#161412]">
                    Cancellation &amp; Booking Terms
                  </p>
                  <p className="mt-1">{version.cancellationTerms}</p>
                </div>

                {!bookingRef && (
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-xs font-semibold tracking-wider text-[#161412] uppercase">
                        How much would you like to pay?
                      </p>
                      {within30Days && (
                        <span className="bg-amber-100 px-2.5 py-0.5 text-[10px] font-semibold text-amber-950 uppercase">
                          Booking within 30 days of travel — full payment required
                        </span>
                      )}
                    </div>
                    <label
                      className={`flex items-center justify-between border p-4 ${
                        within30Days
                          ? "cursor-not-allowed border-[#E5DAC9] bg-[#F3ECE0] opacity-60"
                          : "cursor-pointer border-[#EA7D19] bg-white"
                      }`}
                    >
                      <span className="flex items-center gap-3 text-sm">
                        <input
                          type="radio"
                          name="payChoice"
                          disabled={within30Days}
                          checked={effectiveChoice === "DEPOSIT"}
                          onChange={() => setPaymentChoice("DEPOSIT")}
                          className="accent-[#161412]"
                        />
                        <span>
                          <strong>Pay {version.depositPercent}% deposit</strong>
                          <span className="block text-xs text-[#59524C]">
                            {within30Days
                              ? "Unavailable within 30 days of travel"
                              : `Secure your safari with an initial payment; ${formatUsd(
                                  Math.max(0, version.totalCents - depositCents)
                                )} remaining`}
                          </span>
                        </span>
                      </span>
                      <span className="font-semibold text-[#161412]">
                        {formatUsd(depositCents)}
                      </span>
                    </label>
                    <label className="flex cursor-pointer items-center justify-between border border-[#EA7D19] bg-white p-4">
                      <span className="flex items-center gap-3 text-sm">
                        <input
                          type="radio"
                          name="payChoice"
                          checked={effectiveChoice === "FULL"}
                          onChange={() => setPaymentChoice("FULL")}
                          className="accent-[#161412]"
                        />
                        <span>
                          <strong>Pay in full</strong>
                          <span className="block text-xs text-[#59524C]">
                            Settle the entire booking amount today
                          </span>
                        </span>
                      </span>
                      <span className="font-semibold text-[#161412]">
                        {formatUsd(version.totalCents)}
                      </span>
                    </label>
                  </div>
                )}

                <label className="flex items-start gap-2.5 text-xs text-[#231F1C]">
                  <input
                    type="checkbox"
                    checked={acceptedTerms}
                    onChange={(e) => setAcceptedTerms(e.target.checked)}
                    className="mt-0.5 h-4 w-4 accent-[#161412]"
                  />
                  <span>
                    I confirm the traveller details above and accept the{" "}
                    <Link href="/booking-terms" className="underline">
                      Booking Terms
                    </Link>{" "}
                    and{" "}
                    <Link href="/cancellation-policy" className="underline">
                      Cancellation Policy
                    </Link>
                    .
                  </span>
                </label>

                <div className="flex justify-between pt-2">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="border border-[#161412] px-5 py-2.5 text-xs font-semibold uppercase"
                  >
                    ← Back
                  </button>
                  <button
                    type="button"
                    disabled={!acceptedTerms}
                    onClick={() => setStep(3)}
                    className="bg-[#161412] px-6 py-3 text-xs font-semibold tracking-wider text-[#F3ECE0] uppercase disabled:opacity-50"
                  >
                    Continue to Payment →
                  </button>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-5 border border-[#E5DAC9] bg-[#FAF6EE] p-6 sm:p-8">
                <div className="flex items-center justify-between">
                  <h2 className="font-editorial text-2xl font-semibold text-[#161412]">
                    Step 3 — Select Payment Channel
                  </h2>
                  <ShieldCheck className="h-5 w-5 text-[#161412]" />
                </div>

                <p className="text-xs text-[#59524C]">
                  We never collect or store raw card numbers or CVC codes on our servers.
                  Online gateways redirect to their hosted checkout; USD Bank Transfer
                  generates an immediate payment reference.
                </p>

                <div className="space-y-3">
                  {methods.map((m) => (
                    <label
                      key={m.provider}
                      className={`flex cursor-pointer items-start justify-between gap-4 border p-4 ${
                        provider === m.provider
                          ? "border-[#161412] bg-white ring-1 ring-[#161412]"
                          : "border-[#E5DAC9] bg-white"
                      } ${!m.configured ? "opacity-75" : ""}`}
                    >
                      <span className="flex items-start gap-3">
                        <input
                          type="radio"
                          name="provider"
                          checked={provider === m.provider}
                          onChange={() => setProvider(m.provider)}
                          className="mt-1 accent-[#161412]"
                        />
                        <span>
                          <span className="block text-sm font-semibold text-[#161412]">
                            {m.displayName}
                          </span>
                          <span className="mt-0.5 block text-xs text-[#59524C]">
                            {m.description}
                          </span>
                        </span>
                      </span>
                      <span
                        className={`shrink-0 px-2 py-0.5 text-[10px] font-semibold uppercase ${
                          m.configured
                            ? "bg-[#161412] text-[#F3ECE0]"
                            : "bg-amber-100 text-amber-900"
                        }`}
                      >
                        {m.configured ? "Available" : "Pending Keys"}
                      </span>
                    </label>
                  ))}
                </div>

                <TurnstileWidget
                  action="checkout_initiate"
                  onToken={setTurnstileToken}
                  resetKey={turnstileResetKey}
                />

                {submitError && (
                  <div className="border border-red-300 bg-red-50 p-3 text-xs text-red-900">
                    {submitError}
                  </div>
                )}

                <div className="flex justify-between pt-2">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="border border-[#161412] px-5 py-2.5 text-xs font-semibold uppercase"
                  >
                    ← Back
                  </button>
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={submitCheckout}
                    className="inline-flex items-center gap-2 bg-[#161412] px-7 py-3.5 text-xs font-semibold tracking-wider text-[#F3ECE0] uppercase disabled:opacity-50"
                  >
                    {submitting ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <CheckCircle2 className="h-4 w-4 text-[#EA7D19]" />
                    )}
                    <span>
                      Continue to Secure Payment — {formatUsd(dueTodayCents)}
                    </span>
                  </button>
                </div>
                <p className="text-center text-[11px] text-[#59524C]">
                  Card details are entered directly on the payment provider&apos;s
                  secure website.
                </p>
              </div>
            )}
          </div>

          {/* Persistent Summary */}
          <aside className="lg:col-span-5">
            <div className="border border-[#EA7D19] bg-[#FAF6EE] p-6 lg:sticky lg:top-24">
              <p className="text-xs font-semibold tracking-[0.2em] text-[#B4520B] uppercase">
                Booking Summary · {quote.referenceCode}
              </p>
              <h3 className="mt-1 font-editorial text-2xl font-semibold text-[#161412]">
                {quote.title}
              </h3>
              <p className="mt-1 text-xs text-[#59524C]">
                {quote.travelDateLabel} · {quote.adultsCount} adult(s)
                {quote.childrenCount > 0 ? `, ${quote.childrenCount} child(ren)` : ""}
              </p>

              <ul className="mt-4 space-y-2 border-y border-[#E5DAC9] py-4 text-xs">
                {version.items.map((it) => (
                  <li key={it.id} className="flex justify-between gap-2">
                    <span>{it.title}</span>
                    <span className="font-semibold text-[#161412]">
                      {formatUsd(it.totalCents)}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="mt-4 space-y-1.5 text-sm">
                <div className="flex justify-between">
                  <span className="text-[#59524C]">Total booking value</span>
                  <span className="font-semibold text-[#161412]">
                    {formatUsd(version.totalCents)}
                  </span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-[#59524C]">Remaining balance after payment</span>
                  <span className="font-medium text-[#231F1C]">
                    {formatUsd(remainingAfterPaymentCents)}
                  </span>
                </div>
                <div className="flex justify-between border-t border-[#E5DAC9] pt-2 text-base font-semibold text-[#161412]">
                  <span>Amount payable today</span>
                  <span className="font-editorial text-2xl">
                    {formatUsd(dueTodayCents)}
                  </span>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
