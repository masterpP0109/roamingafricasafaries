"use client";

import { useCallback, useEffect, useState } from "react";
import {
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  Link2,
  Mail,
  MessageCircle,
  Plus,
  RefreshCw,
  Trash2,
  XCircle,
} from "lucide-react";
import { formatMoney, SUPPORTED_PAYMENT_CURRENCIES } from "@/lib/payment-requests";

type LineItemDraft = {
  title: string;
  description: string;
  quantity: number;
  unitPriceDollars: string;
};

type PaymentRequestRow = {
  id: string;
  referenceCode: string;
  clientName: string;
  clientEmail: string;
  clientPhone: string | null;
  title: string;
  description: string | null;
  paymentMode: string;
  currency: string;
  totalCents: number;
  amountDueCents: number;
  paidCents: number;
  refundedCents: number;
  outstandingCents: number;
  status: string;
  paymentDeadline: string | null;
  expiresAt: string | null;
  paymentUrl: string | null;
  whatsappUrl: string | null;
  createdAt: string;
  isUnallocated?: boolean;
  isDirectPayment?: boolean;
  customerSuppliedRef?: string | null;
  booking?: {
    id: string;
    referenceCode: string;
    title?: string;
  } | null;
  items: Array<{
    id: string;
    title: string;
    quantity: number;
    unitPriceCents: number;
    totalCents: number;
  }>;
  allocations: Array<{
    id: string;
    merchantReference: string;
    provider: string;
    channel: string;
    amountCents: number;
    currency: string;
    status: string;
    receiptNumber: string | null;
    paidAt: string | null;
  }>;
};

type BookingOption = {
  id: string;
  referenceCode: string;
  title: string;
  totalCents: number;
  paidCents: number;
  customer?: { email?: string; fullName?: string } | null;
};

type Kpis = {
  totalCount: number;
  activeLinksCount: number;
  totalRequestedUsdCents: number;
  totalCollectedUsdCents: number;
  totalOutstandingUsdCents: number;
  unallocatedCount?: number;
  unallocatedPaidUsdCents?: number;
};

