"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  CreditCard,
  Loader2,
  Lock,
  MailCheck,
  MessageCircle,
  Search,
} from "lucide-react";
import { BRAND, buildWhatsAppUrl } from "@/lib/brand";
import { BrandMark } from "@/components/ui/BrandMark";
import { TurnstileWidget } from "@/components/security/TurnstileWidget";

export type PaymentChannelInfo = {
  provider: string;
  displayName: string;
  description: string;
  configured: boolean;
};

type PortalView = "choose" | "direct" | "find";
type PaymentPurpose = "DEPOSIT" | "BALANCE" | "FULL" | "OTHER";

const PURPOSE_OPTIONS: Array<{
  value: PaymentPurpose;
  label: string;
  hint: string;
}> = [
  {
    value: "DEPOSIT",
    label: "Booking deposit",
    hint: "Secure your dates or safari itinerary",
  },
  {
    value: "BALANCE",
    label: "Outstanding balance",
    hint: "Pay the remaining amount on your trip",
  },
  {
    value: "FULL",
    label: "Full payment",
    hint: "Pay the full agreed safari or activity total",
  },
  {
    value: "OTHER",
    label: "Other payment",
    hint: "Any other agreed amount with our team",
  },
];

export function PaymentPortalClient(
  // Props remain optional for backwards compatibility with callers.
  props: {
    initialView?: PortalView;
    methods?: PaymentChannelInfo[];
    paynowDirectUrl?: string;
    paynowMerchantEmail?: string;
  } = {}
) {
  const router = useRouter();

  const [view, setView] = useState<PortalView>(props.initialView ?? "choose");

  // Option 1: Make a payment without a reference
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [purpose, setPurpose] = useState<PaymentPurpose>("DEPOSIT");
  const [amountUsd, setAmountUsd] = useState("");
  const [customerReference, setCustomerReference] = useState("");
  const [notes, setNotes] = useState("");
  const [directTurnstileToken, setDirectTurnstileToken] = useState<string | null>(
    null
  );
  const [directResetKey, setDirectResetKey] = useState(0);
  const [directBusy, setDirectBusy] = useState(false);
  const [directError, setDirectError] = useState<string | null>(null);

  // Option 2: Find my booking or invoice
  const [lookupEmail, setLookupEmail] = useState("");
  const [findTurnstileToken, setFindTurnstileToken] = useState<string | null>(null);
  const [findResetKey, setFindResetKey] = useState(0);
  const [findBusy, setFindBusy] = useState(false);
  const [findError, setFindError] = useState<string | null>(null);
  const [findMessage, setFindMessage] = useState<string | null>(null);

  const waUrl = buildWhatsAppUrl(
    "Hello Roaming Africa Safaris, I need assistance making a payment for my safari."
  );

  async function handleDirectPaymentSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!directTurnstileToken) {
      setDirectError(
        "Please complete the security verification check before continuing."
      );
      return;
    }
    setDirectBusy(true);
    setDirectError(null);

    try {
      const res = await fetch("/api/pay/direct", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          email,
          phone,
          purpose,
          amountUsd,
          customerReference,
          notes,
          turnstileToken: directTurnstileToken,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setDirectError(
          data.error || "Please check your details and try again."
        );
        setDirectResetKey((k) => k + 1);
        return;
      }
      router.push(data.redirectUrl);
    } catch {
      setDirectError("Network error preparing your payment. Please try again.");
      setDirectResetKey((k) => k + 1);
    } finally {
      setDirectBusy(false);
    }
  }

  async function handleFindBookingSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!findTurnstileToken) {
      setFindError("Please complete the security verification check first.");
      return;
    }
    setFindBusy(true);
    setFindError(null);
    setFindMessage(null);

    try {
      const res = await fetch("/api/pay/find-booking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: lookupEmail,
          turnstileToken: findTurnstileToken,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFindError(
          data.error || "Unable to search right now. Please try again."
        );
        setFindResetKey((k) => k + 1);
        return;
      }
      setFindMessage(
        data.message ||
          "We have sent a secure verification link if matching records were found."
      );
    } catch {
      setFindError("Network error while sending verification link.");
      setFindResetKey((k) => k + 1);
    } finally {
      setFindBusy(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#F3ECE0] py-10 sm:py-16">
      <div className="mx-auto max-w-xl px-4 sm:px-6">
        {/* Centered Header */}
        <div className="text-center">
          <div className="inline-flex justify-center">
            <BrandMark variant="dark" showSubline={false} size="sm" />
          </div>
          <h1 className="mt-5 font-editorial text-4xl font-semibold tracking-tight text-[#161412] sm:text-5xl">
            {view === "find" ? "Find Your Booking" : "Make a Payment"}
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-[#59524C] sm:text-base">
            {view === "choose" &&
              "Pay for your African adventure quickly and securely."}
            {view === "direct" &&
              "Enter your details and the amount you would like to pay."}
            {view === "find" &&
              "Enter the email address you used when making your enquiry or booking."}
          </p>
        </div>

        {/* Main Centered Card */}
        <div className="mt-8 border border-[#E5DAC9] bg-[#FAF6EE] p-6 shadow-sm sm:p-8">
          {view === "choose" && (
            <div className="space-y-5">
              <p className="text-center text-sm font-semibold text-[#161412]">
                How would you like to proceed?
              </p>

              <div className="space-y-3.5">
                <button
                  type="button"
                  onClick={() => setView("direct")}
                  className="group flex w-full items-start gap-4 border border-[#E5DAC9] bg-white p-5 text-left transition-all hover:border-[#D96B16] hover:shadow-sm"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center bg-[#D96B16]/10 text-[#B4520B] transition-colors group-hover:bg-[#D96B16] group-hover:text-white">
                    <CreditCard className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="font-editorial text-xl font-semibold text-[#161412]">
                        Make a payment
                      </h2>
                      <ArrowRight className="h-4 w-4 shrink-0 text-[#B4520B] transition-transform group-hover:translate-x-0.5" />
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-[#59524C] sm:text-sm">
                      Pay a deposit, outstanding balance or an agreed amount
                      without a reference.
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setFindError(null);
                    setFindMessage(null);
                    setView("find");
                  }}
                  className="group flex w-full items-start gap-4 border border-[#E5DAC9] bg-white p-5 text-left transition-all hover:border-[#161412] hover:shadow-sm"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center bg-[#161412]/5 text-[#161412] transition-colors group-hover:bg-[#161412] group-hover:text-[#FAF6EE]">
                    <Search className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="font-editorial text-xl font-semibold text-[#161412]">
                        Find my booking or invoice
                      </h2>
                      <ArrowRight className="h-4 w-4 shrink-0 text-[#161412] transition-transform group-hover:translate-x-0.5" />
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-[#59524C] sm:text-sm">
                      Retrieve your existing booking, quotation or payment
                      request.
                    </p>
                  </div>
                </button>
              </div>
            </div>
          )}

          {view === "direct" && (
            <form onSubmit={handleDirectPaymentSubmit} className="space-y-4">
              <button
                type="button"
                onClick={() => {
                  setDirectError(null);
                  setView("choose");
                }}
                className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider text-[#B4520B] uppercase hover:text-[#161412]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Back</span>
              </button>

              <div>
                <label
                  htmlFor="pay-full-name"
                  className="block text-xs font-semibold text-[#161412]"
                >
                  Full name *
                </label>
                <input
                  id="pay-full-name"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Your full name"
                  className="mt-1.5 w-full border border-[#E5DAC9] bg-white px-3.5 py-2.5 text-sm text-[#161412] focus:border-[#D96B16] focus:outline-none"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="pay-email"
                    className="block text-xs font-semibold text-[#161412]"
                  >
                    Email address *
                  </label>
                  <input
                    id="pay-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="mt-1.5 w-full border border-[#E5DAC9] bg-white px-3.5 py-2.5 text-sm text-[#161412] focus:border-[#D96B16] focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="pay-phone"
                    className="block text-xs font-semibold text-[#161412]"
                  >
                    Phone / WhatsApp number *
                  </label>
                  <input
                    id="pay-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+263 77 ..."
                    className="mt-1.5 w-full border border-[#E5DAC9] bg-white px-3.5 py-2.5 text-sm text-[#161412] focus:border-[#D96B16] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold text-[#161412]">
                  What are you paying for? *
                </p>
                <div className="mt-2 grid gap-2 sm:grid-cols-2">
                  {PURPOSE_OPTIONS.map((opt) => {
                    const selected = purpose === opt.value;
                    return (
                      <label
                        key={opt.value}
                        className={`cursor-pointer border p-3 transition-colors ${
                          selected
                            ? "border-[#D96B16] bg-white ring-1 ring-[#D96B16]"
                            : "border-[#E5DAC9] bg-white/80 hover:border-[#D96B16]"
                        }`}
                      >
                        <div className="flex items-start gap-2.5">
                          <input
                            type="radio"
                            name="paymentPurpose"
                            value={opt.value}
                            checked={selected}
                            onChange={() => setPurpose(opt.value)}
                            className="mt-0.5 accent-[#D96B16]"
                          />
                          <div>
                            <p className="text-xs font-semibold text-[#161412]">
                              {opt.label}
                            </p>
                            <p className="mt-0.5 text-[11px] text-[#59524C]">
                              {opt.hint}
                            </p>
                          </div>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div>
                <label
                  htmlFor="pay-amount-usd"
                  className="block text-xs font-semibold text-[#161412]"
                >
                  Amount to pay (USD) *
                </label>
                <div className="relative mt-1.5">
                  <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-sm font-semibold text-[#59524C]">
                    $
                  </span>
                  <input
                    id="pay-amount-usd"
                    type="number"
                    required
                    min={1}
                    max={500000}
                    step="0.01"
                    value={amountUsd}
                    onChange={(e) => setAmountUsd(e.target.value)}
                    placeholder="150.00"
                    className="w-full border border-[#E5DAC9] bg-white py-2.5 pr-14 pl-8 text-sm font-medium text-[#161412] focus:border-[#D96B16] focus:outline-none"
                  />
                  <span className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-xs font-semibold text-[#59524C]">
                    USD
                  </span>
                </div>
              </div>

              <div>
                <label
                  htmlFor="pay-optional-ref"
                  className="block text-xs font-semibold text-[#161412]"
                >
                  Booking or payment reference (optional)
                </label>
                <input
                  id="pay-optional-ref"
                  type="text"
                  value={customerReference}
                  onChange={(e) => setCustomerReference(e.target.value)}
                  placeholder="Leave blank if you don't have one"
                  className="mt-1.5 w-full border border-[#E5DAC9] bg-white px-3.5 py-2.5 text-sm text-[#161412] focus:border-[#D96B16] focus:outline-none"
                />
                <p className="mt-1 text-[11px] text-[#59524C]">
                  We generate a secure payment reference automatically if you
                  leave this blank.
                </p>
              </div>

              <div>
                <label
                  htmlFor="pay-notes"
                  className="block text-xs font-semibold text-[#161412]"
                >
                  Additional information (optional)
                </label>
                <textarea
                  id="pay-notes"
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Victoria Falls helicopter & cruise deposit discussed on WhatsApp"
                  className="mt-1.5 w-full border border-[#E5DAC9] bg-white px-3.5 py-2.5 text-sm text-[#161412] focus:border-[#D96B16] focus:outline-none"
                />
              </div>

              <TurnstileWidget
                action="direct_payment"
                onToken={setDirectTurnstileToken}
                resetKey={directResetKey}
              />

              {directError && (
                <div className="border border-red-200 bg-red-50 p-3 text-xs text-red-800">
                  {directError}
                </div>
              )}

              <button
                type="submit"
                disabled={directBusy}
                className="inline-flex w-full items-center justify-center gap-2 bg-[#D96B16] px-5 py-3.5 text-xs font-semibold tracking-wider text-white uppercase transition-colors hover:bg-[#B4520B] disabled:opacity-60"
              >
                {directBusy ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Lock className="h-4 w-4" />
                )}
                <span>
                  {directBusy
                    ? "Preparing Secure Payment..."
                    : "Continue to Secure Payment"}
                </span>
              </button>
            </form>
          )}

          {view === "find" && (
            <div className="space-y-4">
              <button
                type="button"
                onClick={() => {
                  setFindError(null);
                  setFindMessage(null);
                  setView("choose");
                }}
                className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider text-[#B4520B] uppercase hover:text-[#161412]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Back</span>
              </button>

              {findMessage ? (
                <div className="space-y-4 border border-emerald-200 bg-white p-5">
                  <div className="flex items-start gap-3">
                    <MailCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
                    <div>
                      <h2 className="font-editorial text-xl font-semibold text-[#161412]">
                        Check your email inbox
                      </h2>
                      <p className="mt-1 text-xs leading-relaxed text-[#59524C] sm:text-sm">
                        {findMessage}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-3 border-t border-[#E5DAC9] pt-3">
                    <button
                      type="button"
                      onClick={() => setFindMessage(null)}
                      className="border border-[#161412] px-4 py-2 text-xs font-semibold tracking-wider text-[#161412] uppercase hover:bg-[#161412] hover:text-[#FAF6EE]"
                    >
                      Try Another Email
                    </button>
                    <button
                      type="button"
                      onClick={() => setView("direct")}
                      className="bg-[#D96B16] px-4 py-2 text-xs font-semibold tracking-wider text-white uppercase hover:bg-[#B4520B]"
                    >
                      Make a Direct Payment
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleFindBookingSubmit} className="space-y-4">
                  <div>
                    <label
                      htmlFor="find-booking-email"
                      className="block text-xs font-semibold text-[#161412]"
                    >
                      Email address *
                    </label>
                    <input
                      id="find-booking-email"
                      type="email"
                      required
                      value={lookupEmail}
                      onChange={(e) => setLookupEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="mt-1.5 w-full border border-[#E5DAC9] bg-white px-3.5 py-2.5 text-sm text-[#161412] focus:border-[#D96B16] focus:outline-none"
                    />
                  </div>

                  <TurnstileWidget
                    action="find_booking"
                    onToken={setFindTurnstileToken}
                    resetKey={findResetKey}
                  />

                  {findError && (
                    <div className="border border-red-200 bg-red-50 p-3 text-xs text-red-800">
                      {findError}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={findBusy}
                    className="inline-flex w-full items-center justify-center gap-2 bg-[#161412] px-5 py-3.5 text-xs font-semibold tracking-wider text-[#FAF6EE] uppercase transition-colors hover:bg-[#D96B16] disabled:opacity-60"
                  >
                    {findBusy ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <CheckCircle2 className="h-4 w-4" />
                    )}
                    <span>
                      {findBusy ? "Sending Verification Link..." : "Find My Booking"}
                    </span>
                  </button>

                  <p className="text-center text-xs text-[#59524C]">
                    We will send you a secure verification link to access your
                    bookings.
                  </p>
                </form>
              )}
            </div>
          )}
        </div>

        {/* Footer Trust & Reservations Support */}
        <div className="mt-6 space-y-3 text-center">
          <p className="inline-flex items-center justify-center gap-1.5 text-xs font-medium text-[#59524C]">
            <Lock className="h-3.5 w-3.5 text-[#D96B16]" />
            <span>Safe and secure online payments</span>
          </p>
          <p className="text-xs text-[#59524C]">
            Need assistance?{" "}
            <Link
              href="/contact"
              className="font-semibold text-[#161412] underline decoration-[#B4520B] underline-offset-2 hover:text-[#B4520B]"
            >
              Contact our reservations team
            </Link>{" "}
            or{" "}
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-semibold text-[#B4520B] underline underline-offset-2 hover:text-[#161412]"
            >
              <MessageCircle className="h-3 w-3" />
              <span>chat on WhatsApp ({BRAND.phones[0]})</span>
            </a>
            .
          </p>
        </div>
      </div>
    </div>
  );
}
