"use client";

import { useMemo, useState } from "react";
import { Check, Copy, Edit3, ShieldAlert } from "lucide-react";
import {
  formatExperiencePriceDisplay,
  formatUsd,
  formatUsdWithPrefix,
} from "@/lib/money";

export type AdminExperienceRow = {
  id: string;
  slug: string;
  title: string;
  category: "AIR" | "LAND" | "WATER";
  bookingMode: "ASSISTED" | "INSTANT";
  status: string;
  verificationStatus: string;
  pricingApprovalStatus: "PENDING_APPROVAL" | "APPROVED" | "NEEDS_REVISION" | "EXPIRED";
  pricingApprovedAt?: string | null;
  pricingApprovedBy?: string | null;
  pricingApprovalNotes?: string | null;
  supplierId?: string | null;
  supplierProductCode?: string | null;
  operatorName?: string | null;
  sourceUrl?: string | null;
  currency: string;
  priceCents: number | null;
  rackRateCents: number | null;
  approvedSellingPriceCents: number | null;
  supplierNetCents?: number | null;
  priceDisplayMode: "FIXED" | "FROM" | "RANGE" | "ON_REQUEST";
  priceRangeMaxCents: number | null;
  pricingModel: "PER_PERSON" | "PER_GROUP" | "PER_VEHICLE" | "PER_BOAT";
  minGroupSize: number;
  statutoryFeeCents: number;
  compulsoryFeesConfirmed: boolean;
  feeBreakdownNote?: string | null;
  optionalChargesNote?: string | null;
  pricingNote?: string | null;
  residencyPricing?: Array<{
    tier: "ZIMBABWEAN" | "SADC" | "INTERNATIONAL";
    label: string;
    feeCents: number;
    confirmed: boolean;
    note: string;
  }> | null;
  promoPriceCents?: number | null;
  promoValidFrom?: string | null;
  promoValidTo?: string | null;
  promoLabel?: string | null;
  rateValidFrom?: string | null;
  rateValidTo?: string | null;
  pricingVerifiedAt?: string | null;
  internalNotes?: string | null;
  supplier?: { id: string; name: string; websiteUrl?: string | null } | null;
  ageBands?: Array<{
    id?: string;
    label: string;
    minAge: number;
    maxAge: number;
    percentOfAdult: number;
    fixedPriceCents?: number | null;
    requiresConfirmation: boolean;
    note?: string | null;
  }>;
};

type Props = {
  experiences: AdminExperienceRow[];
  canEdit: boolean;
  isFinanceOrAdmin: boolean;
  onRefresh: () => void;
  onNotice: (msg: string) => void;
};

function centsToDollarsInput(cents: number | null | undefined): string {
  if (cents === null || cents === undefined) return "";
  return (cents / 100).toFixed(cents % 100 === 0 ? 0 : 2);
}

function dollarsInputToCents(val: string): number | null {
  const trimmed = val.trim();
  if (!trimmed) return null;
  const num = Number(trimmed);
  if (!Number.isFinite(num) || num < 0) return null;
  return Math.round(num * 100);
}

function isoToDateInput(iso: string | null | undefined): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toISOString().slice(0, 10);
}

