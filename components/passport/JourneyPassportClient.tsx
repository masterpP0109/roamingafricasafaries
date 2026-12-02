"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  Compass,
  FileText,
  Lock,
  Printer,
  ShieldCheck,
} from "lucide-react";
import { formatUsd } from "@/lib/money";
import { BrandMark } from "@/components/ui/BrandMark";

type PassportPayload = {
  booking: {
    referenceCode: string;
    title: string;
    bookingStatus: string;
    paymentStatus: string;
    travelDateLabel: string;
    adultsCount: number;
    childrenCount: number;
    totalCents: number;
    paidCents: number;
    refundedCents: number;
    pickupDetails: string | null;
    supplierRef: string | null;
    cancellationTerms: string;
    itinerarySnapshot: Array<{
      day: number;
      title: string;
      pickup?: string;
      notes?: string;
    }>;
    customer: { fullName: string; email: string; phone: string | null };
    assignedUser: { name: string; title: string | null; email: string } | null;
    items: Array<{ id: string; title: string; totalCents: number; supplierStatus: string }>;
    payments: Array<{
      id: string;
      receiptNumber: string;
      provider: string;
      amountCents: number;
      paymentType: string;
      paidAt: string;
    }>;
  };
  supportContacts: {
    email: string;
    phones: string[];
    hours: string;
  };
};

