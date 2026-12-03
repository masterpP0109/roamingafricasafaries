"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  Building2,
  CheckCircle2,
  Clock,
  CreditCard,
  Loader2,
  Lock,
  MessageCircle,
  Printer,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";
import { BRAND, buildWhatsAppUrl } from "@/lib/brand";
import { formatMoney } from "@/lib/payment-requests";
import { PAYNOW_BUTTON_IMAGE_URL } from "@/lib/payments/paynow-link";
import { BrandMark } from "@/components/ui/BrandMark";
import { TurnstileWidget } from "@/components/security/TurnstileWidget";

type GatewayMethod = {
  provider: "DPO_PAY" | "PAYNOW" | "PESEPAY" | "ZB_SMILE_PAY" | "BANK_TRANSFER";
  displayName: string;
  description: string;
  configured: boolean;
};

type PaymentAllocationView = {
  id: string;
  merchantReference: string;
  provider: string;
  channel: string;
  amountCents: number;
  currency: string;
  status: string;
  instructions: string | null;
  redirectUrl?: string | null;
  receiptNumber: string | null;
  paidAt: string | null;
};

type PaymentRequestPayload = {
  referenceCode: string;
  clientName: string;
  clientEmailMasked: string;
  title: string;
  description: string | null;
  serviceDateLabel: string | null;
  notesToClient: string | null;
  paymentMode: string;
  currency: string;
  subtotalCents: number;
  discountCents: number;
  taxCents: number;
  totalCents: number;
  paidCents: number;
  refundedCents: number;
  outstandingCents: number;
  payableNowCents: number;
  canPay: boolean;
  disabledReason: string | null;
  status: string;
  paymentDeadline: string | null;
  expiresAt: string | null;
  isUnallocated?: boolean;
  isDirectPayment?: boolean;
  bookingReference?: string | null;
  items: Array<{
    id: string;
    title: string;
    description: string | null;
    quantity: number;
    unitPriceCents: number;
    totalCents: number;
  }>;
  allocations: PaymentAllocationView[];
};

const STATUS_BADGE_MAP: Record<string, string> = {
  PAID: "bg-emerald-900/10 text-emerald-900 border-emerald-700/30",
  PARTIALLY_PAID: "bg-[#EA7D19]/15 text-[#B4520B] border-[#EA7D19]/40",
  AWAITING_PAYMENT: "bg-amber-50 text-[#B4520B] border-[#EA7D19]/40",
  PROCESSING: "bg-amber-50 text-[#B4520B] border-[#EA7D19]/40",
  PENDING: "bg-[#FAF6EE] text-[#161412] border-[#E5DAC9]",
  CANCELLED: "bg-red-50 text-red-800 border-red-200",
  EXPIRED: "bg-red-50 text-red-800 border-red-200",
  FAILED: "bg-red-50 text-red-800 border-red-200",
};