export function PaymentRequestsPanel({
  canFinance,
}: {
  canFinance: boolean;
}) {
  const [rows, setRows] = useState<PaymentRequestRow[]>([]);
  const [kpis, setKpis] = useState<Kpis | null>(null);
  const [loading, setLoading] = useState(true);
  const [scope, setScope] = useState<"" | "unallocated">("");
  const [statusFilter, setStatusFilter] = useState("");
  const [search, setSearch] = useState("");
  const [notice, setNotice] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Allocate unallocated payment drawer state
  const [allocRowId, setAllocRowId] = useState<string | null>(null);
  const [bookingsList, setBookingsList] = useState<BookingOption[]>([]);
  const [allocBookingId, setAllocBookingId] = useState("");
  const [allocBookingRef, setAllocBookingRef] = useState("");
  const [allocQuotationRef, setAllocQuotationRef] = useState("");
  const [allocConfirmBooking, setAllocConfirmBooking] = useState(false);
  const [allocNotes, setAllocNotes] = useState("");
  const [allocBusy, setAllocBusy] = useState(false);

  // Create form state
  const [showCreate, setShowCreate] = useState(false);
  const [clientName, setClientName] = useState("");
  const [clientEmail, setClientEmail] = useState("");
  const [clientPhone, setClientPhone] = useState("");
  const [bookingRef, setBookingRef] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [serviceDateLabel, setServiceDateLabel] = useState("");
  const [notesToClient, setNotesToClient] = useState("");
  const [currency, setCurrency] = useState<string>("USD");
  const [paymentMode, setPaymentMode] = useState<
    "FULL" | "DEPOSIT" | "PARTIAL" | "BALANCE"
  >("DEPOSIT");
  const [amountDueDollars, setAmountDueDollars] = useState("500");
  const [discountDollars, setDiscountDollars] = useState("0");
  const [taxDollars, setTaxDollars] = useState("0");
  const [paymentDeadline, setPaymentDeadline] = useState("");
  const [expiresAt, setExpiresAt] = useState("");
  const [sendEmailNow, setSendEmailNow] = useState(true);
  const [items, setItems] = useState<LineItemDraft[]>([
    {
      title: "Tailored Safari & Accommodation Package",
      description: "",
      quantity: 1,
      unitPriceDollars: "2000",
    },
  ]);

  const loadRequests = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (scope) qs.set("scope", scope);
      if (statusFilter) qs.set("status", statusFilter);
      if (search.trim()) qs.set("q", search.trim());
      const res = await fetch(`/api/admin/payment-requests?${qs.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setRows(data.paymentRequests || []);
        setKpis(data.kpis || null);
      }
    } finally {
      setLoading(false);
    }
  }, [scope, statusFilter, search]);

  useEffect(() => {
    let active = true;
    const qs = new URLSearchParams();
    if (scope) qs.set("scope", scope);
    if (statusFilter) qs.set("status", statusFilter);
    if (search.trim()) qs.set("q", search.trim());
    fetch(`/api/admin/payment-requests?${qs.toString()}`)
      .then(async (res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data) return;
        setRows(data.paymentRequests || []);
        setKpis(data.kpis || null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [scope, statusFilter, search]);

  const subtotalCents = items.reduce((acc, it) => {
    const unit = Math.round((Number(it.unitPriceDollars) || 0) * 100);
    return acc + Math.max(1, it.quantity) * Math.max(0, unit);
  }, 0);
  const discountCents = Math.round((Number(discountDollars) || 0) * 100);
  const taxCents = Math.round((Number(taxDollars) || 0) * 100);
  const computedTotalCents = Math.max(0, subtotalCents - discountCents + taxCents);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setNotice(null);
    const payload = {
      clientName,
      clientEmail,
      clientPhone: clientPhone || undefined,
      bookingReference: bookingRef || undefined,
      title,
      description: description || undefined,
      serviceDateLabel: serviceDateLabel || undefined,
      notesToClient: notesToClient || undefined,
      currency,
      paymentMode,
      discountCents,
      taxCents,
      amountDueCents:
        paymentMode === "FULL"
          ? computedTotalCents
          : Math.round((Number(amountDueDollars) || 0) * 100),
      paymentDeadline: paymentDeadline || undefined,
      expiresAt: expiresAt || undefined,
      sendEmailNow,
      items: items.map((it) => ({
        title: it.title,
        description: it.description || undefined,
        quantity: Math.max(1, Number(it.quantity) || 1),
        unitPriceCents: Math.round((Number(it.unitPriceDollars) || 0) * 100),
      })),
    };

    const res = await fetch("/api/admin/payment-requests", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) {
      setNotice(data.error || "Unable to create payment link.");
      return;
    }

    setShowCreate(false);
    setClientName("");
    setClientEmail("");
    setClientPhone("");
    setTitle("");
    setDescription("");
    setNotice(
      `Created payment link ${data.paymentRequest.referenceCode}: ${data.paymentUrl}`
    );
    await loadRequests();
  }

  async function copyLink(id: string, url: string) {
    await navigator.clipboard.writeText(url);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  }

  async function sendEmail(id: string) {
    const res = await fetch(`/api/admin/payment-requests/${id}/send`, {
      method: "POST",
    });
    const data = await res.json();
    if (res.ok) {
      setNotice(`Payment link email processed (${data.emailStatus}).`);
    } else {
      setNotice(data.error || "Failed to send email.");
    }
  }

  async function recordOffline(row: PaymentRequestRow) {
    const maxDollars = (row.outstandingCents / 100).toFixed(2);
    const amtInput = window.prompt(
      `Enter verified offline payment amount in ${row.currency} (max ${maxDollars}):`,
      maxDollars
    );
    if (!amtInput) return;
    const amountCents = Math.round(Number(amtInput) * 100);
    if (!Number.isFinite(amountCents) || amountCents < 100) return;

    const ref = window.prompt("Enter Bank EFT / Cash Receipt Reference:");
    if (!ref) return;

    const res = await fetch(`/api/admin/payment-requests/${row.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "RECORD_OFFLINE_PAYMENT",
        amountCents,
        providerRef: ref,
      }),
    });
    const data = await res.json();
    if (res.ok) {
      setNotice(`Offline payment settled. Receipt: ${data.receiptNumber}`);
      await loadRequests();
    } else {
      setNotice(data.error || "Failed to record offline payment.");
    }
  }

  async function createBalanceLink(row: PaymentRequestRow) {
    const res = await fetch(`/api/admin/payment-requests/${row.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "CREATE_BALANCE_LINK" }),
    });
    const data = await res.json();
    if (res.ok) {
      setNotice(
        `Balance link created (${data.paymentRequest.referenceCode}): ${data.paymentUrl}`
      );
      await loadRequests();
    } else {
      setNotice(data.error || "Could not create balance link.");
    }
  }

  async function openAllocateDrawer(row: PaymentRequestRow) {
    if (allocRowId === row.id) {
      setAllocRowId(null);
      return;
    }
    setAllocRowId(row.id);
    setAllocBookingId("");
    setAllocBookingRef(row.customerSuppliedRef || "");
    setAllocQuotationRef("");
    setAllocConfirmBooking(false);
    setAllocNotes("");

    if (bookingsList.length === 0) {
      const res = await fetch("/api/admin/bookings");
      if (res.ok) {
        const data = await res.json();
        setBookingsList((data.bookings as BookingOption[]) || []);
      }
    }
  }

  async function submitAllocation(row: PaymentRequestRow, e: React.FormEvent) {
    e.preventDefault();
    setAllocBusy(true);
    setNotice(null);
    try {
      const res = await fetch(`/api/admin/payment-requests/${row.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "ALLOCATE_TO_BOOKING",
          ...(allocBookingId ? { bookingId: allocBookingId } : {}),
          ...(!allocBookingId && allocBookingRef.trim()
            ? { bookingReference: allocBookingRef.trim() }
            : {}),
          ...(allocQuotationRef.trim()
            ? { quotationReference: allocQuotationRef.trim() }
            : {}),
          confirmBooking: allocConfirmBooking,
          notes: allocNotes.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setNotice(data.error || "Unable to allocate payment.");
        return;
      }
      setAllocRowId(null);
      setNotice(
        data.allocatedBookingReference
          ? `Payment ${row.referenceCode} allocated to booking ${data.allocatedBookingReference}.`
          : `Payment ${row.referenceCode} allocated to quotation ${data.allocatedQuotationReference}.`
      );
      await loadRequests();
    } finally {
      setAllocBusy(false);
    }
  }

  async function cancelLink(row: PaymentRequestRow) {
    if (!window.confirm(`Cancel payment link ${row.referenceCode}?`)) return;
    const res = await fetch(`/api/admin/payment-requests/${row.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "CANCEL_LINK" }),
    });
    const data = await res.json();
    if (res.ok) {
      setNotice(`Payment link ${row.referenceCode} cancelled.`);
      await loadRequests();
    } else {
      setNotice(data.error || "Could not cancel link.");
    }
  }

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      {kpis && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <div className="border border-[#E5DAC9] bg-[#FAF6EE] p-5">
            <p className="text-[11px] font-semibold tracking-wider text-[#B4520B] uppercase">
              Active Payment Links
            </p>
            <p className="mt-1 font-editorial text-3xl font-semibold text-[#161412]">
              {kpis.activeLinksCount}{" "}
              <span className="text-sm font-normal text-[#59524C]">
                / {kpis.totalCount} total
              </span>
            </p>
          </div>
          <div className="border border-[#E5DAC9] bg-[#FAF6EE] p-5">
            <p className="text-[11px] font-semibold tracking-wider text-[#B4520B] uppercase">
              Requested (USD)
            </p>
            <p className="mt-1 font-editorial text-3xl font-semibold text-[#161412]">
              {formatMoney(kpis.totalRequestedUsdCents, "USD")}
            </p>
          </div>
          <div className="border border-[#E5DAC9] bg-[#FAF6EE] p-5">
            <p className="text-[11px] font-semibold tracking-wider text-[#B4520B] uppercase">
              Collected via Links (USD)
            </p>
            <p className="mt-1 font-editorial text-3xl font-semibold text-emerald-800">
              {formatMoney(kpis.totalCollectedUsdCents, "USD")}
            </p>
          </div>
          <div className="border border-[#E5DAC9] bg-[#FAF6EE] p-5">
            <p className="text-[11px] font-semibold tracking-wider text-[#B4520B] uppercase">
              Outstanding Balance (USD)
            </p>
            <p className="mt-1 font-editorial text-3xl font-semibold text-[#D96B16]">
              {formatMoney(kpis.totalOutstandingUsdCents, "USD")}
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              setScope((prev) => (prev === "unallocated" ? "" : "unallocated"))
            }
            className={`border p-5 text-left transition-colors ${
              scope === "unallocated"
                ? "border-[#D96B16] bg-amber-50/70"
                : (kpis.unallocatedCount ?? 0) > 0
                  ? "border-amber-400 bg-[#FAF6EE] hover:border-[#D96B16]"
                  : "border-[#E5DAC9] bg-[#FAF6EE] hover:border-[#D96B16]"
            }`}
          >
            <p className="text-[11px] font-semibold tracking-wider text-[#B4520B] uppercase">
              Unallocated Payments
            </p>
            <p className="mt-1 font-editorial text-3xl font-semibold text-[#B4520B]">
              {kpis.unallocatedCount ?? 0}
            </p>
            <p className="mt-0.5 text-[11px] text-[#59524C]">
              Paid: {formatMoney(kpis.unallocatedPaidUsdCents ?? 0, "USD")}
            </p>
          </button>
        </div>
      )}

      {/* Action Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border border-[#E5DAC9] bg-[#FAF6EE] p-4">
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex border border-[#E5DAC9] bg-white p-0.5 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setScope("")}
              className={`px-3 py-1 ${
                scope === "" ? "bg-[#161412] text-[#FAF6EE]" : "text-[#59524C]"
              }`}
            >
              All Payments &amp; Links
            </button>
            <button
              type="button"
              onClick={() => setScope("unallocated")}
              className={`px-3 py-1 ${
                scope === "unallocated"
                  ? "bg-[#D96B16] text-white"
                  : "text-[#59524C]"
              }`}
            >
              Unallocated ({kpis?.unallocatedCount ?? 0})
            </button>
          </div>
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search reference, client, title..."
            className="border border-[#E5DAC9] bg-white px-3 py-1.5 text-xs"
          />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="border border-[#E5DAC9] bg-white px-3 py-1.5 text-xs"
          >
            <option value="">All Statuses</option>
            {[
              "DRAFT",
              "PENDING",
              "AWAITING_PAYMENT",
              "PROCESSING",
              "PARTIALLY_PAID",
              "PAID",
              "FAILED",
              "EXPIRED",
              "CANCELLED",
              "REFUNDED",
            ].map((s) => (
              <option key={s} value={s}>
                {s.replaceAll("_", " ")}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => void loadRequests()}
            className="inline-flex items-center gap-1 border border-[#E5DAC9] bg-white px-3 py-1.5 text-xs font-semibold text-[#161412]"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {canFinance && (
            <button
              type="button"
              onClick={async () => {
                const res = await fetch("/api/admin/payment-requests/export");
                if (!res.ok) return;
                const blob = await res.blob();
                const url = URL.createObjectURL(blob);
                const link = document.createElement("a");
                link.href = url;
                link.download = "roaming-africa-payment-requests.csv";
                link.click();
                URL.revokeObjectURL(url);
              }}
              className="inline-flex items-center gap-1.5 border border-[#161412] bg-white px-3 py-1.5 text-xs font-semibold text-[#161412] uppercase hover:bg-[#161412] hover:text-[#FAF6EE]"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Export CSV</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setShowCreate((prev) => !prev)}
            className="inline-flex items-center gap-1.5 bg-[#D96B16] px-4 py-2 text-xs font-semibold tracking-wider text-white uppercase hover:bg-[#B4520B]"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>{showCreate ? "Close Form" : "New Payment Link"}</span>
          </button>
        </div>
      </div>

      {notice && (
        <div className="border border-[#D96B16] bg-[#FAF6EE] px-4 py-3 text-xs font-medium text-[#161412]">
          {notice}
        </div>
      )}

      {/* Create Form */}
      {showCreate && (
        <form
          onSubmit={handleCreate}
          className="space-y-5 border border-[#D96B16] bg-[#FAF6EE] p-6"
        >
          <h3 className="font-editorial text-2xl font-semibold text-[#161412]">
            Generate Standalone Custom Payment Link
          </h3>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="block text-[11px] font-semibold uppercase">
                Client Full Name *
              </label>
              <input
                required
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                className="mt-1 w-full border border-[#E5DAC9] bg-white px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold uppercase">
                Client Email *
              </label>
              <input
                required
                type="email"
                value={clientEmail}
                onChange={(e) => setClientEmail(e.target.value)}
                className="mt-1 w-full border border-[#E5DAC9] bg-white px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold uppercase">
                WhatsApp / Phone
              </label>
              <input
                value={clientPhone}
                onChange={(e) => setClientPhone(e.target.value)}
                placeholder="+263..."
                className="mt-1 w-full border border-[#E5DAC9] bg-white px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold uppercase">
                Optional Booking Ref
              </label>
              <input
                value={bookingRef}
                onChange={(e) => setBookingRef(e.target.value)}
                placeholder="RAS-B-..."
                className="mt-1 w-full border border-[#E5DAC9] bg-white px-3 py-2 text-xs"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-[11px] font-semibold uppercase">
                Payment Title / Package Name *
              </label>
              <input
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. 5-Day Bespoke Victoria Falls & Chobe Quotation"
                className="mt-1 w-full border border-[#E5DAC9] bg-white px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold uppercase">
                Travel / Service Window
              </label>
              <input
                value={serviceDateLabel}
                onChange={(e) => setServiceDateLabel(e.target.value)}
                placeholder="e.g. 12 – 17 August 2027"
                className="mt-1 w-full border border-[#E5DAC9] bg-white px-3 py-2 text-xs"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold uppercase">
              Description &amp; Notes to Client
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Summary of arranged services..."
              className="mt-1 w-full border border-[#E5DAC9] bg-white px-3 py-2 text-xs"
            />
          </div>

          {/* Line Items */}
          <div className="space-y-2 border-t border-[#E5DAC9] pt-4">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-[#161412] uppercase">
                Custom Line Items
              </p>
              <button
                type="button"
                onClick={() =>
                  setItems((prev) => [
                    ...prev,
                    {
                      title: "",
                      description: "",
                      quantity: 1,
                      unitPriceDollars: "0",
                    },
                  ])
                }
                className="inline-flex items-center gap-1 border border-[#161412] bg-white px-2.5 py-1 text-[11px] font-semibold"
              >
                <Plus className="h-3 w-3" /> Add Item
              </button>
            </div>
            {items.map((it, idx) => (
              <div
                key={idx}
                className="grid gap-2 border border-[#E5DAC9] bg-white p-3 sm:grid-cols-12"
              >
                <input
                  required
                  value={it.title}
                  onChange={(e) =>
                    setItems((prev) =>
                      prev.map((x, i) =>
                        i === idx ? { ...x, title: e.target.value } : x
                      )
                    )
                  }
                  placeholder="Line item title"
                  className="border border-[#E5DAC9] px-2.5 py-1.5 text-xs sm:col-span-5"
                />
                <input
                  value={it.description}
                  onChange={(e) =>
                    setItems((prev) =>
                      prev.map((x, i) =>
                        i === idx ? { ...x, description: e.target.value } : x
                      )
                    )
                  }
                  placeholder="Details (optional)"
                  className="border border-[#E5DAC9] px-2.5 py-1.5 text-xs sm:col-span-3"
                />
                <input
                  type="number"
                  min={1}
                  value={it.quantity}
                  onChange={(e) =>
                    setItems((prev) =>
                      prev.map((x, i) =>
                        i === idx
                          ? { ...x, quantity: Number(e.target.value) || 1 }
                          : x
                      )
                    )
                  }
                  aria-label="Quantity"
                  className="border border-[#E5DAC9] px-2.5 py-1.5 text-xs sm:col-span-1"
                />
                <input
                  type="number"
                  step="0.01"
                  min={0}
                  value={it.unitPriceDollars}
                  onChange={(e) =>
                    setItems((prev) =>
                      prev.map((x, i) =>
                        i === idx
                          ? { ...x, unitPriceDollars: e.target.value }
                          : x
                      )
                    )
                  }
                  aria-label="Unit price"
                  className="border border-[#E5DAC9] px-2.5 py-1.5 text-xs sm:col-span-2"
                />
                <button
                  type="button"
                  disabled={items.length === 1}
                  onClick={() =>
                    setItems((prev) => prev.filter((_, i) => i !== idx))
                  }
                  aria-label="Remove line item"
                  className="inline-flex items-center justify-center border border-[#E5DAC9] text-red-700 disabled:opacity-40 sm:col-span-1"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <div>
              <label className="block text-[11px] font-semibold uppercase">
                Currency
              </label>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="mt-1 w-full border border-[#E5DAC9] bg-white px-3 py-2 text-xs"
              >
                {SUPPORTED_PAYMENT_CURRENCIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-semibold uppercase">
                Discount ({currency})
              </label>
              <input
                type="number"
                step="0.01"
                min={0}
                value={discountDollars}
                onChange={(e) => setDiscountDollars(e.target.value)}
                className="mt-1 w-full border border-[#E5DAC9] bg-white px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold uppercase">
                Taxes / Fees ({currency})
              </label>
              <input
                type="number"
                step="0.01"
                min={0}
                value={taxDollars}
                onChange={(e) => setTaxDollars(e.target.value)}
                className="mt-1 w-full border border-[#E5DAC9] bg-white px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold uppercase">
                Request Mode
              </label>
              <select
                value={paymentMode}
                onChange={(e) =>
                  setPaymentMode(
                    e.target.value as "FULL" | "DEPOSIT" | "PARTIAL" | "BALANCE"
                  )
                }
                className="mt-1 w-full border border-[#E5DAC9] bg-white px-3 py-2 text-xs"
              >
                <option value="DEPOSIT">Deposit Request</option>
                <option value="PARTIAL">Partial Payment</option>
                <option value="BALANCE">Outstanding Balance</option>
                <option value="FULL">Full Payment</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-semibold uppercase">
                Amount Payable Now ({currency})
              </label>
              <input
                type="number"
                step="0.01"
                min={1}
                disabled={paymentMode === "FULL"}
                value={
                  paymentMode === "FULL"
                    ? (computedTotalCents / 100).toFixed(2)
                    : amountDueDollars
                }
                onChange={(e) => setAmountDueDollars(e.target.value)}
                className="mt-1 w-full border border-[#E5DAC9] bg-white px-3 py-2 text-xs disabled:bg-[#F3ECE0]"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-[11px] font-semibold uppercase">
                Payment Deadline
              </label>
              <input
                type="date"
                value={paymentDeadline}
                onChange={(e) => setPaymentDeadline(e.target.value)}
                className="mt-1 w-full border border-[#E5DAC9] bg-white px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold uppercase">
                Link Expiry Date
              </label>
              <input
                type="date"
                value={expiresAt}
                onChange={(e) => setExpiresAt(e.target.value)}
                className="mt-1 w-full border border-[#E5DAC9] bg-white px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold uppercase">
                Client Note (Shown on Link)
              </label>
              <input
                value={notesToClient}
                onChange={(e) => setNotesToClient(e.target.value)}
                placeholder="e.g. 30% deposit secures lodges..."
                className="mt-1 w-full border border-[#E5DAC9] bg-white px-3 py-2 text-xs"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#E5DAC9] pt-4">
            <div className="flex items-center gap-4 text-xs">
              <span className="font-semibold text-[#161412]">
                Computed Total: {formatMoney(computedTotalCents, currency)}
              </span>
              <label className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={sendEmailNow}
                  onChange={(e) => setSendEmailNow(e.target.checked)}
                />
                <span>Log &amp; dispatch email notification immediately</span>
              </label>
            </div>
            <button
              type="submit"
              className="bg-[#161412] px-6 py-2.5 text-xs font-semibold tracking-wider text-[#FAF6EE] uppercase hover:bg-[#D96B16]"
            >
              Generate Secure Payment Link
            </button>
          </div>
        </form>
      )}

      {/* Payment Requests List */}
      <div className="space-y-4">
        {rows.map((row) => (
          <div
            key={row.id}
            className="space-y-3 border border-[#E5DAC9] bg-[#FAF6EE] p-5 text-xs"
          >
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-semibold text-[#B4520B] uppercase">
                    {row.referenceCode} · {row.paymentMode} · {row.status.replaceAll("_", " ")}
                  </p>
                  {row.isUnallocated && (
                    <span className="border border-amber-300 bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-900 uppercase">
                      Unallocated — Review Required
                    </span>
                  )}
                  {row.isDirectPayment && (
                    <span className="border border-[#E5DAC9] bg-white px-2 py-0.5 text-[10px] font-semibold text-[#161412] uppercase">
                      Direct Customer Payment
                    </span>
                  )}
                  {row.booking && (
                    <span className="border border-emerald-300 bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-900 uppercase">
                      Allocated → {row.booking.referenceCode}
                    </span>
                  )}
                </div>
                <h4 className="mt-0.5 font-editorial text-2xl font-semibold text-[#161412]">
                  {row.title}
                </h4>
                <p className="text-[#59524C]">
                  Client: <strong>{row.clientName}</strong> ({row.clientEmail})
                  {row.clientPhone ? ` · ${row.clientPhone}` : ""}
                </p>
                {row.customerSuppliedRef && (
                  <p className="mt-0.5 text-[11px] font-medium text-[#B4520B]">
                    Customer entered ref (unverified): {row.customerSuppliedRef}
                  </p>
                )}
              </div>
              <div className="text-right">
                <p className="text-[#59524C]">
                  Total:{" "}
                  <strong className="text-[#161412]">
                    {formatMoney(row.totalCents, row.currency)}
                  </strong>
                </p>
                <p className="text-emerald-800">
                  Paid: <strong>{formatMoney(row.paidCents, row.currency)}</strong>
                </p>
                <p className="text-[#B4520B]">
                  Outstanding:{" "}
                  <strong>
                    {formatMoney(row.outstandingCents, row.currency)}
                  </strong>
                </p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-2 border-t border-[#E5DAC9] pt-3">
              {row.paymentUrl && (
                <>
                  <button
                    type="button"
                    onClick={() => void copyLink(row.id, row.paymentUrl!)}
                    className="inline-flex items-center gap-1 border border-[#161412] bg-white px-3 py-1.5 font-semibold text-[#161412] hover:bg-[#161412] hover:text-[#FAF6EE]"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    <span>{copiedId === row.id ? "Copied!" : "Copy Link"}</span>
                  </button>
                  <a
                    href={row.paymentUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 border border-[#E5DAC9] bg-white px-3 py-1.5 font-semibold text-[#161412]"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    <span>Open /pay</span>
                  </a>
                </>
              )}

              {row.whatsappUrl &&
                row.status !== "CANCELLED" &&
                row.status !== "PAID" && (
                  <a
                    href={row.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 border border-[#D96B16] bg-white px-3 py-1.5 font-semibold text-[#B4520B] hover:bg-[#D96B16] hover:text-white"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    <span>WhatsApp</span>
                  </a>
                )}

              {row.status !== "CANCELLED" && row.status !== "PAID" && (
                <button
                  type="button"
                  onClick={() => void sendEmail(row.id)}
                  className="inline-flex items-center gap-1 border border-[#E5DAC9] bg-white px-3 py-1.5 font-semibold text-[#161412]"
                >
                  <Mail className="h-3.5 w-3.5" />
                  <span>Send Email</span>
                </button>
              )}

              {canFinance && row.outstandingCents > 0 && row.status !== "CANCELLED" && (
                <button
                  type="button"
                  onClick={() => void recordOffline(row)}
                  className="inline-flex items-center gap-1 bg-[#161412] px-3 py-1.5 font-semibold text-[#FAF6EE] hover:bg-[#D96B16]"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>Record Offline Payment</span>
                </button>
              )}

              {row.status === "PARTIALLY_PAID" && row.outstandingCents > 0 && (
                <button
                  type="button"
                  onClick={() => void createBalanceLink(row)}
                  className="inline-flex items-center gap-1 bg-[#D96B16] px-3 py-1.5 font-semibold text-white hover:bg-[#B4520B]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Generate Balance Link</span>
                </button>
              )}

              {canFinance && !row.booking && row.status !== "CANCELLED" && (
                <button
                  type="button"
                  onClick={() => void openAllocateDrawer(row)}
                  className="inline-flex items-center gap-1 border border-[#D96B16] bg-white px-3 py-1.5 font-semibold text-[#B4520B] hover:bg-[#D96B16] hover:text-white"
                >
                  <Link2 className="h-3.5 w-3.5" />
                  <span>
                    {allocRowId === row.id ? "Close Allocation" : "Allocate to Booking"}
                  </span>
                </button>
              )}

              {row.paidCents === 0 && row.status !== "CANCELLED" && (
                <button
                  type="button"
                  onClick={() => void cancelLink(row)}
                  className="inline-flex items-center gap-1 border border-red-300 bg-white px-3 py-1.5 font-semibold text-red-700 hover:bg-red-50"
                >
                  <XCircle className="h-3.5 w-3.5" />
                  <span>Cancel Link</span>
                </button>
              )}
            </div>

            {/* Inline Allocation Form */}
            {allocRowId === row.id && (
              <form
                onSubmit={(e) => void submitAllocation(row, e)}
                className="space-y-3 border border-[#D96B16] bg-white p-4"
              >
                <p className="text-xs font-semibold text-[#161412]">
                  Allocate {row.referenceCode} to an Existing Booking or Quotation
                </p>
                <div className="grid gap-3 sm:grid-cols-3">
                  <div>
                    <label className="block text-[10px] font-semibold text-[#59524C] uppercase">
                      Select Booking
                    </label>
                    <select
                      value={allocBookingId}
                      onChange={(e) => setAllocBookingId(e.target.value)}
                      className="mt-1 w-full border border-[#E5DAC9] px-2.5 py-1.5 text-xs"
                    >
                      <option value="">-- Choose booking or enter ref --</option>
                      {[...bookingsList]
                        .sort((a, b) => {
                          const am =
                            a.customer?.email?.toLowerCase() ===
                            row.clientEmail.toLowerCase()
                              ? 0
                              : 1;
                          const bm =
                            b.customer?.email?.toLowerCase() ===
                            row.clientEmail.toLowerCase()
                              ? 0
                              : 1;
                          return am - bm;
                        })
                        .map((b) => {
                          const isMatch =
                            b.customer?.email?.toLowerCase() ===
                            row.clientEmail.toLowerCase();
                          return (
                            <option key={b.id} value={b.id}>
                              {isMatch ? "[Email Match] " : ""}
                              {b.referenceCode} — {b.title}
                            </option>
                          );
                        })}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold text-[#59524C] uppercase">
                      Or Booking Ref
                    </label>
                    <input
                      value={allocBookingRef}
                      onChange={(e) => setAllocBookingRef(e.target.value)}
                      disabled={Boolean(allocBookingId)}
                      placeholder="RAS-B-..."
                      className="mt-1 w-full border border-[#E5DAC9] px-2.5 py-1.5 text-xs disabled:bg-[#F3ECE0]"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold text-[#59524C] uppercase">
                      Optional Quotation Ref
                    </label>
                    <input
                      value={allocQuotationRef}
                      onChange={(e) => setAllocQuotationRef(e.target.value)}
                      placeholder="RAS-Q-..."
                      className="mt-1 w-full border border-[#E5DAC9] px-2.5 py-1.5 text-xs"
                    />
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <input
                    value={allocNotes}
                    onChange={(e) => setAllocNotes(e.target.value)}
                    placeholder="Reconciliation / allocation note (optional)"
                    className="border border-[#E5DAC9] px-2.5 py-1.5 text-xs"
                  />
                  <label className="inline-flex items-center gap-2 text-xs text-[#161412]">
                    <input
                      type="checkbox"
                      checked={allocConfirmBooking}
                      onChange={(e) => setAllocConfirmBooking(e.target.checked)}
                    />
                    <span>Also mark booking as Confirmed</span>
                  </label>
                </div>

                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setAllocRowId(null)}
                    className="border border-[#E5DAC9] px-3 py-1.5 text-xs font-semibold text-[#59524C]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={allocBusy}
                    className="bg-[#161412] px-4 py-1.5 text-xs font-semibold text-[#FAF6EE] hover:bg-[#D96B16] disabled:opacity-60"
                  >
                    {allocBusy ? "Allocating..." : "Confirm Allocation"}
                  </button>
                </div>
              </form>
            )}

            {/* Transaction Ledger */}
            {row.allocations.length > 0 && (
              <div className="space-y-1 border-t border-[#E5DAC9] pt-2.5">
                <p className="text-[10px] font-semibold tracking-wider text-[#59524C] uppercase">
                  Transaction History
                </p>
                {row.allocations.map((a) => (
                  <div
                    key={a.id}
                    className="flex flex-wrap items-center justify-between gap-2 bg-white px-3 py-2 border border-[#E5DAC9]"
                  >
                    <span>
                      <strong>{a.merchantReference}</strong> · {a.provider} (
                      {a.channel}) · {a.status}
                      {a.receiptNumber ? ` · Receipt: ${a.receiptNumber}` : ""}
                    </span>
                    <span className="font-semibold text-[#161412]">
                      {formatMoney(a.amountCents, a.currency)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