export function JourneyPassportClient() {
  const searchParams = useSearchParams();
  const [reference, setReference] = useState(searchParams.get("ref") || "");
  const [token, setToken] = useState(searchParams.get("token") || "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<PassportPayload | null>(null);

  async function lookup(refVal: string, tokenVal: string) {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/passport", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reference: refVal, token: tokenVal }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Unable to unlock Journey Passport.");
        setData(null);
        return;
      }
      setData(json as PassportPayload);
    } catch {
      setError("Network error retrieving Journey Passport.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const r = searchParams.get("ref");
    const t = searchParams.get("token");
    if (!r || !t) return;
    let active = true;
    fetch("/api/passport", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reference: r, token: t }),
    })
      .then(async (res) => ({ ok: res.ok, json: await res.json() }))
      .then(({ ok, json }) => {
        if (!active) return;
        if (!ok) {
          setError(json.error || "Unable to unlock Journey Passport.");
          setData(null);
        } else {
          setError(null);
          setData(json as PassportPayload);
        }
      })
      .catch(() => {
        if (active) setError("Network error retrieving Journey Passport.");
      });
    return () => {
      active = false;
    };
  }, [searchParams]);

  if (!data) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16">
        <div className="border border-[#EA7D19] bg-[#FAF6EE] p-8">
          <div className="mb-5 border-b border-[#E5DAC9] pb-4">
            <BrandMark variant="dark" showSubline={false} size="sm" />
          </div>
          <p className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.22em] text-[#B4520B] uppercase">
            <Lock className="h-4 w-4" />
            <span>My Safari — Journey Passport</span>
          </p>
          <h1 className="mt-2 font-editorial text-4xl font-semibold text-[#161412]">
            Access Your Trip Companion
          </h1>
          <p className="mt-2 text-sm text-[#59524C]">
            For your privacy, a booking reference number alone never discloses personal
            traveller details. Enter both your Booking Reference and your private
            Passport Access Token.
          </p>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void lookup(reference, token);
            }}
            className="mt-6 space-y-4"
          >
            <div>
              <label className="block text-xs font-semibold text-[#161412] uppercase">
                Booking Reference
              </label>
              <input
                required
                type="text"
                placeholder="e.g. RAS-B-DEMO01"
                value={reference}
                onChange={(e) => setReference(e.target.value)}
                className="mt-1.5 w-full border border-[#EA7D19] bg-white px-3 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#161412] uppercase">
                Private Passport Access Token
              </label>
              <input
                required
                type="password"
                placeholder="Paste your secure access token"
                value={token}
                onChange={(e) => setToken(e.target.value)}
                className="mt-1.5 w-full border border-[#EA7D19] bg-white px-3 py-2.5 text-sm"
              />
            </div>
            {error && <p className="text-sm text-red-700">{error}</p>}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#161412] px-6 py-3 text-xs font-semibold tracking-wider text-[#F3ECE0] uppercase disabled:opacity-50"
            >
              {loading ? "Verifying..." : "Unlock Journey Passport"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const b = data.booking;
  const remaining = Math.max(0, b.totalCents - b.paidCents);
  const progressPct =
    b.totalCents > 0 ? Math.min(100, Math.round((b.paidCents / b.totalCents) * 100)) : 0;

  return (
    <div className="bg-[#F3ECE0] py-12">
      <div className="mx-auto max-w-5xl space-y-8 px-4 sm:px-6 lg:px-8">
        <div className="border border-[#EA7D19] bg-[#161412] p-8 text-[#F3ECE0]">
          <div className="mb-5 flex items-center justify-between border-b border-[#F3ECE0]/15 pb-4">
            <BrandMark variant="light" showSubline={false} size="sm" />
          </div>
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs font-semibold tracking-[0.24em] text-[#EA7D19] uppercase">
                Your Journey Passport · {b.referenceCode}
              </p>
              <h1 className="mt-2 font-editorial text-4xl font-semibold">{b.title}</h1>
              <p className="mt-1 text-sm text-[#F3ECE0]/85">
                {b.customer.fullName} · {b.travelDateLabel} · {b.adultsCount} adult(s)
              </p>
            </div>
            <div className="flex flex-col items-end gap-1.5 text-xs">
              <span className="border border-[#EA7D19] px-3 py-1 font-semibold text-[#EA7D19] uppercase">
                Booking: {b.bookingStatus}
              </span>
              <span className="border border-[#F3ECE0]/30 px-3 py-1 font-semibold uppercase">
                Payment: {b.paymentStatus}
              </span>
            </div>
          </div>
        </div>

        {/* Financial progress */}
        <div className="grid gap-6 border border-[#E5DAC9] bg-[#FAF6EE] p-6 md:grid-cols-4">
          <div>
            <p className="text-xs text-[#59524C] uppercase">Journey Total</p>
            <p className="font-editorial text-3xl font-semibold text-[#161412]">
              {formatUsd(b.totalCents)}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#59524C] uppercase">Verified Paid</p>
            <p className="font-editorial text-3xl font-semibold text-[#161412]">
              {formatUsd(b.paidCents)}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#59524C] uppercase">Outstanding Balance</p>
            <p className="font-editorial text-3xl font-semibold text-[#B4520B]">
              {formatUsd(remaining)}
            </p>
          </div>
          <div className="flex flex-col justify-between">
            <div className="flex justify-between text-xs font-semibold text-[#161412]">
              <span>Payment Progress</span>
              <span>{progressPct}%</span>
            </div>
            <div className="h-2 bg-[#E5DAC9]">
              <div className="h-2 bg-[#161412]" style={{ width: `${progressPct}%` }} />
            </div>
            {remaining > 0 && (
              <Link
                href={`/checkout?bookingRef=${encodeURIComponent(
                  b.referenceCode
                )}&passportToken=${encodeURIComponent(token)}`}
                className="mt-2 block bg-[#161412] px-3 py-2 text-center text-[11px] font-semibold tracking-wider text-[#F3ECE0] uppercase"
              >
                Pay Remaining Balance
              </Link>
            )}
          </div>
        </div>

        <div className="grid gap-8 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-8">
            {/* Voucher & Services */}
            <div className="border border-[#E5DAC9] bg-[#FAF6EE] p-6">
              <div className="flex items-center justify-between">
                <h2 className="inline-flex items-center gap-2 font-editorial text-2xl font-semibold text-[#161412]">
                  <FileText className="h-5 w-5 text-[#B4520B]" />
                  <span>Confirmed Services &amp; Vouchers</span>
                </h2>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="no-print inline-flex items-center gap-1.5 border border-[#EA7D19] bg-white px-3 py-1.5 text-xs font-semibold text-[#161412]"
                >
                  <Printer className="h-3.5 w-3.5" />
                  <span>Print Voucher / Receipts</span>
                </button>
              </div>
              {b.pickupDetails && (
                <p className="mt-3 border border-[#E5DAC9] bg-white p-3 text-xs text-[#231F1C]">
                  <strong>Pickup &amp; Transfer Details:</strong> {b.pickupDetails}
                </p>
              )}
              <ul className="mt-4 space-y-2 text-sm">
                {b.items.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-center justify-between border-b border-[#E5DAC9] pb-2"
                  >
                    <span>
                      {item.title}{" "}
                      <span className="text-xs text-[#59524C]">
                        ({item.supplierStatus})
                      </span>
                    </span>
                    <span className="font-semibold text-[#161412]">
                      {formatUsd(item.totalCents)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Itinerary Snapshot */}
            {Array.isArray(b.itinerarySnapshot) && b.itinerarySnapshot.length > 0 && (
              <div className="border border-[#E5DAC9] bg-[#FAF6EE] p-6">
                <h2 className="inline-flex items-center gap-2 font-editorial text-2xl font-semibold text-[#161412]">
                  <Compass className="h-5 w-5 text-[#B4520B]" />
                  <span>Itinerary Schedule</span>
                </h2>
                <div className="mt-4 space-y-3">
                  {b.itinerarySnapshot.map((d) => (
                    <div key={d.day} className="border border-[#E5DAC9] bg-white p-4 text-sm">
                      <p className="text-xs font-semibold text-[#B4520B] uppercase">
                        Day {d.day} {d.pickup ? `· Pickup ${d.pickup}` : ""}
                      </p>
                      <p className="font-semibold text-[#161412]">{d.title}</p>
                      {d.notes && <p className="mt-1 text-xs text-[#59524C]">{d.notes}</p>}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Payment History & Receipts */}
            <div className="border border-[#E5DAC9] bg-[#FAF6EE] p-6">
              <h2 className="inline-flex items-center gap-2 font-editorial text-2xl font-semibold text-[#161412]">
                <CheckCircle2 className="h-5 w-5 text-[#161412]" />
                <span>Invoice Summary &amp; Verified Payment Receipts</span>
              </h2>
              <div className="mt-4 border border-[#E5DAC9] bg-white p-4 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5DAC9] pb-2">
                  <span className="font-semibold text-[#161412]">
                    Invoice Reference: INV-{b.referenceCode}
                  </span>
                  <span className="text-[#59524C]">Currency: USD</span>
                </div>
                <div className="mt-2 space-y-1 text-[#59524C]">
                  <div className="flex justify-between">
                    <span>Total Booking Value</span>
                    <span className="font-semibold text-[#161412]">
                      {formatUsd(b.totalCents)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Verified Payments Received</span>
                    <span className="font-semibold text-[#161412]">
                      {formatUsd(b.paidCents)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Outstanding Balance</span>
                    <span className="font-semibold text-[#B4520B]">
                      {formatUsd(remaining)}
                    </span>
                  </div>
                </div>
              </div>
              {b.payments.length === 0 ? (
                <p className="mt-3 text-sm text-[#59524C]">
                  No verified payments recorded yet.
                </p>
              ) : (
                <div className="mt-4 space-y-2 text-xs">
                  {b.payments.map((p) => (
                    <div
                      key={p.id}
                      className="flex flex-wrap items-center justify-between gap-2 border border-[#E5DAC9] bg-white p-3"
                    >
                      <div>
                        <p className="font-semibold text-[#161412]">
                          Receipt {p.receiptNumber} · {p.paymentType}
                        </p>
                        <p className="text-[#59524C]">
                          {p.provider} ·{" "}
                          {new Date(p.paidAt).toLocaleDateString("en-GB")}
                        </p>
                      </div>
                      <span className="font-semibold text-[#161412]">
                        {formatUsd(p.amountCents)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <aside className="space-y-6 lg:col-span-4">
            <div className="border border-[#EA7D19] bg-[#FAF6EE] p-6 text-xs space-y-3">
              <h3 className="inline-flex items-center gap-2 font-editorial text-xl font-semibold text-[#161412]">
                <ShieldCheck className="h-4 w-4 text-[#B4520B]" />
                <span>Travel Preparation &amp; Support</span>
              </h3>
              <ul className="space-y-1.5 text-[#59524C]">
                <li>• Carry original passport (mandatory for Chobe/Kazungula crossings).</li>
                <li>• Bring crisp post-2013 USD notes for park gate fees if excluded.</li>
                <li>• Neutral layers for dawn 4x4 game drives; rain protection Feb–May.</li>
              </ul>
              <div className="border-t border-[#E5DAC9] pt-3">
                <p className="font-semibold text-[#161412]">Victoria Falls Support Desk</p>
                <p className="mt-1 text-[#59524C]">{data.supportContacts.email}</p>
                <p className="text-[#59524C]">{data.supportContacts.phones.join(" · ")}</p>
                <p className="text-[#59524C]">{data.supportContacts.hours}</p>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
