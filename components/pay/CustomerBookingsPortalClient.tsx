"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  CreditCard,
  FileText,
  Loader2,
  Lock,
  Printer,
  Receipt,
} from "lucide-react";
import { formatMoney } from "@/lib/payment-requests";
import { BrandMark } from "@/components/ui/BrandMark";

type PortalData = {
  emailMasked: string;
  expiresAt: number;
  paymentRequests: Array<{
    id: string;
    referenceCode: string;
    title: string;
    description: string | null;
    serviceDateLabel: string | null;
    paymentMode: string;
    currency: string;
    totalCents: number;
    paidCents: number;
    outstandingCents: number;
    payableNowCents: number;
    canPay: boolean;
    disabledReason: string | null;
    status: string;
    paymentDeadline: string | null;
    bookingReference: string | null;
    paymentUrl: string | null;
    items: Array<{ id: string; title: string; quantity: number; totalCents: number }>;
  }>;
  bookings: Array<{
    id: string;
    referenceCode: string;
    title: string;
    travelDateLabel: string;
    bookingStatus: string;
    paymentStatus: string;
    currency: string;
    totalCents: number;
    depositRequiredCents: number;
    depositRemainingCents: number;
    paidCents: number;
    outstandingCents: number;
    canPay: boolean;
    balanceDueDate: string | null;
    items: Array<{ id: string; title: string; quantity: number; totalCents: number }>;
  }>;
  quotations: Array<{
    id: string;
    referenceCode: string;
    title: string;
    travelDateLabel: string;
    status: string;
    validUntil: string;
    currency: string;
    totalCents: number | null;
    depositPercent: number;
    itemsCount: number;
    paymentUrl: string | null;
  }>;
  previousPayments: Array<{
    id: string;
    title: string;
    referenceCode: string;
    provider: string;
    amountCents: number;
    currency: string;
    receiptNumber: string | null;
    receiptUrl: string | null;
    paidAt: string | null;
  }>;
};

