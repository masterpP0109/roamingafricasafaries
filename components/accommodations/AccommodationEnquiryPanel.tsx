"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckCircle2, Loader2, MessageCircle } from "lucide-react";
import { buildWhatsAppUrl } from "@/lib/brand";
import { TurnstileWidget } from "@/components/security/TurnstileWidget";

export function AccommodationEnquiryPanel({
  propertyName,
  propertySlug,
  rooms,
  selectedRoomSlug,
  onSelectRoom,
}: {
  propertyName: string;
  propertySlug: string;
  rooms: Array<{ slug: string; name: string; maxOccupancy: number }>;
  selectedRoomSlug: string;
  onSelectRoom?: (slug: string) => void;
}) {
  const [roomSlug, setRoomSlug] = useState(
    selectedRoomSlug || rooms[0]?.slug || ""
  );
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [notes, setNotes] = useState("");
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  const [turnstileResetKey, setTurnstileResetKey] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [refCode, setRefCode] = useState<string | null>(null);

  const effectiveRoomSlug = selectedRoomSlug || roomSlug;
  const activeRoom = rooms.find((r) => r.slug === effectiveRoomSlug);

  const waUrl = buildWhatsAppUrl(
    `Hello Roaming Africa Safaris, I would like availability & rates for ${propertyName}${
      activeRoom ? ` (${activeRoom.name})` : ""
    }${checkIn ? ` from ${checkIn}` : ""}${checkOut ? ` to ${checkOut}` : ""} for ${adults} adults${
      children > 0 ? ` and ${children} children` : ""
    }.`
  );

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!turnstileToken) {
      setError("Please complete the security verification check before submitting.");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const message = [
        `Accommodation Enquiry: ${propertyName} (${propertySlug})`,
        activeRoom ? `Preferred Room Category: ${activeRoom.name}` : null,
        checkIn || checkOut
          ? `Dates: ${checkIn || "Flexible"} to ${checkOut || "Flexible"}`
          : null,
        notes.trim() ? `Notes: ${notes.trim()}` : null,
      ]
        .filter(Boolean)
        .join("\n");

      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          email,
          phone: phone || undefined,
          adultsCount: adults,
          childrenCount: children,
          startDate: checkIn || undefined,
          endDate: checkOut || undefined,
          travelDateMode: checkIn ? "SPECIFIC" : "FLEXIBLE",
          selectedSlugs: [propertySlug],
          message,
          turnstileToken,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to submit accommodation enquiry.");
        setTurnstileResetKey((k) => k + 1);
        return;
      }
      setRefCode(data.referenceCode);
    } catch {
      setError("Network error while sending your enquiry.");
      setTurnstileResetKey((k) => k + 1);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <aside className="border border-[#EA7D19]/60 bg-[#FAF6EE] p-6 lg:sticky lg:top-24">
      <p className="text-[11px] font-semibold tracking-[0.22em] text-[#B4520B] uppercase">
        Tailored Stay Quotation
      </p>
      <h2 className="mt-1 font-editorial text-2xl font-semibold text-[#161412]">
        Enquire About {propertyName}
      </h2>
      <p className="mt-1 text-xs text-[#59524C]">
        Nightly rates depend on travel season, room type, and meal plan. Our
        Victoria Falls travel specialists confirm live room availability before quoting.
      </p>

      {refCode ? (
        <div className="mt-5 space-y-3 border border-[#D96B16] bg-white p-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#161412]">
            <CheckCircle2 className="h-5 w-5 text-[#D96B16]" />
            <span>Enquiry Received ({refCode})</span>
          </div>
          <p className="text-xs text-[#59524C]">
            Thank you, {fullName}. A Victoria Falls specialist is checking room
            availability at {propertyName} and will respond with an itemised
            quotation.
          </p>
          <Link
            href="/plan-my-safari"
            className="inline-block text-xs font-semibold text-[#B4520B] underline underline-offset-4"
          >
            Add Activities &amp; Transfers →
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
          {rooms.length > 0 && (
            <div>
              <label className="block text-[11px] font-semibold text-[#161412] uppercase">
                Room / Suite Category
              </label>
              <select
                value={effectiveRoomSlug}
                onChange={(e) => {
                  setRoomSlug(e.target.value);
                  onSelectRoom?.(e.target.value);
                }}
                className="mt-1 w-full border border-[#E5DAC9] bg-white px-3 py-2 text-sm text-[#231F1C]"
              >
                {rooms.map((r) => (
                  <option key={r.slug} value={r.slug}>
                    {r.name} (Max {r.maxOccupancy} guests)
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-[#161412] uppercase">
                Check-In
              </label>
              <input
                type="date"
                value={checkIn}
                onChange={(e) => setCheckIn(e.target.value)}
                className="mt-1 w-full border border-[#E5DAC9] bg-white px-2.5 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[#161412] uppercase">
                Check-Out
              </label>
              <input
                type="date"
                value={checkOut}
                onChange={(e) => setCheckOut(e.target.value)}
                className="mt-1 w-full border border-[#E5DAC9] bg-white px-2.5 py-2 text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-[#161412] uppercase">
                Adults
              </label>
              <input
                type="number"
                min={1}
                max={20}
                value={adults}
                onChange={(e) => setAdults(Math.max(1, Number(e.target.value) || 1))}
                className="mt-1 w-full border border-[#E5DAC9] bg-white px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[#161412] uppercase">
                Children
              </label>
              <input
                type="number"
                min={0}
                max={12}
                value={children}
                onChange={(e) => setChildren(Math.max(0, Number(e.target.value) || 0))}
                className="mt-1 w-full border border-[#E5DAC9] bg-white px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-[#161412] uppercase">
              Full Name *
            </label>
            <input
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Your name"
              className="mt-1 w-full border border-[#E5DAC9] bg-white px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-[#161412] uppercase">
              Email Address *
            </label>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="mt-1 w-full border border-[#E5DAC9] bg-white px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-[#161412] uppercase">
              WhatsApp / Phone
            </label>
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+263..."
              className="mt-1 w-full border border-[#E5DAC9] bg-white px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-[#161412] uppercase">
              Special Requests / Activities
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Airport transfers, meal preferences, or activities to bundle..."
              className="mt-1 w-full border border-[#E5DAC9] bg-white px-3 py-2 text-sm"
            />
          </div>

          <TurnstileWidget
            action="accommodation_enquiry"
            onToken={setTurnstileToken}
            resetKey={turnstileResetKey}
          />

          {error && <p className="text-xs text-red-700">{error}</p>}

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex w-full items-center justify-center gap-2 bg-[#D96B16] px-5 py-3 text-xs font-semibold tracking-[0.16em] text-white uppercase hover:bg-[#B4520B] disabled:opacity-50"
          >
            {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
            <span>Request Stay Availability &amp; Quote</span>
          </button>

          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex w-full items-center justify-center gap-2 border border-[#161412] bg-white px-5 py-2.5 text-xs font-semibold tracking-wider text-[#161412] uppercase hover:bg-[#161412] hover:text-[#FAF6EE]"
          >
            <MessageCircle className="h-4 w-4 text-[#D96B16]" />
            <span>Ask via WhatsApp</span>
          </a>
        </form>
      )}
    </aside>
  );
}
