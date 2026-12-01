"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { CheckCircle2, FileCheck2, Lock, MessageSquare, Printer } from "lucide-react";
import { formatUsd } from "@/lib/money";

type StorybookData = {
  referenceCode: string;
  title: string;
  travellerName: string;
  travelDateLabel: string;
  adultsCount: number;
  childrenCount: number;
  status: string;
  validUntil: string;
  within30DaysOfTravel?: boolean;
  assignedUser: { name: string; title: string | null; email: string } | null;
  versions: Array<{
    versionNumber: number;
    welcomeMessage: string;
    routeSummary: string;
    dayByDaySnapshot: Array<{ day: number; title: string; details: string }>;
    accommodationNotes: string;
    transportNotes: string;
    inclusions: string[];
    exclusions: string[];
    cancellationTerms: string;
    paymentSchedule: string;
    depositPercent: number;
    subtotalCents: number;
    feesCents: number;
    discountCents: number;
    totalCents: number;
    isAcceptedSnapshot: boolean;
    items: Array<{
      id: string;
      title: string;
      quantity: number;
      unitPriceCents: number;
      totalCents: number;
    }>;
  }>;
};

export function SafariStorybookClient({ reference }: { reference: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [quote, setQuote] = useState<StorybookData | null>(null);
  const [selectedVersionIndex, setSelectedVersionIndex] = useState(0);

  const [acceptName, setAcceptName] = useState("");
  const [revisionNote, setRevisionNote] = useState("");
  const [showRevision, setShowRevision] = useState(false);
  const [actionBusy, setActionBusy] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(
          `/api/quotes/${encodeURIComponent(reference)}?token=${encodeURIComponent(token)}`
        );
        const data = await res.json();
        if (!res.ok) {
          setError(data.error || "Unable to open this Safari Storybook.");
          return;
        }
        setQuote(data.quotation);
        setAcceptName(data.quotation.travellerName || "");
      } catch {
        setError("Network error retrieving quotation.");
      } finally {
        setLoading(false);
      }
    }
    void load();
  }, [reference, token]);

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-20 text-center text-sm text-[#5A6058]">
        Verifying secure Safari Storybook link...
      </div>
    );
  }

  if (error || !quote) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20">
        <div className="border border-[#D0B78B] bg-[#FAF8F3] p-8 text-center">
          <Lock className="mx-auto h-8 w-8 text-[#967B52]" />
          <h1 className="mt-3 font-editorial text-3xl font-semibold text-[#23392B]">
            Private Safari Storybook
          </h1>
          <p className="mt-2 text-sm text-[#5A6058]">
            {error ||
              "Access requires a valid private security token from your safari specialist."}
          </p>
          <Link
            href="/contact"
            className="mt-6 inline-block bg-[#23392B] px-6 py-2.5 text-xs font-semibold tracking-wider text-[#F4F0E7] uppercase"
          >
            Request New Link
          </Link>
        </div>
      </div>
    );
  }

  const version = quote.versions[selectedVersionIndex] || quote.versions[0];
  const isLatest = selectedVersionIndex === 0;
  const days = Array.isArray(version?.dayByDaySnapshot) ? version.dayByDaySnapshot : [];

  async function handleAccept() {
    setActionBusy(true);
    setFeedbackMsg(null);
    try {
      const res = await fetch(`/api/quotes/${encodeURIComponent(reference)}/respond`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "ACCEPT",
          token,
          acceptedByName: acceptName || quote?.travellerName || "Guest",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedbackMsg(data.error || "Unable to accept quotation.");
        return;
      }
      router.push(data.checkoutUrl);
    } finally {
      setActionBusy(false);
    }
  }

  async function handleRevision(e: React.FormEvent) {
    e.preventDefault();
    setActionBusy(true);
    setFeedbackMsg(null);
    try {
      const res = await fetch(`/api/quotes/${encodeURIComponent(reference)}/respond`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "REQUEST_REVISION",
          token,
          note: revisionNote,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedbackMsg(data.error || "Unable to submit revision note.");
        return;
      }
      setFeedbackMsg("Revision request sent to your Victoria Falls safari specialist.");
      setShowRevision(false);
    } finally {
      setActionBusy(false);
    }
  }

  return (
    <div className="bg-[#F4F0E7] py-12">
      <div className="mx-auto max-w-5xl space-y-8 px-4 sm:px-6 lg:px-8">
        <div className="border border-[#D0B78B] bg-[#23392B] p-8 text-[#F4F0E7]">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs font-semibold tracking-[0.24em] text-[#D0B78B] uppercase">
                The Safari Storybook · {quote.referenceCode}
              </p>
              <h1 className="mt-2 font-editorial text-4xl font-semibold sm:text-5xl">
                {quote.title}
              </h1>
              <p className="mt-2 text-sm text-[#F4F0E7]/85">
                Prepared for <strong>{quote.travellerName}</strong> ·{" "}
                {quote.travelDateLabel} · {quote.adultsCount} adult(s)
                {quote.childrenCount > 0 ? `, ${quote.childrenCount} child(ren)` : ""}
              </p>
            </div>
            <span className="border border-[#D0B78B] px-3 py-1.5 text-xs font-semibold tracking-wider text-[#D0B78B] uppercase">
              Status: {quote.status}
            </span>
          </div>

          {quote.versions.length > 1 && (
            <div className="mt-5 flex flex-wrap gap-2 border-t border-[#F4F0E7]/15 pt-4 text-xs">
              {quote.versions.map((v, idx) => (
                <button
                  key={v.versionNumber}
                  type="button"
                  onClick={() => setSelectedVersionIndex(idx)}
                  className={`px-3 py-1.5 font-semibold uppercase ${
                    idx === selectedVersionIndex
                      ? "bg-[#D0B78B] text-[#18281E]"
                      : "border border-[#D0B78B]/40 text-[#F4F0E7]"
                  }`}
                >
                  Version {v.versionNumber}
                  {v.isAcceptedSnapshot ? " (Accepted)" : ""}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="grid gap-8 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-8">
            <div className="border border-[#E3DACB] bg-[#FAF8F3] p-6">
              <p className="text-xs font-semibold tracking-[0.2em] text-[#967B52] uppercase">
                Personal Note
              </p>
              <p className="mt-2 text-sm leading-relaxed text-[#222622]">
                {version.welcomeMessage}
              </p>
              {quote.assignedUser && (
                <p className="mt-3 text-xs text-[#5A6058]">
                  Prepared by: <strong>{quote.assignedUser.name}</strong> (
                  {quote.assignedUser.email})
                </p>
              )}
            </div>

            <div className="border border-[#E3DACB] bg-[#FAF8F3] p-6">
              <h2 className="font-editorial text-2xl font-semibold text-[#23392B]">
                Proposed Day-by-Day Itinerary
              </h2>
              <p className="mt-1 text-xs text-[#967B52]">{version.routeSummary}</p>
              <div className="mt-4 space-y-3">
                {days.map((d) => (
                  <div
                    key={d.day}
                    className="border border-[#E3DACB] bg-white p-4 text-sm"
                  >
                    <p className="text-xs font-semibold tracking-wider text-[#967B52] uppercase">
                      Day {d.day}
                    </p>
                    <h3 className="font-editorial text-xl font-semibold text-[#23392B]">
                      {d.title}
                    </h3>
                    <p className="mt-1 text-[#5A6058]">{d.details}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
              <div className="border border-[#E3DACB] bg-[#FAF8F3] p-5 text-sm">
                <h3 className="font-editorial text-xl font-semibold text-[#23392B]">
                  Inclusions
                </h3>
                <ul className="mt-2 space-y-1.5 text-xs">
                  {version.inclusions.map((inc) => (
                    <li key={inc}>• {inc}</li>
                  ))}
                </ul>
              </div>
              <div className="border border-[#E3DACB] bg-[#FAF8F3] p-5 text-sm">
                <h3 className="font-editorial text-xl font-semibold text-[#23392B]">
                  Exclusions
                </h3>
                <ul className="mt-2 space-y-1.5 text-xs text-[#5A6058]">
                  {version.exclusions.map((exc) => (
                    <li key={exc}>• {exc}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="border border-[#E3DACB] bg-[#FAF8F3] p-6 text-xs leading-relaxed text-[#5A6058] space-y-2">
              <p>
                <strong className="text-[#23392B]">Accommodation &amp; Transfers:</strong>{" "}
                {version.accommodationNotes} {version.transportNotes}
              </p>
              <p>
                <strong className="text-[#23392B]">Payment Schedule:</strong>{" "}
                {version.paymentSchedule}
              </p>
              <p>
                <strong className="text-[#23392B]">Cancellation Conditions:</strong>{" "}
                {version.cancellationTerms}
              </p>
              <p>
                <strong className="text-[#23392B]">Quotation Valid Until:</strong>{" "}
                {new Date(quote.validUntil).toLocaleDateString("en-GB")}
              </p>
            </div>
          </div>

          <aside className="space-y-4 lg:col-span-4">
            <div className="border border-[#D0B78B] bg-[#FAF8F3] p-6 lg:sticky lg:top-24">
              <p className="text-xs font-semibold tracking-[0.2em] text-[#967B52] uppercase">
                Itemised Investment (V{version.versionNumber})
              </p>
              <ul className="mt-4 space-y-2.5 border-b border-[#E3DACB] pb-4 text-xs">
                {version.items.map((item) => (
                  <li key={item.id} className="flex justify-between gap-2">
                    <span className="text-[#222622]">{item.title}</span>
                    <span className="font-semibold text-[#23392B]">
                      {formatUsd(item.totalCents)}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="mt-4 flex items-baseline justify-between">
                <span className="text-sm font-semibold text-[#23392B]">Total</span>
                <span className="font-editorial text-3xl font-semibold text-[#23392B]">
                  {formatUsd(version.totalCents)}
                </span>
              </div>
              {quote.within30DaysOfTravel ? (
                <p className="mt-1 text-xs font-medium text-[#967B52]">
                  Within 30 days of travel: full settlement ({formatUsd(version.totalCents)})
                  applies on acceptance.
                </p>
              ) : (
                <p className="mt-1 text-xs text-[#5A6058]">
                  Required deposit ({version.depositPercent}%):{" "}
                  {formatUsd(Math.round((version.totalCents * version.depositPercent) / 100))}{" "}
                  · Balance later:{" "}
                  {formatUsd(
                    version.totalCents -
                      Math.round((version.totalCents * version.depositPercent) / 100)
                  )}
                </p>
              )}

              <button
                type="button"
                onClick={() => window.print()}
                className="no-print mt-4 inline-flex w-full items-center justify-center gap-1.5 border border-[#D0B78B] bg-white px-4 py-2 text-xs font-semibold text-[#23392B] hover:border-[#23392B]"
              >
                <Printer className="h-3.5 w-3.5" />
                <span>Download / Print PDF Quotation</span>
              </button>

              {feedbackMsg && (
                <div className="mt-4 border border-[#23392B] bg-white p-3 text-xs text-[#23392B]">
                  {feedbackMsg}
                </div>
              )}

              {quote.status === "ACCEPTED" ? (
                <div className="mt-5 space-y-3">
                  <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#23392B]">
                    <CheckCircle2 className="h-4 w-4" />
                    Quotation Accepted &amp; Locked
                  </p>
                  <Link
                    href={`/checkout?quote=${encodeURIComponent(quote.referenceCode)}&token=${encodeURIComponent(token)}`}
                    className="block w-full bg-[#23392B] px-4 py-3 text-center text-xs font-semibold tracking-wider text-[#F4F0E7] uppercase"
                  >
                    Proceed to Payment →
                  </Link>
                </div>
              ) : (
                isLatest && (
                  <div className="mt-5 space-y-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-[#23392B] uppercase">
                        Accepting As (Full Name)
                      </label>
                      <input
                        type="text"
                        value={acceptName}
                        onChange={(e) => setAcceptName(e.target.value)}
                        className="mt-1 w-full border border-[#D0B78B] bg-white px-3 py-2 text-sm"
                      />
                    </div>
                    <button
                      type="button"
                      disabled={actionBusy}
                      onClick={handleAccept}
                      className="inline-flex w-full items-center justify-center gap-2 bg-[#23392B] px-4 py-3 text-xs font-semibold tracking-wider text-[#F4F0E7] uppercase hover:bg-[#18281E] disabled:opacity-50"
                    >
                      <FileCheck2 className="h-4 w-4 text-[#D0B78B]" />
                      <span>Accept Quotation &amp; Pay</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowRevision((v) => !v)}
                      className="inline-flex w-full items-center justify-center gap-2 border border-[#23392B] px-4 py-2.5 text-xs font-semibold tracking-wider text-[#23392B] uppercase"
                    >
                      <MessageSquare className="h-3.5 w-3.5" />
                      <span>Request Revision</span>
                    </button>
                  </div>
                )
              )}

              {showRevision && (
                <form onSubmit={handleRevision} className="mt-4 space-y-2 border-t border-[#E3DACB] pt-4">
                  <textarea
                    required
                    rows={3}
                    placeholder="What would you like adjusted?"
                    value={revisionNote}
                    onChange={(e) => setRevisionNote(e.target.value)}
                    className="w-full border border-[#D0B78B] bg-white px-3 py-2 text-xs"
                  />
                  <button
                    type="submit"
                    disabled={actionBusy}
                    className="w-full bg-[#967B52] px-4 py-2 text-xs font-semibold text-white uppercase"
                  >
                    Send Revision Note
                  </button>
                </form>
              )}
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