export function ExperiencesPricingAdminPanel({
  experiences,
  canEdit,
  isFinanceOrAdmin,
  onRefresh,
  onNotice,
}: Props) {
  const [filter, setFilter] = useState<"ALL" | "PENDING_APPROVAL" | "APPROVED" | "FEES_TBC">("ALL");
  const [search, setSearch] = useState("");
  const [copiedChecklist, setCopiedChecklist] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Form fields for active editor
  const [title, setTitle] = useState("");
  const [operatorName, setOperatorName] = useState("");
  const [supplierProductCode, setSupplierProductCode] = useState("");
  const [sourceUrl, setSourceUrl] = useState("");
  const [currency, setCurrency] = useState("USD");
  const [rackRateStr, setRackRateStr] = useState("");
  const [priceStr, setPriceStr] = useState("");
  const [sellingPriceStr, setSellingPriceStr] = useState("");
  const [netRateStr, setNetRateStr] = useState("");
  const [priceDisplayMode, setPriceDisplayMode] = useState<
    "FIXED" | "FROM" | "RANGE" | "ON_REQUEST"
  >("FIXED");
  const [rangeMaxStr, setRangeMaxStr] = useState("");
  const [pricingModel, setPricingModel] = useState<
    "PER_PERSON" | "PER_GROUP" | "PER_VEHICLE" | "PER_BOAT"
  >("PER_PERSON");
  const [minGroupSize, setMinGroupSize] = useState("1");
  const [feeStr, setFeeStr] = useState("0");
  const [compulsoryFeesConfirmed, setCompulsoryFeesConfirmed] = useState(false);
  const [feeBreakdownNote, setFeeBreakdownNote] = useState("");
  const [optionalChargesNote, setOptionalChargesNote] = useState("");
  const [promoPriceStr, setPromoPriceStr] = useState("");
  const [promoValidFrom, setPromoValidFrom] = useState("");
  const [promoValidTo, setPromoValidTo] = useState("");
  const [promoLabel, setPromoLabel] = useState("");
  const [rateValidFrom, setRateValidFrom] = useState("");
  const [rateValidTo, setRateValidTo] = useState("");
  const [pricingApprovalStatus, setPricingApprovalStatus] = useState<
    "PENDING_APPROVAL" | "APPROVED" | "NEEDS_REVISION" | "EXPIRED"
  >("PENDING_APPROVAL");
  const [bookingMode, setBookingMode] = useState<"ASSISTED" | "INSTANT">("ASSISTED");
  const [verificationStatus, setVerificationStatus] = useState("NEEDS_OPERATOR_CONFIRMATION");
  const [internalNotes, setInternalNotes] = useState("");

  const approvedCount = useMemo(
    () => experiences.filter((e) => e.pricingApprovalStatus === "APPROVED").length,
    [experiences]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return experiences.filter((e) => {
      if (filter === "PENDING_APPROVAL" && e.pricingApprovalStatus !== "PENDING_APPROVAL")
        return false;
      if (filter === "APPROVED" && e.pricingApprovalStatus !== "APPROVED") return false;
      if (filter === "FEES_TBC" && e.compulsoryFeesConfirmed) return false;
      if (q) {
        const hay = `${e.title} ${e.operatorName || ""} ${e.supplierProductCode || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [experiences, filter, search]);

  function openEditor(exp: AdminExperienceRow) {
    setEditingId(exp.id);
    setFormError(null);
    setTitle(exp.title);
    setOperatorName(exp.operatorName || "");
    setSupplierProductCode(exp.supplierProductCode || "");
    setSourceUrl(exp.sourceUrl || "");
    setCurrency(exp.currency || "USD");
    setRackRateStr(centsToDollarsInput(exp.rackRateCents));
    setPriceStr(centsToDollarsInput(exp.priceCents));
    setSellingPriceStr(centsToDollarsInput(exp.approvedSellingPriceCents));
    setNetRateStr(centsToDollarsInput(exp.supplierNetCents));
    setPriceDisplayMode(exp.priceDisplayMode || "FIXED");
    setRangeMaxStr(centsToDollarsInput(exp.priceRangeMaxCents));
    setPricingModel(exp.pricingModel || "PER_PERSON");
    setMinGroupSize(String(exp.minGroupSize || 1));
    setFeeStr(centsToDollarsInput(exp.statutoryFeeCents));
    setCompulsoryFeesConfirmed(Boolean(exp.compulsoryFeesConfirmed));
    setFeeBreakdownNote(exp.feeBreakdownNote || "");
    setOptionalChargesNote(exp.optionalChargesNote || "");
    setPromoPriceStr(centsToDollarsInput(exp.promoPriceCents));
    setPromoValidFrom(isoToDateInput(exp.promoValidFrom));
    setPromoValidTo(isoToDateInput(exp.promoValidTo));
    setPromoLabel(exp.promoLabel || "");
    setRateValidFrom(isoToDateInput(exp.rateValidFrom));
    setRateValidTo(isoToDateInput(exp.rateValidTo));
    setPricingApprovalStatus(exp.pricingApprovalStatus || "PENDING_APPROVAL");
    setBookingMode(exp.bookingMode || "ASSISTED");
    setVerificationStatus(exp.verificationStatus || "NEEDS_OPERATOR_CONFIRMATION");
    setInternalNotes(exp.internalNotes || "");
  }

  async function saveExperience(id: string) {
    setSaving(true);
    setFormError(null);
    try {
      const payload: Record<string, unknown> = {
        title: title.trim(),
        operatorName: operatorName.trim() || null,
        supplierProductCode: supplierProductCode.trim() || null,
        sourceUrl: sourceUrl.trim() || null,
        currency: currency.trim() || "USD",
        rackRateCents: dollarsInputToCents(rackRateStr),
        priceCents: dollarsInputToCents(priceStr),
        approvedSellingPriceCents: dollarsInputToCents(sellingPriceStr),
        priceDisplayMode,
        priceRangeMaxCents: dollarsInputToCents(rangeMaxStr),
        pricingModel,
        minGroupSize: Math.max(1, Number(minGroupSize) || 1),
        statutoryFeeCents: dollarsInputToCents(feeStr) ?? 0,
        compulsoryFeesConfirmed,
        feeBreakdownNote: feeBreakdownNote.trim() || null,
        optionalChargesNote: optionalChargesNote.trim() || null,
        promoPriceCents: dollarsInputToCents(promoPriceStr),
        promoValidFrom: promoValidFrom ? new Date(`${promoValidFrom}T00:00:00.000Z`).toISOString() : null,
        promoValidTo: promoValidTo ? new Date(`${promoValidTo}T23:59:59.000Z`).toISOString() : null,
        promoLabel: promoLabel.trim() || null,
        rateValidFrom: rateValidFrom ? new Date(`${rateValidFrom}T00:00:00.000Z`).toISOString() : null,
        rateValidTo: rateValidTo ? new Date(`${rateValidTo}T23:59:59.000Z`).toISOString() : null,
        pricingApprovalStatus,
        bookingMode,
        verificationStatus,
      };
      if (isFinanceOrAdmin) {
        payload.supplierNetCents = dollarsInputToCents(netRateStr);
        payload.internalNotes = internalNotes.trim() || null;
      }

      const r = await fetch(`/api/admin/experiences/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const resJson = await r.json();
      if (!r.ok) {
        setFormError(resJson.error || "Unable to update experience pricing.");
        return;
      }
      setEditingId(null);
      onNotice(`Saved pricing & approval status for "${title}".`);
      onRefresh();
    } catch {
      setFormError("Network error updating experience.");
    } finally {
      setSaving(false);
    }
  }

  async function copyPricingChecklist() {
    const lines = [
      `Supplier pricing approval tracker: ${approvedCount}/${experiences.length} approved`,
      ...experiences.map((e) => {
        const display = formatExperiencePriceDisplay(e);
        const statusMark = e.pricingApprovalStatus === "APPROVED" ? "[APPROVED]" : "[PENDING]";
        return `${statusMark} ${e.title} — ${display.headline} (${
          e.compulsoryFeesConfirmed ? "fees confirmed" : "fees TBC"
        })`;
      }),
    ];
    try {
      await navigator.clipboard.writeText(lines.join("\n"));
      setCopiedChecklist(true);
      setTimeout(() => setCopiedChecklist(false), 3000);
    } catch {
      onNotice("Unable to access clipboard; view checklist rows below.");
    }
  }

  // Confidential live margin preview for Finance/Admin editor
  const netCentsNum = dollarsInputToCents(netRateStr);
  const sellCentsNum = dollarsInputToCents(sellingPriceStr) ?? dollarsInputToCents(priceStr);
  const marginCents =
    isFinanceOrAdmin && netCentsNum !== null && sellCentsNum !== null
      ? sellCentsNum - netCentsNum
      : null;

  return (
    <div className="space-y-5">
      {/* Supplier Pricing Approval Tracker */}
      <div className="border border-[#EA7D19] bg-[#FAF6EE] p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold tracking-[0.2em] text-[#B4520B] uppercase">
              Supplier Pricing Approval Tracker
            </p>
            <h2 className="mt-1 font-editorial text-2xl font-semibold text-[#161412]">
              {approvedCount}/{experiences.length} approved
            </h2>
            <p className="mt-1 text-xs text-[#59524C]">
              Automatic payment remains blocked until each experience has an approved agency
              selling price, confirmed compulsory fees, and valid dates.
            </p>
          </div>
          <button
            type="button"
            onClick={copyPricingChecklist}
            className="inline-flex items-center gap-1.5 border border-[#161412] bg-white px-4 py-2 text-xs font-semibold tracking-wider text-[#161412] uppercase hover:bg-[#161412] hover:text-[#FAF6EE]"
          >
            {copiedChecklist ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            <span>{copiedChecklist ? "Checklist Copied" : "Copy Pricing Checklist"}</span>
          </button>
        </div>

        <div className="mt-4 h-2 w-full overflow-hidden bg-[#E5DAC9]">
          <div
            className="h-full bg-[#161412] transition-all"
            style={{
              width: `${
                experiences.length > 0 ? Math.round((approvedCount / experiences.length) * 100) : 0
              }%`,
            }}
          />
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2 text-xs">
            {(
              [
                { id: "ALL", label: `All (${experiences.length})` },
                {
                  id: "PENDING_APPROVAL",
                  label: `Pending (${
                    experiences.filter((e) => e.pricingApprovalStatus === "PENDING_APPROVAL").length
                  })`,
                },
                { id: "APPROVED", label: `Approved (${approvedCount})` },
                {
                  id: "FEES_TBC",
                  label: `Fees TBC (${experiences.filter((e) => !e.compulsoryFeesConfirmed).length})`,
                },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilter(f.id)}
                className={`px-3 py-1.5 font-semibold uppercase ${
                  filter === f.id
                    ? "bg-[#161412] text-[#F3ECE0]"
                    : "border border-[#E5DAC9] bg-white text-[#161412]"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter experience or supplier..."
            className="w-full border border-[#EA7D19] bg-white px-3 py-1.5 text-xs sm:w-64"
          />
        </div>
      </div>

      {/* Catalogue Rows */}
      <div className="space-y-3">
        {filtered.map((exp) => {
          const display = formatExperiencePriceDisplay(exp);
          const isEditing = editingId === exp.id;
          return (
            <div key={exp.id} className="border border-[#E5DAC9] bg-[#FAF6EE] p-4 text-sm">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-semibold tracking-wider text-[#B4520B] uppercase">
                    {exp.category} · {exp.bookingMode} · {exp.pricingApprovalStatus.replaceAll("_", " ")} ·{" "}
                    {exp.compulsoryFeesConfirmed ? "FEES CONFIRMED" : "FEES TBC"}
                  </p>
                  <p className="font-semibold text-[#161412]">{exp.title}</p>
                  <p className="text-xs text-[#59524C]">
                    Supplier: {exp.operatorName || exp.supplier?.name || "Unassigned"}
                    {exp.supplierProductCode ? ` · Ref: ${exp.supplierProductCode}` : ""}
                    {exp.rateValidTo
                      ? ` · Valid to ${new Date(exp.rateValidTo).toISOString().slice(0, 10)}`
                      : ""}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <div className="text-right">
                    <p className="font-semibold text-[#161412]">{display.headline}</p>
                    {display.sublabel && (
                      <p className="text-[11px] text-[#59524C]">{display.sublabel}</p>
                    )}
                    {isFinanceOrAdmin && typeof exp.supplierNetCents === "number" && (
                      <p className="text-[11px] text-[#7A542E]">
                        Confidential net: {formatUsd(exp.supplierNetCents)}
                      </p>
                    )}
                  </div>

                  {canEdit && (
                    <button
                      type="button"
                      onClick={() => (isEditing ? setEditingId(null) : openEditor(exp))}
                      className="inline-flex items-center gap-1 border border-[#161412] bg-white px-3 py-1.5 text-xs font-semibold uppercase hover:bg-[#161412] hover:text-[#FAF6EE]"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      <span>{isEditing ? "Close" : "Manage Pricing"}</span>
                    </button>
                  )}
                </div>
              </div>

              {isEditing && (
                <div className="mt-4 space-y-4 border-t border-[#E5DAC9] bg-white p-4 text-xs">
                  {formError && (
                    <div className="flex items-start gap-2 border border-red-300 bg-red-50 p-3 text-red-900">
                      <ShieldAlert className="h-4 w-4 shrink-0" />
                      <span>{formError}</span>
                    </div>
                  )}

                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    <div>
                      <label className="block font-semibold uppercase">Experience Name</label>
                      <input
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        className="mt-1 w-full border border-[#EA7D19] px-2.5 py-1.5"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold uppercase">Supplier Name</label>
                      <input
                        value={operatorName}
                        onChange={(e) => setOperatorName(e.target.value)}
                        className="mt-1 w-full border border-[#EA7D19] px-2.5 py-1.5"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold uppercase">Supplier Product ID</label>
                      <input
                        value={supplierProductCode}
                        onChange={(e) => setSupplierProductCode(e.target.value)}
                        className="mt-1 w-full border border-[#EA7D19] px-2.5 py-1.5"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold uppercase">Supplier Source URL</label>
                      <input
                        value={sourceUrl}
                        onChange={(e) => setSourceUrl(e.target.value)}
                        className="mt-1 w-full border border-[#EA7D19] px-2.5 py-1.5"
                      />
                    </div>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                    <div>
                      <label className="block font-semibold uppercase">Currency</label>
                      <input
                        value={currency}
                        onChange={(e) => setCurrency(e.target.value.toUpperCase())}
                        className="mt-1 w-full border border-[#EA7D19] px-2.5 py-1.5"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold uppercase">Published Rack Rate</label>
                      <input
                        value={rackRateStr}
                        onChange={(e) => setRackRateStr(e.target.value)}
                        placeholder="e.g. 173.00"
                        className="mt-1 w-full border border-[#EA7D19] px-2.5 py-1.5"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold uppercase">Public Base Rate</label>
                      <input
                        value={priceStr}
                        onChange={(e) => setPriceStr(e.target.value)}
                        placeholder="Leave blank = Request"
                        className="mt-1 w-full border border-[#EA7D19] px-2.5 py-1.5"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold uppercase">
                        Approved Selling Price
                      </label>
                      <input
                        value={sellingPriceStr}
                        onChange={(e) => setSellingPriceStr(e.target.value)}
                        placeholder="Required for approval"
                        className="mt-1 w-full border border-[#EA7D19] px-2.5 py-1.5"
                      />
                    </div>
                    {isFinanceOrAdmin && (
                      <div>
                        <label className="block font-semibold text-[#B4520B] uppercase">
                          Confidential Agent Rate
                        </label>
                        <input
                          value={netRateStr}
                          onChange={(e) => setNetRateStr(e.target.value)}
                          placeholder="Finance/Admin only"
                          className="mt-1 w-full border border-[#161412] bg-[#FAF6EE] px-2.5 py-1.5"
                        />
                        {marginCents !== null && sellCentsNum && sellCentsNum > 0 && (
                          <p className="mt-0.5 text-[10px] text-[#7A542E]">
                            Margin: {formatUsdWithPrefix(marginCents)} (
                            {Math.round((marginCents / sellCentsNum) * 100)}%)
                          </p>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    <div>
                      <label className="block font-semibold uppercase">Display Format</label>
                      <select
                        value={priceDisplayMode}
                        onChange={(e) =>
                          setPriceDisplayMode(
                            e.target.value as "FIXED" | "FROM" | "RANGE" | "ON_REQUEST"
                          )
                        }
                        className="mt-1 w-full border border-[#EA7D19] px-2.5 py-1.5"
                      >
                        <option value="FIXED">FIXED (US$210 per person)</option>
                        <option value="FROM">FROM (From US$150 per person)</option>
                        <option value="RANGE">RANGE (US$115–150 per person)</option>
                        <option value="ON_REQUEST">ON_REQUEST (Price on request)</option>
                      </select>
                    </div>
                    <div>
                      <label className="block font-semibold uppercase">Range Max (if RANGE)</label>
                      <input
                        value={rangeMaxStr}
                        onChange={(e) => setRangeMaxStr(e.target.value)}
                        placeholder="e.g. 150.00"
                        className="mt-1 w-full border border-[#EA7D19] px-2.5 py-1.5"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold uppercase">Pricing Unit</label>
                      <select
                        value={pricingModel}
                        onChange={(e) =>
                          setPricingModel(
                            e.target.value as "PER_PERSON" | "PER_GROUP" | "PER_VEHICLE" | "PER_BOAT"
                          )
                        }
                        className="mt-1 w-full border border-[#EA7D19] px-2.5 py-1.5"
                      >
                        <option value="PER_PERSON">Per person</option>
                        <option value="PER_GROUP">Per group</option>
                        <option value="PER_VEHICLE">Per vehicle</option>
                        <option value="PER_BOAT">Per boat</option>
                      </select>
                    </div>
                    <div>
                      <label className="block font-semibold uppercase">Min Participants</label>
                      <input
                        type="number"
                        min={1}
                        value={minGroupSize}
                        onChange={(e) => setMinGroupSize(e.target.value)}
                        className="mt-1 w-full border border-[#EA7D19] px-2.5 py-1.5"
                      />
                    </div>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    <div>
                      <label className="block font-semibold uppercase">
                        Compulsory Fees (USD)
                      </label>
                      <input
                        value={feeStr}
                        onChange={(e) => setFeeStr(e.target.value)}
                        className="mt-1 w-full border border-[#EA7D19] px-2.5 py-1.5"
                      />
                      <label className="mt-1.5 inline-flex items-center gap-1.5">
                        <input
                          type="checkbox"
                          checked={compulsoryFeesConfirmed}
                          onChange={(e) => setCompulsoryFeesConfirmed(e.target.checked)}
                          className="accent-[#161412]"
                        />
                        <span>Compulsory fees confirmed with supplier</span>
                      </label>
                    </div>
                    <div>
                      <label className="block font-semibold uppercase">Fee Breakdown Note</label>
                      <input
                        value={feeBreakdownNote}
                        onChange={(e) => setFeeBreakdownNote(e.target.value)}
                        className="mt-1 w-full border border-[#EA7D19] px-2.5 py-1.5"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold uppercase">Optional Charges</label>
                      <input
                        value={optionalChargesNote}
                        onChange={(e) => setOptionalChargesNote(e.target.value)}
                        className="mt-1 w-full border border-[#EA7D19] px-2.5 py-1.5"
                      />
                    </div>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    <div>
                      <label className="block font-semibold uppercase">Promotional Rate (USD)</label>
                      <input
                        value={promoPriceStr}
                        onChange={(e) => setPromoPriceStr(e.target.value)}
                        placeholder="Optional promo"
                        className="mt-1 w-full border border-[#EA7D19] px-2.5 py-1.5"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold uppercase">Promo Start</label>
                      <input
                        type="date"
                        value={promoValidFrom}
                        onChange={(e) => setPromoValidFrom(e.target.value)}
                        className="mt-1 w-full border border-[#EA7D19] px-2.5 py-1.5"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold uppercase">Promo End</label>
                      <input
                        type="date"
                        value={promoValidTo}
                        onChange={(e) => setPromoValidTo(e.target.value)}
                        className="mt-1 w-full border border-[#EA7D19] px-2.5 py-1.5"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold uppercase">Promo Label</label>
                      <input
                        value={promoLabel}
                        onChange={(e) => setPromoLabel(e.target.value)}
                        className="mt-1 w-full border border-[#EA7D19] px-2.5 py-1.5"
                      />
                    </div>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    <div>
                      <label className="block font-semibold uppercase">Rate Valid From</label>
                      <input
                        type="date"
                        value={rateValidFrom}
                        onChange={(e) => setRateValidFrom(e.target.value)}
                        className="mt-1 w-full border border-[#EA7D19] px-2.5 py-1.5"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold uppercase">Rate Valid To</label>
                      <input
                        type="date"
                        value={rateValidTo}
                        onChange={(e) => setRateValidTo(e.target.value)}
                        className="mt-1 w-full border border-[#EA7D19] px-2.5 py-1.5"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold uppercase">Pricing Approval Status</label>
                      <select
                        value={pricingApprovalStatus}
                        onChange={(e) =>
                          setPricingApprovalStatus(
                            e.target.value as
                              | "PENDING_APPROVAL"
                              | "APPROVED"
                              | "NEEDS_REVISION"
                              | "EXPIRED"
                          )
                        }
                        className="mt-1 w-full border border-[#EA7D19] px-2.5 py-1.5"
                      >
                        <option value="PENDING_APPROVAL">PENDING APPROVAL</option>
                        <option value="APPROVED">APPROVED</option>
                        <option value="NEEDS_REVISION">NEEDS REVISION</option>
                        <option value="EXPIRED">EXPIRED</option>
                      </select>
                    </div>
                    <div>
                      <label className="block font-semibold uppercase">Checkout Mode</label>
                      <select
                        value={bookingMode}
                        onChange={(e) =>
                          setBookingMode(e.target.value as "ASSISTED" | "INSTANT")
                        }
                        className="mt-1 w-full border border-[#EA7D19] px-2.5 py-1.5"
                      >
                        <option value="ASSISTED">ASSISTED (Enquiry / Quotation)</option>
                        <option value="INSTANT">INSTANT (Requires Approved + Fees Confirmed)</option>
                      </select>
                    </div>
                  </div>

                  {isFinanceOrAdmin && (
                    <div>
                      <label className="block font-semibold text-[#B4520B] uppercase">
                        Confidential Verification &amp; Approval Notes
                      </label>
                      <textarea
                        rows={2}
                        value={internalNotes}
                        onChange={(e) => setInternalNotes(e.target.value)}
                        className="mt-1 w-full border border-[#161412] bg-[#FAF6EE] px-2.5 py-1.5"
                      />
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E5DAC9] pt-3">
                    <span className="text-[11px] text-[#59524C]">
                      Verification: {verificationStatus.replaceAll("_", " ")}
                      {exp.pricingApprovedBy
                        ? ` · Approved by ${exp.pricingApprovedBy}`
                        : ""}
                    </span>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="border border-[#161412] px-4 py-2 font-semibold uppercase"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        disabled={saving}
                        onClick={() => saveExperience(exp.id)}
                        className="bg-[#161412] px-5 py-2 font-semibold text-[#FAF6EE] uppercase disabled:opacity-50"
                      >
                        {saving ? "Saving..." : "Save Pricing"}
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

