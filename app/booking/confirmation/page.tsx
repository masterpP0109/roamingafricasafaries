import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, Clock } from "lucide-react";
import { db } from "@/lib/db";
import { formatUsd } from "@/lib/money";

export const metadata: Metadata = {
  title: "Booking & Payment Status",
  robots: { index: false, follow: false },
};

async function ConfirmationContent({
  searchParams,
}: {
  searchParams: Promise<{ ref?: string; attempt?: string; passportToken?: string }>;
}) {
  const { ref, attempt, passportToken } = await searchParams;

  if (!ref) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <h1 className="font-editorial text-3xl font-semibold text-[#23392B]">
          Booking Status Lookup
        </h1>
        <p className="mt-2 text-sm text-[#5A6058]">
          Use your Journey Passport link to view verified booking and payment status.
        </p>
        <Link
          href="/my-safari"
          className="mt-6 inline-block bg-[#23392B] px-6 py-3 text-xs font-semibold tracking-wider text-[#F4F0E7] uppercase"
        >
          Open My Safari
        </Link>
      </div>
    );
  }

  const booking = await db.booking.findUnique({
    where: { referenceCode: ref },
    select: {
      referenceCode: true,
      title: true,
      bookingStatus: true,
      paymentStatus: true,
      totalCents: true,
      paidCents: true,
      paymentAttempts: attempt
        ? {
            where: { merchantReference: attempt },
            take: 1,
            select: {
              merchantReference: true,
              provider: true,
              status: true,
              amountCents: true,
              instructions: true,
            },
          }
        : {
            orderBy: { createdAt: "desc" },
            take: 1,
            select: {
              merchantReference: true,
              provider: true,
              status: true,
              amountCents: true,
              instructions: true,
            },
          },
    },
  });

  if (!booking) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <h1 className="font-editorial text-3xl font-semibold text-[#23392B]">
          Booking Reference Not Found
        </h1>
      </div>
    );
  }

  const latestAttempt = booking.paymentAttempts[0];
  const isPaid =
    booking.paymentStatus === "DEPOSIT_RECEIVED" ||
    booking.paymentStatus === "FULLY_PAID" ||
    booking.paymentStatus === "PARTIALLY_PAID";

  return (
    <div className="bg-[#F4F0E7] py-14">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <div className="border border-[#D0B78B] bg-[#FAF8F3] p-8">
          <div className="flex items-start gap-3">
            {isPaid ? (
              <CheckCircle2 className="mt-1 h-7 w-7 text-[#23392B]" />
            ) : (
              <Clock className="mt-1 h-7 w-7 text-[#967B52]" />
            )}
            <div>
              <p className="text-xs font-semibold tracking-[0.22em] text-[#967B52] uppercase">
                Verified Server Record · {booking.referenceCode}
              </p>
              <h1 className="mt-1 font-editorial text-4xl font-semibold text-[#23392B]">
                {isPaid
                  ? "Payment Verified"
                  : "Payment Reference Recorded — Awaiting Verification"}
              </h1>
              <p className="mt-2 text-sm text-[#5A6058]">
                Booking status and payment status are tracked independently. A booking
                is never marked paid from a browser redirect alone.
              </p>
            </div>
          </div>

          <div className="mt-8 grid gap-4 border-y border-[#E3DACB] py-5 sm:grid-cols-2">
            <div>
              <p className="text-[11px] font-semibold text-[#967B52] uppercase">
                Booking Status
              </p>
              <p className="mt-1 font-semibold text-[#23392B]">{booking.bookingStatus}</p>
            </div>
            <div>
              <p className="text-[11px] font-semibold text-[#967B52] uppercase">
                Payment Status
              </p>
              <p className="mt-1 font-semibold text-[#23392B]">{booking.paymentStatus}</p>
            </div>
            <div>
              <p className="text-[11px] font-semibold text-[#967B52] uppercase">
                Total Value
              </p>
              <p className="mt-1 font-semibold text-[#23392B]">
                {formatUsd(booking.totalCents)}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-semibold text-[#967B52] uppercase">
                Verified Paid
              </p>
              <p className="mt-1 font-semibold text-[#23392B]">
                {formatUsd(booking.paidCents)}
              </p>
            </div>
          </div>

          {latestAttempt?.instructions && (
            <div className="mt-6 border border-[#E3DACB] bg-white p-5">
              <p className="text-xs font-semibold tracking-wider text-[#23392B] uppercase">
                Bank Transfer / EFT Settlement Instructions ({latestAttempt.merchantReference})
              </p>
              <pre className="mt-3 whitespace-pre-wrap font-sans text-xs leading-relaxed text-[#222622]">
                {latestAttempt.instructions}
              </pre>
            </div>
          )}

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href={
                passportToken
                  ? `/my-safari?ref=${encodeURIComponent(
                      booking.referenceCode
                    )}&token=${encodeURIComponent(passportToken)}`
                  : `/my-safari?ref=${encodeURIComponent(booking.referenceCode)}`
              }
              className="bg-[#23392B] px-6 py-3 text-xs font-semibold tracking-wider text-[#F4F0E7] uppercase"
            >
              Open My Safari — Journey Passport
            </Link>
            <Link
              href="/experiences"
              className="border border-[#23392B] px-6 py-3 text-xs font-semibold tracking-wider text-[#23392B] uppercase"
            >
              Explore Experiences
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function BookingConfirmationPage({
  searchParams,
}: {
  searchParams: Promise<{ ref?: string; attempt?: string; passportToken?: string }>;
}) {
  return (
    <Suspense fallback={<div className="p-16 text-center text-sm">Verifying status...</div>}>
      <ConfirmationContent searchParams={searchParams} />
    </Suspense>
  );
}
