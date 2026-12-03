"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Clock, Lock, MessageSquare } from "lucide-react";
import { formatUsd } from "@/lib/money";
import { buildWhatsAppUrl } from "@/lib/brand";

type RequestStatusBooking = {
  referenceCode: string;
  title: string;
  bookingStatus: string;
  paymentStatus: string;
  travelDateLabel: string;
  adultsCount: number;
  childrenCount: number;
  totalCents: number;
  pickupDetails: string | null;
  customer: { fullName: string; email: string };
  items: Array<{
    id: string;
    title: string;
    description: string | null;
    totalCents: number;
    supplierStatus: string;
  }>;
  quotation: { referenceCode: string; status: string } | null;
};

export function BookingRequestStatusClient({ reference }: { reference: string }) {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [booking, setBooking] = useState<RequestStatusBooking | null>(null);

  useEffect(() => {
    let active = true;
    fetch(
      `/api/bookings/request?ref=${encodeURIComponent(
        reference
      )}&token=${encodeURIComponent(token)}`
    )
      .then(async (res) => ({ ok: res.ok, data: await res.json() }))
      .then(({ ok, data }) => {
        if (!active) return;
        if (!ok) {
          setError(data.error || "Unable to open booking request status.");
        } else {
          setBooking(data.booking);
        }
      })
      .catch(() => {
        if (active) setError("Network error retrieving booking status.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [reference, token]);

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center text-sm text-[#59524C]">
        Loading availability verification status...
      </div>
    );
  }

  if (error || !booking) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20">
        <div className="border border-[#EA7D19] bg-[#FAF6EE] p-8 text-center">
          <Lock className="mx-auto h-8 w-8 text-[#B4520B]" />
          <h1 className="mt-3 font-editorial text-3xl font-semibold text-[#161412]">
            Private Availability Tracker
          </h1>
          <p className="mt-2 text-sm text-[#59524C]">{error}</p>
        </div>
      </div>
    );
  }

  const hasQuote = Boolean(booking.quotation);
  const waUrl = buildWhatsAppUrl(
    `Hello Roaming Africa Safaris, I'm following up on booking request ${booking.referenceCode} (${booking.customer.fullName}).`
  );

  return (
    <div className="bg-[#F3ECE0] py-14">
      <div className="mx-auto max-w-4xl space-y-8 px-4 sm:px-6 lg:px-8">
        <div className="border border-[#EA7D19] bg-[#FAF6EE] p-8">
          <p className="text-xs font-semibold tracking-[0.22em] text-[#B4520B] uppercase">
            Reference: {booking.referenceCode}
          </p>
          <h1 className="mt-2 font-editorial text-4xl font-semibold text-[#161412]">
            Your safari request has been received
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#59524C]">
            Thank you for planning your adventure with Roaming Africa Safaris,{" "}
            <strong>{booking.customer.fullName}</strong>. Our Victoria Falls team is
            checking supplier availability for your selected experiences. Once confirmed,
            we will send your <strong>personalised safari quotation</strong> with final
            pricing and payment options to <strong>{booking.customer.email}</strong>.
          </p>

          {/* 3-Step Verification Progress */}
          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            <div className="border border-[#161412] bg-white p-4">
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#161412] uppercase">
                <CheckCircle2 className="h-4 w-4" />
                <span>Request Received</span>
              </p>
              <p className="mt-1 text-xs text-[#59524C]">Received by our Victoria Falls team</p>
            </div>
            <div className="border border-[#B4520B] bg-white p-4">
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B4520B] uppercase">
                <Clock className="h-4 w-4" />
                <span>Supplier Availability</span>
              </p>
              <p className="mt-1 text-xs text-[#59524C]">
                {hasQuote ? "Verified" : "Under review"}
              </p>
            </div>
            <div className="border border-[#E5DAC9] bg-white p-4">
              <p className="text-xs font-semibold text-[#59524C] uppercase">
                Quotation &amp; Payment
              </p>
              <p className="mt-1 text-xs text-[#59524C]">
                {hasQuote
                  ? `Quotation ${booking.quotation?.referenceCode} (${booking.quotation?.status})`
                  : "Pending availability confirmation"}
              </p>
            </div>
          </div>

          <div className="mt-8 border-t border-[#E5DAC9] pt-6">
            <h2 className="font-editorial text-2xl font-semibold text-[#161412]">
              Requested Experiences ({booking.items.length})
            </h2>
            <div className="mt-3 space-y-2.5 text-sm">
              {booking.items.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-2 border border-[#E5DAC9] bg-white p-4"
                >
                  <div>
                    <p className="font-semibold text-[#161412]">{item.title}</p>
                    {item.description && (
                      <p className="text-xs text-[#59524C]">{item.description}</p>
                    )}
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-[#161412]">
                      {formatUsd(item.totalCents)}
                    </p>
                    <p className="text-[11px] text-[#B4520B] uppercase">
                      Supplier: {item.supplierStatus}
                    </p>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4 flex justify-between border-t border-[#E5DAC9] pt-4 text-sm">
              <span className="text-[#59524C]">
                Estimated Activity Subtotal (statutory fees confirmed on quotation)
              </span>
              <span className="font-editorial text-2xl font-semibold text-[#161412]">
                {formatUsd(booking.totalCents)}
              </span>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-[#161412] px-5 py-3 text-xs font-semibold tracking-wider text-[#F3ECE0] uppercase"
            >
              <MessageSquare className="h-4 w-4 text-[#EA7D19]" />
              <span>Message Specialist on WhatsApp</span>
            </a>
            <Link
              href="/experiences"
              className="border border-[#161412] px-5 py-3 text-xs font-semibold tracking-wider text-[#161412] uppercase"
            >
              Explore More Experiences
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
