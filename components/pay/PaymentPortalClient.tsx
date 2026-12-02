"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Compass,
  CreditCard,
  KeyRound,
  Lock,
  MessageCircle,
  ShieldCheck,
} from "lucide-react";
import { BRAND, buildWhatsAppUrl } from "@/lib/brand";

export type PaymentChannelInfo = {
  provider: string;
  displayName: string;
  description: string;
  configured: boolean;
};

export function PaymentPortalClient({
  methods,
}: {
  methods: PaymentChannelInfo[];
}) {
  const router = useRouter();

  // Card 1: Payment Request / Invoice lookup
  const [lookupTab, setLookupTab] = useState<"REFERENCE" | "TOKEN">("REFERENCE");
  const [referenceCode, setReferenceCode] = useState("");
  const [email, setEmail] = useState("");
  const [tokenOrUrl, setTokenOrUrl] = useState("");
  const [lookupBusy, setLookupBusy] = useState(false);
  const [lookupError, setLookupError] = useState<string | null>(null);

  // Card 2: Quotation or Booking Balance checkout
  const [checkoutTab, setCheckoutTab] = useState<"QUOTE" | "BALANCE">("QUOTE");
  const [quoteRef, setQuoteRef] = useState("");
  const [quoteToken, setQuoteToken] = useState("");
  const [bookingRef, setBookingRef] = useState("");
  const [passportToken, setPassportToken] = useState("");
  const [checkoutError, setCheckoutError] = useState<string | null>(null);

  const waUrl = buildWhatsAppUrl(
    "Hello Roaming Africa Safaris, I would like a secure payment link or assistance completing my safari payment."
  );

  async function handlePaymentRequestLookup(e: React.FormEvent) {
    e.preventDefault();
    setLookupBusy(true);
    setLookupError(null);

    try {
      const payload =
        lookupTab === "REFERENCE"
          ? {
              mode: "REFERENCE",
              referenceCode: referenceCode.trim(),
              email: email.trim(),
            }
          : {
              mode: "TOKEN",
              tokenOrUrl: tokenOrUrl.trim(),
            };

      const res = await fetch("/api/pay/lookup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        redirectUrl?: string;
        error?: string;
      };

      if (!res.ok || !data.redirectUrl) {
        setLookupError(
          data.error || "Unable to locate an active payment request."
        );
        return;
      }

      router.push(data.redirectUrl);
    } catch {
      setLookupError("Network error while looking up payment request.");
    } finally {
      setLookupBusy(false);
    }
  }

  function handleCheckoutRedirect(e: React.FormEvent) {
    e.preventDefault();
    setCheckoutError(null);

    if (checkoutTab === "QUOTE") {
      if (!quoteRef.trim() || !quoteToken.trim()) {
        setCheckoutError("Enter both your quotation reference and security token.");
        return;
      }
      router.push(
        `/checkout?quote=${encodeURIComponent(
          quoteRef.trim().toUpperCase()
        )}&token=${encodeURIComponent(quoteToken.trim())}`
      );
      return;
    }

    if (!bookingRef.trim() || !passportToken.trim()) {
      setCheckoutError("Enter both your booking reference and passport token.");
      return;
    }
    router.push(
      `/checkout?bookingRef=${encodeURIComponent(
        bookingRef.trim().toUpperCase()
      )}&passportToken=${encodeURIComponent(passportToken.trim())}`
    );
  }

  return (
    <div className="bg-[#F3ECE0] text-[#231F1C]">
      {/* Hero Banner */}
      <section className="border-b border-[#EA7D19]/30 bg-[#161412] py-14 text-[#FAF6EE]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="inline-flex items-center gap-2 border border-[#EA7D19]/40 bg-[#231F1C] px-3 py-1 text-[11px] font-semibold tracking-[0.2em] text-[#EA7D19] uppercase">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Verified Server-Side Settlement · {BRAND.location}</span>
          </div>
          <h1 className="mt-4 font-editorial text-4xl font-semibold tracking-tight sm:text-5xl">
            Secure Safari Payment Portal
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#FAF6EE]/80 sm:text-base">
            Access your personalised payment request, settle an approved Safari
            Storybook deposit, or complete a remaining booking balance via our
            supported Zimbabwe &amp; international payment channels.
          </p>
        </div>
      </section>

      {/* Main Two-Card Lookup Grid */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-2">
          {/* Card 1: Payment Request / Invoice */}
          <div className="border border-[#E5DAC9] bg-[#FAF6EE] p-6 sm:p-8">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-semibold tracking-[0.2em] text-[#B4520B] uppercase">
                  Payment Request / Invoice
                </p>
                <h2 className="mt-1 font-editorial text-2xl font-semibold text-[#161412]">
                  Pay a Payment Request
                </h2>
              </div>
              <CreditCard className="h-6 w-6 shrink-0 text-[#D96B16]" />
            </div>
            <p className="mt-2 text-sm text-[#59524C]">
              Received a payment request reference from our Victoria Falls desk?
              Verify with your email or paste your secure link below.
            </p>

            <div className="mt-5 flex border border-[#E5DAC9] bg-white p-1 text-xs font-semibold">
              <button
                type="button"
                onClick={() => {
                  setLookupTab("REFERENCE");
                  setLookupError(null);
                }}
                className={`flex-1 px-3 py-2 uppercase transition-colors ${
                  lookupTab === "REFERENCE"
                    ? "bg-[#161412] text-[#FAF6EE]"
                    : "text-[#59524C] hover:text-[#161412]"
                }`}
              >
                Reference &amp; Email
              </button>
              <button
                type="button"
                onClick={() => {
                  setLookupTab("TOKEN");
                  setLookupError(null);
                }}
                className={`flex-1 px-3 py-2 uppercase transition-colors ${
                  lookupTab === "TOKEN"
                    ? "bg-[#161412] text-[#FAF6EE]"
                    : "text-[#59524C] hover:text-[#161412]"
                }`}
              >
                Direct Link / Token
              </button>
            </div>

            <form
              onSubmit={(e) => void handlePaymentRequestLookup(e)}
              className="mt-5 space-y-4"
            >
              {lookupTab === "REFERENCE" ? (
                <>
                  <div>
                    <label
                      htmlFor="pay-ref-code"
                      className="block text-xs font-semibold tracking-wider text-[#161412] uppercase"
                    >
                      Payment Reference
                    </label>
                    <input
                      id="pay-ref-code"
                      type="text"
                      required
                      value={referenceCode}
                      onChange={(e) => setReferenceCode(e.target.value)}
                      placeholder="e.g. RAS-PR-ABC12"
                      className="mt-1.5 w-full border border-[#E5DAC9] bg-white px-3.5 py-2.5 text-sm text-[#161412] focus:border-[#D96B16] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="pay-ref-email"
                      className="block text-xs font-semibold tracking-wider text-[#161412] uppercase"
                    >
                      Client Email Address
                    </label>
                    <input
                      id="pay-ref-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="mt-1.5 w-full border border-[#E5DAC9] bg-white px-3.5 py-2.5 text-sm text-[#161412] focus:border-[#D96B16] focus:outline-none"
                    />
                  </div>
                </>
              ) : (
                <div>
                  <label
                    htmlFor="pay-token-url"
                    className="block text-xs font-semibold tracking-wider text-[#161412] uppercase"
                  >
                    Payment Link or Token
                  </label>
                  <input
                    id="pay-token-url"
                    type="text"
                    required
                    value={tokenOrUrl}
                    onChange={(e) => setTokenOrUrl(e.target.value)}
                    placeholder="Paste https://.../pay/... or token"
                    className="mt-1.5 w-full border border-[#E5DAC9] bg-white px-3.5 py-2.5 text-sm text-[#161412] focus:border-[#D96B16] focus:outline-none"
                  />
                </div>
              )}

              {lookupError && (
                <p className="border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800">
                  {lookupError}
                </p>
              )}

              <button
                type="submit"
                disabled={lookupBusy}
                className="inline-flex w-full items-center justify-center gap-2 bg-[#D96B16] px-5 py-3 text-xs font-semibold tracking-wider text-white uppercase transition-colors hover:bg-[#B4520B] disabled:opacity-60"
              >
                <Lock className="h-3.5 w-3.5" />
                <span>
                  {lookupBusy ? "Verifying Request..." : "Open Secure Payment"}
                </span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </form>
          </div>

          {/* Card 2: Booking Balance or Approved Quote */}
          <div className="border border-[#E5DAC9] bg-[#FAF6EE] p-6 sm:p-8">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-semibold tracking-[0.2em] text-[#B4520B] uppercase">
                  Quotations &amp; Bookings
                </p>
                <h2 className="mt-1 font-editorial text-2xl font-semibold text-[#161412]">
                  Pay a Quote or Booking Balance
                </h2>
              </div>
              <KeyRound className="h-6 w-6 shrink-0 text-[#D96B16]" />
            </div>
            <p className="mt-2 text-sm text-[#59524C]">
              Proceed directly to guest checkout with your approved Safari
              Storybook quotation or Journey Passport booking balance details.
            </p>

            <div className="mt-5 flex border border-[#E5DAC9] bg-white p-1 text-xs font-semibold">
              <button
                type="button"
                onClick={() => {
                  setCheckoutTab("QUOTE");
                  setCheckoutError(null);
                }}
                className={`flex-1 px-3 py-2 uppercase transition-colors ${
                  checkoutTab === "QUOTE"
                    ? "bg-[#161412] text-[#FAF6EE]"
                    : "text-[#59524C] hover:text-[#161412]"
                }`}
              >
                Approved Quotation
              </button>
              <button
                type="button"
                onClick={() => {
                  setCheckoutTab("BALANCE");
                  setCheckoutError(null);
                }}
                className={`flex-1 px-3 py-2 uppercase transition-colors ${
                  checkoutTab === "BALANCE"
                    ? "bg-[#161412] text-[#FAF6EE]"
                    : "text-[#59524C] hover:text-[#161412]"
                }`}
              >
                Booking Balance
              </button>
            </div>

            <form onSubmit={handleCheckoutRedirect} className="mt-5 space-y-4">
              {checkoutTab === "QUOTE" ? (
                <>
                  <div>
                    <label
                      htmlFor="quote-ref"
                      className="block text-xs font-semibold tracking-wider text-[#161412] uppercase"
                    >
                      Quotation Reference
                    </label>
                    <input
                      id="quote-ref"
                      type="text"
                      required
                      value={quoteRef}
                      onChange={(e) => setQuoteRef(e.target.value)}
                      placeholder="e.g. RAS-Q-..."
                      className="mt-1.5 w-full border border-[#E5DAC9] bg-white px-3.5 py-2.5 text-sm text-[#161412] focus:border-[#D96B16] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="quote-token"
                      className="block text-xs font-semibold tracking-wider text-[#161412] uppercase"
                    >
                      Quotation Security Token
                    </label>
                    <input
                      id="quote-token"
                      type="text"
                      required
                      value={quoteToken}
                      onChange={(e) => setQuoteToken(e.target.value)}
                      placeholder="Token from your Safari Storybook link"
                      className="mt-1.5 w-full border border-[#E5DAC9] bg-white px-3.5 py-2.5 text-sm text-[#161412] focus:border-[#D96B16] focus:outline-none"
                    />
                  </div>
                </>
              ) : (
                <>
                  <div>
                    <label
                      htmlFor="booking-ref"
                      className="block text-xs font-semibold tracking-wider text-[#161412] uppercase"
                    >
                      Booking Reference
                    </label>
                    <input
                      id="booking-ref"
                      type="text"
                      required
                      value={bookingRef}
                      onChange={(e) => setBookingRef(e.target.value)}
                      placeholder="e.g. RAS-B-..."
                      className="mt-1.5 w-full border border-[#E5DAC9] bg-white px-3.5 py-2.5 text-sm text-[#161412] focus:border-[#D96B16] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="passport-token"
                      className="block text-xs font-semibold tracking-wider text-[#161412] uppercase"
                    >
                      Journey Passport Token
                    </label>
                    <input
                      id="passport-token"
                      type="text"
                      required
                      value={passportToken}
                      onChange={(e) => setPassportToken(e.target.value)}
                      placeholder="Token from your booking confirmation"
                      className="mt-1.5 w-full border border-[#E5DAC9] bg-white px-3.5 py-2.5 text-sm text-[#161412] focus:border-[#D96B16] focus:outline-none"
                    />
                  </div>
                </>
              )}

              {checkoutError && (
                <p className="border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800">
                  {checkoutError}
                </p>
              )}

              <button
                type="submit"
                className="inline-flex w-full items-center justify-center gap-2 bg-[#161412] px-5 py-3 text-xs font-semibold tracking-wider text-[#FAF6EE] uppercase transition-colors hover:bg-[#D96B16]"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>

              <div className="pt-1 text-center">
                <Link
                  href="/my-safari"
                  className="text-xs font-semibold text-[#B4520B] underline underline-offset-4 hover:text-[#161412]"
                >
                  Open My Safari — Journey Passport →
                </Link>
              </div>
            </form>
          </div>
        </div>

        {/* Accepted Payment Channels */}
        <div className="mt-12 border border-[#E5DAC9] bg-[#FAF6EE] p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-[11px] font-semibold tracking-[0.2em] text-[#B4520B] uppercase">
                Payment Architecture
              </p>
              <h2 className="mt-1 font-editorial text-2xl font-semibold text-[#161412]">
                Accepted Payment Channels
              </h2>
            </div>
            <Building2 className="h-5 w-5 text-[#D96B16]" />
          </div>
          <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {methods.map((method) => (
              <div
                key={method.provider}
                className="flex flex-col justify-between border border-[#E5DAC9] bg-white p-4"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-semibold text-[#161412]">
                      {method.displayName}
                    </h3>
                    <span
                      className={`shrink-0 px-2 py-0.5 text-[10px] font-semibold uppercase ${
                        method.configured
                          ? "bg-emerald-900/10 text-emerald-900"
                          : "bg-[#F3ECE0] text-[#59524C]"
                      }`}
                    >
                      {method.configured ? "Active" : "Awaiting Activation"}
                    </span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-[#59524C]">
                    {method.description}
                  </p>
                </div>
                {method.configured && (
                  <div className="mt-3 inline-flex items-center gap-1.5 text-[11px] font-medium text-emerald-800">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>Available now</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Need a Payment Link? Help Strip */}
        <div className="mt-8 border border-[#EA7D19]/35 bg-[#161412] p-6 text-[#FAF6EE] sm:p-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-xl">
              <p className="text-[11px] font-semibold tracking-[0.2em] text-[#EA7D19] uppercase">
                Need a Payment Link?
              </p>
              <h2 className="mt-1 font-editorial text-2xl font-semibold">
                Ready to book or confirm your Victoria Falls itinerary?
              </h2>
              <p className="mt-2 text-sm text-[#FAF6EE]/80">
                Build your itinerary in the Safari Basket or request a bespoke
                payment link directly from our Victoria Falls specialist desk.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/plan-my-safari"
                className="inline-flex items-center gap-2 bg-[#D96B16] px-4 py-2.5 text-xs font-semibold tracking-wider text-white uppercase hover:bg-[#B4520B]"
              >
                <Compass className="h-3.5 w-3.5" />
                <span>Plan My Safari</span>
              </Link>
              <Link
                href="/my-safari-basket"
                className="border border-[#FAF6EE]/30 px-4 py-2.5 text-xs font-semibold tracking-wider text-[#FAF6EE] uppercase hover:border-[#EA7D19]"
              >
                Safari Basket
              </Link>
              <Link
                href="/contact"
                className="border border-[#FAF6EE]/30 px-4 py-2.5 text-xs font-semibold tracking-wider text-[#FAF6EE] uppercase hover:border-[#EA7D19]"
              >
                Contact Desk
              </Link>
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 border border-[#EA7D19] px-4 py-2.5 text-xs font-semibold tracking-wider text-[#EA7D19] uppercase hover:bg-[#EA7D19] hover:text-[#161412]"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                <span>WhatsApp Desk</span>
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

