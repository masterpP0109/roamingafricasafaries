import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { hashToken } from "@/lib/auth";
import { BRAND } from "@/lib/brand";
import { db } from "@/lib/db";
import { formatMoney } from "@/lib/payment-requests";
import { BrandMark } from "@/components/ui/BrandMark";

export const metadata: Metadata = {
  title: "Payment Receipt",
  robots: { index: false, follow: false },
};

async function ReceiptContent({
  params,
}: {
  params: Promise<{ token: string; receiptNumber: string }>;
}) {
  const { token, receiptNumber } = await params;

  const paymentRequest = await db.paymentRequest.findUnique({
    where: { tokenHash: hashToken(token) },
    include: {
      allocations: {
        where: { receiptNumber, status: "VERIFIED" },
      },
      items: { orderBy: { sortOrder: "asc" } },
    },
  });

  const allocation = paymentRequest?.allocations[0];
  if (!paymentRequest || !allocation) {
    notFound();
  }

  const remainingCents = Math.max(
    0,
    paymentRequest.totalCents - paymentRequest.paidCents
  );

  return (
    <div className="min-h-screen bg-[#F3ECE0] px-4 py-10 text-[#231F1C]">
      <div className="mx-auto max-w-2xl border border-[#E5DAC9] bg-white p-8 sm:p-10">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E5DAC9] pb-6">
          <BrandMark variant="light" size="md" />
          <div className="text-right text-xs">
            <p className="font-semibold tracking-[0.18em] text-[#B4520B] uppercase">
              Official Payment Receipt
            </p>
            <p className="mt-1 font-editorial text-2xl font-semibold text-[#161412]">
              {allocation.receiptNumber}
            </p>
            <p className="text-[#59524C]">
              Issued:{" "}
              {(allocation.paidAt || allocation.createdAt).toLocaleDateString(
                "en-GB",
                { day: "numeric", month: "short", year: "numeric" }
              )}
            </p>
          </div>
        </div>

        <div className="mt-6 grid gap-4 text-xs sm:grid-cols-2">
          <div>
            <p className="font-semibold text-[#161412] uppercase">Received From</p>
            <p className="mt-1 text-sm font-medium">{paymentRequest.clientName}</p>
            <p className="text-[#59524C]">{paymentRequest.clientEmail}</p>
          </div>
          <div>
            <p className="font-semibold text-[#161412] uppercase">Booking / Request</p>
            <p className="mt-1 text-sm font-medium">{paymentRequest.referenceCode}</p>
            <p className="text-[#59524C]">{paymentRequest.title}</p>
          </div>
        </div>

        <div className="mt-6 border border-[#E5DAC9] bg-[#FAF6EE] p-5">
          <div className="flex items-center justify-between text-sm">
            <span>Amount Paid This Transaction</span>
            <strong className="font-editorial text-2xl text-[#161412]">
              {formatMoney(allocation.amountCents, allocation.currency)}
            </strong>
          </div>
          <div className="mt-3 space-y-1 border-t border-[#E5DAC9] pt-3 text-xs text-[#59524C]">
            <p>
              Payment Method: {allocation.provider.replaceAll("_", " ")} (
              {allocation.channel})
            </p>
            <p>Transaction Reference: {allocation.merchantReference}</p>
            {allocation.gatewayRef && (
              <p>Gateway / Bank Reference: {allocation.gatewayRef}</p>
            )}
          </div>
        </div>

        <dl className="mt-6 space-y-2 border-t border-[#E5DAC9] pt-4 text-sm">
          <div className="flex justify-between text-[#59524C]">
            <dt>Total Booking Value</dt>
            <dd>{formatMoney(paymentRequest.totalCents, paymentRequest.currency)}</dd>
          </div>
          <div className="flex justify-between text-[#59524C]">
            <dt>Cumulative Verified Payments</dt>
            <dd>{formatMoney(paymentRequest.paidCents, paymentRequest.currency)}</dd>
          </div>
          <div className="flex justify-between font-semibold text-[#161412]">
            <dt>Remaining Balance</dt>
            <dd>{formatMoney(remainingCents, paymentRequest.currency)}</dd>
          </div>
        </dl>

        <div className="no-print mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-[#E5DAC9] pt-5 text-xs">
          <Link
            href={`/pay/${encodeURIComponent(token)}`}
            className="font-semibold text-[#B4520B] underline underline-offset-4"
          >
            ← Return to Payment Request
          </Link>
          <span className="text-[#59524C]">
            Use browser Print (Ctrl/Cmd + P) to save PDF · {BRAND.email}
          </span>
        </div>
      </div>
    </div>
  );
}

export default function ReceiptPage({
  params,
}: {
  params: Promise<{ token: string; receiptNumber: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#F3ECE0] text-sm text-[#59524C]">
          Loading official receipt...
        </div>
      }
    >
      <ReceiptContent params={params} />
    </Suspense>
  );
}