export function PublicPaymentClient({
  token,
  returnedFromGateway,
  returnedRef,
  returnedTransToken,
}: {
  token: string;
  returnedFromGateway: boolean;
  returnedRef?: string;
  returnedTransToken?: string;
}) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<PaymentRequestPayload | null>(null);
  const [gateways, setGateways] = useState<GatewayMethod[]>([]);
  const [selectedProvider, setSelectedProvider] = useState<string>("");
  const [submitting, setSubmitting] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [verifyMessage, setVerifyMessage] = useState<string | null>(null);
  const [manualInstructions, setManualInstructions] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  const [turnstileResetKey, setTurnstileResetKey] = useState(0);
  const [idempotencyKey, setIdempotencyKey] = useState<string>(() =>
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `pay-${Date.now()}-${Math.random().toString(36).slice(2)}`
  );

  const loadRequest = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/pay/${encodeURIComponent(token)}`, {
        cache: "no-store",
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Unable to load payment request.");
        return;
      }
      setData(json.paymentRequest);
      setGateways(json.gateways || []);

      const firstConfigured =
        (json.gateways as GatewayMethod[])?.find(
          (g) => g.configured && g.provider !== "BANK_TRANSFER"
        ) || (json.gateways as GatewayMethod[])?.find((g) => g.configured);
      setSelectedProvider((prev) => prev || firstConfigured?.provider || "BANK_TRANSFER");

      const pendingBank = (
        json.paymentRequest?.allocations as PaymentAllocationView[]
      )?.find(
        (a) =>
          a.provider === "BANK_TRANSFER" &&
          a.status === "PENDING" &&
          a.instructions
      );
      if (pendingBank?.instructions) {
        setManualInstructions(pendingBank.instructions);
      }
    } catch {
      setError("Network error while loading your secure payment link.");
    } finally {
      setLoading(false);
    }
  }, [token]);

  const verifyServerStatus = useCallback(
    async (merchantReference?: string, transToken?: string) => {
      setVerifying(true);
      setVerifyMessage(null);
      try {
        const res = await fetch(`/api/pay/${encodeURIComponent(token)}/verify`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ merchantReference, transToken }),
        });
        const json = await res.json();
        if (json.verified) {
          setVerifyMessage(
            `Payment verified by gateway (${json.receiptNumber || "Receipt issued"}).`
          );
          await loadRequest();
        } else {
          setVerifyMessage(
            json.message ||
              "Payment is awaiting final gateway confirmation. Refresh shortly or contact our Victoria Falls reservations team."
          );
        }
      } catch {
        setVerifyMessage("Could not reach gateway verification right now.");
      } finally {
        setVerifying(false);
      }
    },
    [token, loadRequest]
  );

  useEffect(() => {
    let active = true;
    fetch(`/api/pay/${encodeURIComponent(token)}`, { cache: "no-store" })
      .then(async (res) => ({ ok: res.ok, json: await res.json() }))
      .then(({ ok, json }) => {
        if (!active) return;
        if (!ok) {
          setError(json.error || "Unable to load payment request.");
          return;
        }
        setError(null);
        setData(json.paymentRequest);
        setGateways(json.gateways || []);

        const firstConfigured =
          (json.gateways as GatewayMethod[])?.find(
            (g) => g.configured && g.provider !== "BANK_TRANSFER"
          ) || (json.gateways as GatewayMethod[])?.find((g) => g.configured);
        setSelectedProvider((prev) => prev || firstConfigured?.provider || "BANK_TRANSFER");

        const pendingBank = (
          json.paymentRequest?.allocations as PaymentAllocationView[]
        )?.find(
          (a) =>
            a.provider === "BANK_TRANSFER" &&
            a.status === "PENDING" &&
            a.instructions
        );
        if (pendingBank?.instructions) {
          setManualInstructions(pendingBank.instructions);
        }
      })
      .catch(() => {
        if (active) {
          setError("Network error while loading your secure payment link.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [token]);

  useEffect(() => {
    if (!returnedFromGateway) return;
    let active = true;
    fetch(`/api/pay/${encodeURIComponent(token)}/verify`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        merchantReference: returnedRef,
        transToken: returnedTransToken,
      }),
    })
      .then(async (res) => res.json())
      .then(async (json) => {
        if (!active) return;
        if (json.verified) {
          setVerifyMessage(
            `Payment verified by gateway (${json.receiptNumber || "Receipt issued"}).`
          );
          await loadRequest();
        } else {
          setVerifyMessage(
            json.message ||
              "Payment is awaiting final gateway confirmation. Refresh shortly or contact our Victoria Falls reservations team."
          );
        }
      })
      .catch(() => {
        if (active) {
          setVerifyMessage("Could not reach gateway verification right now.");
        }
      });
    return () => {
      active = false;
    };
  }, [returnedFromGateway, returnedRef, returnedTransToken, token, loadRequest]);

  async function handleInitiatePayment() {
    if (!selectedProvider) return;
    if (!turnstileToken) {
      setActionError("Please complete the security verification check before proceeding.");
      return;
    }
    setSubmitting(true);
    setActionError(null);
    try {
      const res = await fetch(`/api/pay/${encodeURIComponent(token)}/initiate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          provider: selectedProvider,
          idempotencyKey,
          turnstileToken,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setActionError(json.error || "Unable to initiate payment.");
        // Rotate idempotency key on rejected attempt so user can pick another method
        setIdempotencyKey(`pay-${Date.now()}-${Math.random().toString(36).slice(2)}`);
        setTurnstileResetKey((k) => k + 1);
        return;
      }

      if (json.redirectUrl) {
        window.location.href = json.redirectUrl;
        return;
      }

      if (json.instructions) {
        setManualInstructions(json.instructions);
        setTurnstileResetKey((k) => k + 1);
        await loadRequest();
      }
    } catch {
      setActionError("Network error while initiating payment.");
      setTurnstileResetKey((k) => k + 1);
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-[#F3ECE0] px-4">
        <div className="flex items-center gap-3 text-sm text-[#59524C]">
          <Loader2 className="h-5 w-5 animate-spin text-[#D96B16]" />
          <span>Loading your secure Roaming Africa payment request...</span>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-[#F3ECE0] px-4 py-16">
        <div className="mx-auto max-w-xl border border-[#E5DAC9] bg-[#FAF6EE] p-8 text-center">
          <div className="mb-6 flex justify-center">
            <BrandMark variant="light" size="md" />
          </div>
          <AlertCircle className="mx-auto h-10 w-10 text-[#B4520B]" />
          <h1 className="mt-4 font-editorial text-3xl font-semibold text-[#161412]">
            Payment Link Unavailable
          </h1>
          <p className="mt-2 text-sm text-[#59524C]">
            {error || "This secure payment link could not be found."}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/contact"
              className="bg-[#161412] px-5 py-2.5 text-xs font-semibold tracking-wider text-[#FAF6EE] uppercase"
            >
              Contact Victoria Falls Desk
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const verifiedAllocations = data.allocations.filter(
    (a) => a.status === "VERIFIED" && a.receiptNumber
  );
  const pendingPaynowAllocation = data.allocations.find(
    (a) =>
      a.provider === "PAYNOW" &&
      (a.status === "INITIATED" || a.status === "PENDING") &&
      a.redirectUrl
  );

  const waSupportUrl = buildWhatsAppUrl(
    `Hello Roaming Africa Safaris, I have a question regarding payment request ${data.referenceCode} (${data.title}).`
  );

  return (
    <div className="min-h-screen bg-[#F3ECE0] text-[#231F1C]">
      {/* Dedicated Distraction-Free Payment Header */}
      <header className="border-b border-[#E5DAC9] bg-[#FAF6EE]">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <Link href="/" aria-label="Roaming Africa Safaris">
            <BrandMark variant="light" size="sm" />
          </Link>
          <div className="flex items-center gap-2 border border-[#E5DAC9] bg-white px-3 py-1.5 text-xs font-medium text-[#161412]">
            <Lock className="h-3.5 w-3.5 text-[#D96B16]" />
            <span>Server-Verified Payment</span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        {returnedFromGateway && (
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border border-[#D96B16] bg-[#FAF6EE] p-4">
            <div className="flex items-center gap-2.5 text-sm text-[#161412]">
              {verifying ? (
                <Loader2 className="h-4 w-4 animate-spin text-[#D96B16]" />
              ) : (
                <ShieldCheck className="h-5 w-5 text-[#D96B16]" />
              )}
              <span>
                {verifying
                  ? "Verifying payment status directly with the gateway..."
                  : verifyMessage || "Returned from payment gateway."}
              </span>
            </div>
            <button
              type="button"
              onClick={() => void verifyServerStatus(returnedRef, returnedTransToken)}
              disabled={verifying}
              className="inline-flex items-center gap-1.5 border border-[#161412] bg-white px-3 py-1.5 text-xs font-semibold text-[#161412] hover:bg-[#161412] hover:text-[#FAF6EE]"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Re-check Status</span>
            </button>
          </div>
        )}

        <div className="grid gap-8 lg:grid-cols-12">
          {/* Left: Invoice & Line Items */}
          <div className="space-y-6 lg:col-span-7">
            <div className="border border-[#E5DAC9] bg-[#FAF6EE] p-6 sm:p-8">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold tracking-[0.2em] text-[#B4520B] uppercase">
                    Reference · {data.referenceCode}
                  </p>
                  <h1 className="mt-1 font-editorial text-3xl font-semibold text-[#161412] sm:text-4xl">
                    {data.title}
                  </h1>
                </div>
                <span
                  className={`border px-3 py-1 text-[11px] font-semibold tracking-wider uppercase ${
                    STATUS_BADGE_MAP[data.status] ||
                    "border-[#E5DAC9] bg-white text-[#161412]"
                  }`}
                >
                  {data.status.replaceAll("_", " ")}
                </span>
              </div>

              <div className="mt-4 grid gap-3 border-y border-[#E5DAC9] py-4 text-xs sm:grid-cols-2">
                <div>
                  <span className="text-[#59524C]">Prepared for: </span>
                  <strong className="text-[#161412]">{data.clientName}</strong>
                  <span className="block text-[#59524C]">{data.clientEmailMasked}</span>
                </div>
                <div>
                  {data.serviceDateLabel && (
                    <p>
                      <span className="text-[#59524C]">Travel / Service Window: </span>
                      <strong className="text-[#161412]">
                        {data.serviceDateLabel}
                      </strong>
                    </p>
                  )}
                  {data.paymentDeadline && (
                    <p className="mt-0.5 inline-flex items-center gap-1 text-[#B4520B]">
                      <Clock className="h-3.5 w-3.5" />
                      <span>
                        Payment Deadline:{" "}
                        {new Date(data.paymentDeadline).toLocaleDateString("en-GB", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </span>
                    </p>
                  )}
                </div>
              </div>

              {data.description && (
                <p className="mt-4 text-sm leading-relaxed text-[#59524C]">
                  {data.description}
                </p>
              )}

              {data.isUnallocated && (
                <div className="mt-4 border-l-2 border-[#D96B16] bg-white px-4 py-3 text-xs leading-relaxed text-[#59524C]">
                  Once completed, our Victoria Falls reservations team will apply
                  this payment to your booking and send your confirmation.
                </div>
              )}

              {/* Line Items Table */}
              <div className="mt-6">
                <h2 className="text-xs font-semibold tracking-[0.2em] text-[#161412] uppercase">
                  Itemised Summary ({data.currency})
                </h2>
                <div className="mt-3 divide-y divide-[#E5DAC9] border border-[#E5DAC9] bg-white">
                  {data.items.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-start justify-between gap-4 p-4 text-sm"
                    >
                      <div>
                        <p className="font-semibold text-[#161412]">{item.title}</p>
                        {item.description && (
                          <p className="mt-0.5 text-xs text-[#59524C]">
                            {item.description}
                          </p>
                        )}
                        <p className="mt-1 text-[11px] text-[#59524C]">
                          Qty {item.quantity} ×{" "}
                          {formatMoney(item.unitPriceCents, data.currency)}
                        </p>
                      </div>
                      <p className="shrink-0 font-semibold text-[#161412]">
                        {formatMoney(item.totalCents, data.currency)}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {data.notesToClient && (
                <div className="mt-5 border-l-2 border-[#D96B16] bg-white p-4 text-xs leading-relaxed text-[#59524C]">
                  <strong className="text-[#161412]">Specialist Note: </strong>
                  {data.notesToClient}
                </div>
              )}
            </div>

            {/* Verified Receipts */}
            {verifiedAllocations.length > 0 && (
              <div className="border border-[#E5DAC9] bg-[#FAF6EE] p-6">
                <h2 className="font-editorial text-2xl font-semibold text-[#161412]">
                  Verified Payment Receipts
                </h2>
                <div className="mt-4 space-y-3">
                  {verifiedAllocations.map((a) => (
                    <div
                      key={a.id}
                      className="flex flex-wrap items-center justify-between gap-3 border border-[#E5DAC9] bg-white p-4 text-xs"
                    >
                      <div>
                        <p className="font-semibold text-[#161412]">
                          {a.receiptNumber} ·{" "}
                          {formatMoney(a.amountCents, a.currency)}
                        </p>
                        <p className="text-[#59524C]">
                          {a.provider.replaceAll("_", " ")} ·{" "}
                          {a.paidAt
                            ? new Date(a.paidAt).toLocaleDateString("en-GB")
                            : "Verified"}
                        </p>
                      </div>
                      <Link
                        href={`/pay/${encodeURIComponent(token)}/receipt/${encodeURIComponent(a.receiptNumber || "")}`}
                        className="inline-flex items-center gap-1.5 border border-[#161412] px-3 py-1.5 font-semibold text-[#161412] hover:bg-[#161412] hover:text-[#FAF6EE]"
                      >
                        <Printer className="h-3.5 w-3.5" />
                        <span>View / Print Receipt</span>
                      </Link>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right: Totals & Payment Method */}
          <div className="space-y-6 lg:col-span-5">
            <div className="border border-[#EA7D19]/70 bg-[#FAF6EE] p-6">
              <p className="text-xs font-semibold tracking-[0.2em] text-[#B4520B] uppercase">
                Payment Summary
              </p>

              <dl className="mt-4 space-y-2.5 text-sm">
                <div className="flex justify-between text-[#59524C]">
                  <dt>Subtotal</dt>
                  <dd>{formatMoney(data.subtotalCents, data.currency)}</dd>
                </div>
                {data.discountCents > 0 && (
                  <div className="flex justify-between text-emerald-800">
                    <dt>Approved Discount</dt>
                    <dd>-{formatMoney(data.discountCents, data.currency)}</dd>
                  </div>
                )}
                {data.taxCents > 0 && (
                  <div className="flex justify-between text-[#59524C]">
                    <dt>Taxes / Statutory Charges</dt>
                    <dd>{formatMoney(data.taxCents, data.currency)}</dd>
                  </div>
                )}
                <div className="flex justify-between border-t border-[#E5DAC9] pt-2.5 font-semibold text-[#161412]">
                  <dt>Total Booking Amount</dt>
                  <dd>{formatMoney(data.totalCents, data.currency)}</dd>
                </div>
                <div className="flex justify-between text-[#59524C]">
                  <dt>Amount Already Paid</dt>
                  <dd>{formatMoney(data.paidCents, data.currency)}</dd>
                </div>
                <div className="flex justify-between text-[#59524C]">
                  <dt>Outstanding Balance</dt>
                  <dd>{formatMoney(data.outstandingCents, data.currency)}</dd>
                </div>
              </dl>

              <div className="mt-4 border-t border-[#E5DAC9] pt-4">
                <p className="text-[11px] font-semibold tracking-wider text-[#B4520B] uppercase">
                  Amount Payable Now ({data.paymentMode})
                </p>
                <p className="mt-1 font-editorial text-4xl font-semibold text-[#161412]">
                  {formatMoney(data.payableNowCents, data.currency)}
                </p>
              </div>

              {!data.canPay ? (
                <div className="mt-5 border border-[#E5DAC9] bg-white p-4 text-xs text-[#59524C]">
                  <div className="flex items-center gap-2 font-semibold text-[#161412]">
                    {data.status === "PAID" ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-700" />
                    ) : (
                      <AlertCircle className="h-4 w-4 text-[#B4520B]" />
                    )}
                    <span>{data.disabledReason}</span>
                  </div>
                </div>
              ) : (
                <div className="mt-6 space-y-4">
                  <p className="text-xs font-semibold tracking-wider text-[#161412] uppercase">
                    Select Payment Method
                  </p>
                  <div className="space-y-2.5">
                    {gateways
                      .filter((g) => g.configured)
                      .map((g) => {
                      const isSelected = selectedProvider === g.provider;
                      return (
                        <label
                          key={g.provider}
                          className={`block cursor-pointer border p-3.5 transition-colors ${
                            isSelected
                              ? "border-[#D96B16] bg-white ring-1 ring-[#D96B16]"
                              : "border-[#E5DAC9] bg-white hover:border-[#D96B16]"
                          }`}
                        >
                          <div className="flex items-start gap-3">
                            <input
                              type="radio"
                              name="paymentProvider"
                              value={g.provider}
                              checked={isSelected}
                              onChange={() => setSelectedProvider(g.provider)}
                              className="mt-1 accent-[#D96B16]"
                            />
                            <div className="flex-1">
                              <div className="flex items-center justify-between gap-2">
                                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#161412]">
                                  {g.provider === "BANK_TRANSFER" ? (
                                    <Building2 className="h-3.5 w-3.5 text-[#D96B16]" />
                                  ) : (
                                    <CreditCard className="h-3.5 w-3.5 text-[#D96B16]" />
                                  )}
                                  {g.displayName}
                                </span>
                              </div>
                              <p className="mt-1 text-[11px] text-[#59524C]">
                                {g.description}
                              </p>
                              {g.provider === "PAYNOW" && (
                                <div className="mt-2">
                                  {/* eslint-disable-next-line @next/next/no-img-element */}
                                  <img
                                    src={PAYNOW_BUTTON_IMAGE_URL}
                                    alt="Pay Now with Paynow"
                                    className="h-8 w-auto border-0"
                                  />
                                </div>
                              )}
                            </div>
                          </div>
                        </label>
                      );
                    })}
                  </div>

                  <TurnstileWidget
                    action="payment_initiate"
                    onToken={setTurnstileToken}
                    resetKey={turnstileResetKey}
                  />

                  {actionError && (
                    <p className="text-xs font-medium text-red-700">
                      {actionError}
                    </p>
                  )}

                  <button
                    type="button"
                    onClick={handleInitiatePayment}
                    disabled={submitting || !selectedProvider}
                    className="inline-flex w-full items-center justify-center gap-2 bg-[#D96B16] px-6 py-3.5 text-xs font-semibold tracking-[0.18em] text-white uppercase transition-colors hover:bg-[#B4520B] disabled:opacity-50"
                  >
                    {submitting ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Lock className="h-4 w-4" />
                    )}
                    <span>
                      {selectedProvider === "BANK_TRANSFER"
                        ? `Generate Bank Transfer Instructions (${formatMoney(data.payableNowCents, data.currency)})`
                        : `Proceed to Secure Checkout (${formatMoney(data.payableNowCents, data.currency)})`}
                    </span>
                  </button>
                </div>
              )}

              {pendingPaynowAllocation?.redirectUrl && data.canPay && (
                <div className="mt-5 border border-[#D96B16] bg-white p-4 text-xs">
                  <p className="font-semibold tracking-wider text-[#B4520B] uppercase">
                    Resume Paynow Payment ({pendingPaynowAllocation.merchantReference})
                  </p>
                  <p className="mt-1.5 text-[#59524C]">
                    Complete your pre-filled Paynow Zimbabwe checkout directly via the button below:
                  </p>
                  <div className="mt-3">
                    <a
                      href={pendingPaynowAllocation.redirectUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Pay Now with Paynow"
                      className="inline-block transition-opacity hover:opacity-90"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={PAYNOW_BUTTON_IMAGE_URL}
                        alt="Pay Now with Paynow"
                        className="h-auto border-0"
                      />
                    </a>
                  </div>
                </div>
              )}

              {manualInstructions && (
                <div className="mt-5 border border-[#D96B16] bg-white p-4 text-xs">
                  <p className="font-semibold tracking-wider text-[#B4520B] uppercase">
                    EFT / Bank Transfer Instructions
                  </p>
                  <pre className="mt-2 whitespace-pre-wrap font-sans leading-relaxed text-[#231F1C]">
                    {manualInstructions}
                  </pre>
                </div>
              )}

              <div className="mt-6 border-t border-[#E5DAC9] pt-4 text-[11px] text-[#59524C]">
                <p>
                  Payment amounts and currency are locked server-side. Card
                  details are never collected or stored on Roaming Africa
                  servers.
                </p>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                  <span>{BRAND.email}</span>
                  <a
                    href={waSupportUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-[#B4520B] hover:underline"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    <span>WhatsApp Support</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
