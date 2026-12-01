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
      <div className="mx-auto max-w-3xl px-4 py-20 text-center text-sm text-[#5A6058]">
        Loading availability verification status...
      </div>
    );
  }

  if (error || !booking) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20">
        <div className="border border-[#D0B78B] bg-[#FAF8F3] p-8 text-center">
          <Lock className="mx-auto h-8 w-8 text-[#967B52]" />
          <h1 className="mt-3 font-editorial text-3xl font-semibold text-[#23392B]">
            Private Availability Tracker
          </h1>
          <p className="mt-2 text-sm text-[#5A6058]">{error}</p>
        </div>
      </div>
    );
  }

  const hasQuote = Boolean(booking.quotation);
  const waUrl = buildWhatsAppUrl(
    `Hello Roaming Africa Safaris, I'm following up on booking request ${booking.referenceCode} (${booking.customer.fullName}).`
  );

  return (
    <div className="bg-[#F4F0E7] py-14">
      <div className="mx-auto max-w-4xl space-y-8 px-4 sm:px-6 lg:px-8">
        <div className="border border-[#D0B78B] bg-[#FAF8F3] p-8">
          <p className="text-xs font-semibold tracking-[0.22em] text-[#967B52] uppercase">
            Reference: {booking.referenceCode}
          </p>
          <h1 className="mt-2 font-editorial text-4xl font-semibold text-[#23392B]">
            Your safari request has been received
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#5A6058]">
            Thank you for planning your adventure with Roaming Africa Safaris,{" "}
            <strong>{booking.customer.fullName}</strong>. Our Victoria Falls team is
            checking supplier availability for your selected experiences. Once verified,
            we will send your personalised <strong>Safari Storybook</strong> with final
            pricing and payment options to <strong>{booking.customer.email}</strong>.
          </p>

          {/* 3-Step Verification Progress */}
          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            <div className="border border-[#23392B] bg-white p-4">
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#23392B] uppercase">
                <CheckCircle2 className="h-4 w-4" />
                <span>Request Received</span>
              </p>
              <p className="mt-1 text-xs text-[#5A6058]">Logged in Victoria Falls CMS</p>
            </div>
            <div className="border border-[#967B52] bg-white p-4">
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#967B52] uppercase">
                <Clock className="h-4 w-4" />
                <span>Supplier Availability</span>
              </p>
              <p className="mt-1 text-xs text-[#5A6058]">
                {hasQuote ? "Verified" : "Under review"}
              </p>
            </div>
            <div className="border border-[#E3DACB] bg-white p-4">
              <p className="text-xs font-semibold text-[#5A6058] uppercase">
                Quotation &amp; Payment
              </p>
              <p className="mt-1 text-xs text-[#5A6058]">
                {hasQuote
                  ? `Storybook ${booking.quotation?.referenceCode} (${booking.quotation?.status})`
                  : "Pending availability confirmation"}
              </p>
            </div>
          </div>

          <div className="mt-8 border-t border-[#E3DACB] pt-6">
            <h2 className="font-editorial text-2xl font-semibold text-[#23392B]">
              Requested Experiences ({booking.items.length})
            </h2>
            <div className="mt-3 space-y-2.5 text-sm">
              {booking.items.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-2 border border-[#E3DACB] bg-white p-4"
                >
                  <div>
                    <p className="font-semibold text-[#23392B]">{item.title}</p>
                    {item.description && (
                      <p className="text-xs text-[#5A6058]">{item.description}</p>
                    )}
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-[#23392B]">
                      {formatUsd(item.totalCents)}
                    </p>
                    <p className="text-[11px] text-[#967B52] uppercase">
                      Supplier: {item.supplierStatus}
                    </p>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4 flex justify-between border-t border-[#E3DACB] pt-4 text-sm">
              <span className="text-[#5A6058]">
                Estimated Activity Subtotal (statutory fees confirmed on Storybook)
              </span>
              <span className="font-editorial text-2xl font-semibold text-[#23392B]">
                {formatUsd(booking.totalCents)}
              </span>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-[#23392B] px-5 py-3 text-xs font-semibold tracking-wider text-[#F4F0E7] uppercase"
            >
              <MessageSquare className="h-4 w-4 text-[#D0B78B]" />
              <span>Message Specialist on WhatsApp</span>
            </a>
            <Link
              href="/experiences"
              className="border border-[#23392B] px-5 py-3 text-xs font-semibold tracking-wider text-[#23392B] uppercase"
            >
              Explore More Experiences
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