export function CustomerBookingsPortalClient({ token }: { token: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<PortalData | null>(null);
  const [payingBookingKey, setPayingBookingKey] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch(`/api/pay/access/${encodeURIComponent(token)}`, {
      cache: "no-store",
    })
      .then(async (res) => ({ ok: res.ok, json: await res.json() }))
      .then(({ ok, json }) => {
        if (!active) return;
        if (!ok) {
          setError(json.error || "This verification link is invalid or expired.");
          return;
        }
        setData(json as PortalData);
      })
      .catch(() => {
        if (active) {
          setError("Unable to load your bookings right now. Please try again.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [token]);

  async function handlePayBooking(
    bookingId: string,
    tranche: "DEPOSIT" | "BALANCE" | "FULL"
  ) {
    setPayingBookingKey(`${bookingId}:${tranche}`);
    setActionError(null);
    try {
      const res = await fetch(
        `/api/pay/access/${encodeURIComponent(token)}/pay-booking`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ bookingId, tranche }),
        }
      );
      const json = await res.json();
      if (!res.ok || !json.redirectUrl) {
        setActionError(json.error || "Unable to open payment for this booking.");
        return;
      }
      router.push(json.redirectUrl);
    } catch {
      setActionError("Network error while opening payment checkout.");
    } finally {
      setPayingBookingKey(null);
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#F3ECE0] px-4 text-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#D96B16]" />
        <p className="mt-3 text-sm text-[#59524C]">
          Verifying your access link...
        </p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F3ECE0] px-4 py-16">
        <div className="max-w-md border border-[#E5DAC9] bg-[#FAF6EE] p-8 text-center">
          <AlertCircle className="mx-auto h-9 w-9 text-[#B4520B]" />
          <h1 className="mt-3 font-editorial text-2xl font-semibold text-[#161412]">
            Verification Link Expired or Invalid
          </h1>
          <p className="mt-2 text-sm text-[#59524C]">
            {error || "Please request a fresh link to view your bookings."}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/pay?mode=find"
              className="bg-[#161412] px-5 py-2.5 text-xs font-semibold tracking-wider text-[#FAF6EE] uppercase hover:bg-[#D96B16]"
            >
              Request a New Link
            </Link>
            <Link
              href="/pay?mode=direct"
              className="border border-[#161412] px-5 py-2.5 text-xs font-semibold tracking-wider text-[#161412] uppercase"
            >
              Make a Direct Payment
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const hasAnyRecords =
    data.paymentRequests.length > 0 ||
    data.bookings.length > 0 ||
    data.quotations.length > 0 ||
    data.previousPayments.length > 0;

  return (
    <div className="min-h-screen bg-[#F3ECE0] py-10 sm:py-14">
      <div className="mx-auto max-w-4xl space-y-8 px-4 sm:px-6">
        {/* Top Verified Banner */}
        <div className="border border-[#E5DAC9] bg-[#161412] p-6 text-[#FAF6EE] sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <BrandMark variant="light" showSubline={false} size="sm" />
            <span className="inline-flex items-center gap-1.5 border border-[#EA7D19]/40 bg-[#231F1C] px-3 py-1 text-[11px] font-semibold text-[#EA7D19]">
              <Lock className="h-3.5 w-3.5" />
              <span>Verified for {data.emailMasked}</span>
            </span>
          </div>
          <h1 className="mt-4 font-editorial text-3xl font-semibold sm:text-4xl">
            Your Bookings, Invoices &amp; Payments
          </h1>
          <p className="mt-2 text-sm text-[#FAF6EE]/80">
            Select any open invoice, booking balance, or quotation below to pay
            securely or view your past receipts.
          </p>
        </div>

        {actionError && (
          <div className="border border-red-200 bg-red-50 p-4 text-xs text-red-800">
            {actionError}
          </div>
        )}

        {!hasAnyRecords && (
          <div className="border border-[#E5DAC9] bg-[#FAF6EE] p-8 text-center">
            <p className="font-editorial text-2xl font-semibold text-[#161412]">
              No active bookings or invoices found yet
            </p>
            <p className="mt-2 text-sm text-[#59524C]">
              If you agreed an amount with our reservations team via WhatsApp or
              telephone, you can make a direct payment right away.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link
                href="/pay?mode=direct"
                className="bg-[#D96B16] px-6 py-3 text-xs font-semibold tracking-wider text-white uppercase hover:bg-[#B4520B]"
              >
                Make a Payment
              </Link>
              <Link
                href="/contact"
                className="border border-[#161412] px-6 py-3 text-xs font-semibold tracking-wider text-[#161412] uppercase"
              >
                Contact Reservations
              </Link>
            </div>
          </div>
        )}

        {/* Section 1: Open Payment Requests & Invoices */}
        {data.paymentRequests.length > 0 && (
          <section className="space-y-4">
            <div className="flex items-center gap-2">
              <CreditCard className="h-5 w-5 text-[#B4520B]" />
              <h2 className="font-editorial text-2xl font-semibold text-[#161412]">
                Payment Requests &amp; Invoices
              </h2>
            </div>

            <div className="space-y-4">
              {data.paymentRequests.map((pr) => (
                <div
                  key={pr.id}
                  className="border border-[#E5DAC9] bg-[#FAF6EE] p-5 sm:p-6"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <p className="text-[11px] font-semibold tracking-wider text-[#B4520B] uppercase">
                        {pr.referenceCode} · {pr.status.replaceAll("_", " ")}
                        {pr.bookingReference
                          ? ` · Booking ${pr.bookingReference}`
                          : ""}
                      </p>
                      <h3 className="mt-1 font-editorial text-2xl font-semibold text-[#161412]">
                        {pr.title}
                      </h3>
                      {pr.serviceDateLabel && (
                        <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-[#59524C]">
                          <CalendarDays className="h-3.5 w-3.5 text-[#D96B16]" />
                          <span>{pr.serviceDateLabel}</span>
                        </p>
                      )}
                      {pr.description && (
                        <p className="mt-1 text-xs text-[#59524C]">
                          {pr.description}
                        </p>
                      )}
                    </div>

                    <div className="text-left sm:text-right">
                      <p className="text-xs text-[#59524C]">
                        Total: {formatMoney(pr.totalCents, pr.currency)}
                      </p>
                      {pr.paidCents > 0 && (
                        <p className="text-xs text-emerald-800">
                          Paid: {formatMoney(pr.paidCents, pr.currency)}
                        </p>
                      )}
                      <p className="mt-1 font-editorial text-2xl font-semibold text-[#161412]">
                        {pr.canPay
                          ? formatMoney(pr.payableNowCents, pr.currency)
                          : formatMoney(pr.outstandingCents, pr.currency)}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#E5DAC9] pt-4">
                    <span className="text-xs text-[#59524C]">
                      {pr.canPay
                        ? pr.paymentDeadline
                          ? `Due by ${new Date(pr.paymentDeadline).toLocaleDateString("en-GB")}`
                          : "Ready for secure payment"
                        : pr.disabledReason || "No balance payable"}
                    </span>
                    {pr.canPay && pr.paymentUrl ? (
                      <Link
                        href={pr.paymentUrl}
                        className="inline-flex items-center gap-2 bg-[#D96B16] px-5 py-2.5 text-xs font-semibold tracking-wider text-white uppercase hover:bg-[#B4520B]"
                      >
                        <span>
                          Pay {formatMoney(pr.payableNowCents, pr.currency)} Now
                        </span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    ) : pr.status === "PAID" ? (
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800">
                        <CheckCircle2 className="h-4 w-4" />
                        <span>Paid in full</span>
                      </span>
                    ) : null}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Section 2: Bookings */}
        {data.bookings.length > 0 && (
          <section className="space-y-4">
            <div className="flex items-center gap-2">
              <CalendarDays className="h-5 w-5 text-[#B4520B]" />
              <h2 className="font-editorial text-2xl font-semibold text-[#161412]">
                Your Safari Bookings
              </h2>
            </div>

            <div className="space-y-4">
              {data.bookings.map((b) => {
                const depositPending =
                  b.canPay && b.depositRemainingCents > 0 && b.paidCents === 0;
                const depositKey = `${b.id}:DEPOSIT`;
                const balanceKey = `${b.id}:BALANCE`;

                return (
                  <div
                    key={b.id}
                    className="border border-[#E5DAC9] bg-[#FAF6EE] p-5 sm:p-6"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div>
                        <p className="text-[11px] font-semibold tracking-wider text-[#B4520B] uppercase">
                          {b.referenceCode} ·{" "}
                          {b.bookingStatus.replaceAll("_", " ")} ·{" "}
                          {b.paymentStatus.replaceAll("_", " ")}
                        </p>
                        <h3 className="mt-1 font-editorial text-2xl font-semibold text-[#161412]">
                          {b.title}
                        </h3>
                        <p className="mt-1 text-xs text-[#59524C]">
                          Travel Dates: {b.travelDateLabel}
                        </p>
                      </div>

                      <div className="text-left sm:text-right">
                        <p className="text-xs text-[#59524C]">
                          Total: {formatMoney(b.totalCents, b.currency)}
                        </p>
                        <p className="text-xs text-emerald-800">
                          Paid: {formatMoney(b.paidCents, b.currency)}
                        </p>
                        <p className="mt-1 font-editorial text-2xl font-semibold text-[#161412]">
                          Outstanding:{" "}
                          {formatMoney(b.outstandingCents, b.currency)}
                        </p>
                      </div>
                    </div>

                    {b.canPay && (
                      <div className="mt-4 flex flex-wrap items-center justify-end gap-3 border-t border-[#E5DAC9] pt-4">
                        {depositPending &&
                          b.depositRemainingCents < b.outstandingCents && (
                            <button
                              type="button"
                              disabled={Boolean(payingBookingKey)}
                              onClick={() => handlePayBooking(b.id, "DEPOSIT")}
                              className="inline-flex items-center gap-2 border border-[#161412] bg-white px-4 py-2.5 text-xs font-semibold tracking-wider text-[#161412] uppercase hover:bg-[#161412] hover:text-[#FAF6EE] disabled:opacity-60"
                            >
                              {payingBookingKey === depositKey && (
                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              )}
                              <span>
                                Pay Deposit (
                                {formatMoney(
                                  b.depositRemainingCents,
                                  b.currency
                                )}
                                )
                              </span>
                            </button>
                          )}

                        <button
                          type="button"
                          disabled={Boolean(payingBookingKey)}
                          onClick={() => handlePayBooking(b.id, "BALANCE")}
                          className="inline-flex items-center gap-2 bg-[#D96B16] px-5 py-2.5 text-xs font-semibold tracking-wider text-white uppercase hover:bg-[#B4520B] disabled:opacity-60"
                        >
                          {payingBookingKey === balanceKey && (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          )}
                          <span>
                            {b.paidCents === 0 ? "Pay Full Amount" : "Pay Balance"}{" "}
                            ({formatMoney(b.outstandingCents, b.currency)})
                          </span>
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Section 3: Quotations */}
        {data.quotations.length > 0 && (
          <section className="space-y-4">
            <div className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-[#B4520B]" />
              <h2 className="font-editorial text-2xl font-semibold text-[#161412]">
                Your Quotations
              </h2>
            </div>

            <div className="space-y-3">
              {data.quotations.map((q) => (
                <div
                  key={q.id}
                  className="flex flex-wrap items-center justify-between gap-4 border border-[#E5DAC9] bg-[#FAF6EE] p-5"
                >
                  <div>
                    <p className="text-[11px] font-semibold tracking-wider text-[#B4520B] uppercase">
                      {q.referenceCode} · {q.status.replaceAll("_", " ")}
                    </p>
                    <h3 className="mt-1 font-editorial text-xl font-semibold text-[#161412]">
                      {q.title}
                    </h3>
                    <p className="mt-1 text-xs text-[#59524C]">
                      {q.travelDateLabel} · Valid until{" "}
                      {new Date(q.validUntil).toLocaleDateString("en-GB")}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-4">
                    {q.totalCents !== null && (
                      <p className="font-editorial text-2xl font-semibold text-[#161412]">
                        {formatMoney(q.totalCents, q.currency)}
                      </p>
                    )}
                    {q.paymentUrl ? (
                      <Link
                        href={q.paymentUrl}
                        className="bg-[#D96B16] px-4 py-2 text-xs font-semibold tracking-wider text-white uppercase hover:bg-[#B4520B]"
                      >
                        Pay Quotation
                      </Link>
                    ) : (
                      <Link
                        href="/contact"
                        className="border border-[#161412] px-4 py-2 text-xs font-semibold tracking-wider text-[#161412] uppercase"
                      >
                        Contact Reservations
                      </Link>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Section 4: Previous Payments & Receipts */}
        {data.previousPayments.length > 0 && (
          <section className="space-y-4">
            <div className="flex items-center gap-2">
              <Receipt className="h-5 w-5 text-[#B4520B]" />
              <h2 className="font-editorial text-2xl font-semibold text-[#161412]">
                Previous Payments &amp; Receipts
              </h2>
            </div>

            <div className="space-y-2.5">
              {data.previousPayments.map((p) => (
                <div
                  key={p.id}
                  className="flex flex-wrap items-center justify-between gap-3 border border-[#E5DAC9] bg-[#FAF6EE] p-4 text-xs"
                >
                  <div>
                    <p className="font-semibold text-[#161412]">
                      {p.title} · {formatMoney(p.amountCents, p.currency)}
                    </p>
                    <p className="mt-0.5 text-[#59524C]">
                      {p.provider.replaceAll("_", " ")} · Ref {p.referenceCode}
                      {p.receiptNumber ? ` · Receipt ${p.receiptNumber}` : ""}
                      {p.paidAt
                        ? ` · ${new Date(p.paidAt).toLocaleDateString("en-GB")}`
                        : ""}
                    </p>
                  </div>
                  {p.receiptUrl && (
                    <Link
                      href={p.receiptUrl}
                      className="inline-flex items-center gap-1.5 border border-[#161412] bg-white px-3 py-1.5 font-semibold text-[#161412] hover:bg-[#161412] hover:text-[#FAF6EE]"
                    >
                      <Printer className="h-3.5 w-3.5" />
                      <span>View / Print Receipt</span>
                    </Link>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Bottom CTA */}
        <div className="border border-[#E5DAC9] bg-[#FAF6EE] p-5 text-center text-xs text-[#59524C]">
          <span>Need to pay an agreed amount not listed above? </span>
          <Link
            href="/pay?mode=direct"
            className="font-semibold text-[#B4520B] underline underline-offset-2 hover:text-[#161412]"
          >
            Make a payment without a reference
          </Link>
          <span> · </span>
          <Link
            href="/contact"
            className="font-semibold text-[#161412] underline underline-offset-2"
          >
            Contact reservations
          </Link>
        </div>
      </div>
    </div>
  );
}
