"use client";

import { useCallback, useEffect, useState } from "react";
import {
  AlertTriangle,
  Calculator,
  CheckCircle2,
  FileSpreadsheet,
  Plus,
  Printer,
  Send,
  Trash2,
  Upload,
} from "lucide-react";
import {
  COSTING_PRICING_BASES,
  DEFAULT_INTERNAL_FX_RATES,
  PRESENTATION_MODES,
  PROFITABILITY_MODES,
  QUOTATION_WORKFLOW_STATUSES,
  ROUNDING_MODES,
  type CostingCalculationResult,
  type CostingLineItemInput,
  type CostingPricingBasis,
  type CommissionMode,
  type ProfitabilityMode,
  type QuotationPresentationMode,
  type RoundingMode,
} from "@/lib/costing-engine";
import { formatUsd } from "@/lib/money";

type SupplierRateRow = {
  id: string;
  supplierName: string;
  itemType: "ACCOMMODATION" | "ACTIVITY" | "TRANSFER" | "MEAL" | "PARK_FEE" | "OTHER";
  title: string;
  itemSlug: string | null;
  residencyBand: string;
  pricingBasis: CostingPricingBasis;
  currency: string;
  netRateCents: number;
  childUnder11Cents: number | null;
  child11PlusCents: number | null;
  singleSupplementCents: number | null;
  vehicleCapacity: number | null;
  validFrom: string | null;
  validTo: string | null;
  isVerified: boolean;
  isComplimentary: boolean;
  status: string;
};

type CostingSummary = {
  id: string;
  code: string;
  title: string;
  mode: string;
  status: string;
  journeyId: string | null;
  enquiryId: string | null;
  travellerName: string | null;
  residencyBand: "ALL" | "ZIMBABWE_RESIDENT" | "REGIONAL_SADC" | "INTERNATIONAL";
  adultsCount: number;
  childrenCount: number;
  childAges: number[];
  nightsCount: number;
  startDate: string | null;
  profitabilityMode: ProfitabilityMode;
  targetMarginBps: number;
  floorMarginBps: number;
  markupBps: number;
  fixedProfitCents: number;
  manualPriceCents: number | null;
  commissionMode: CommissionMode;
  commissionBps: number;
  commissionFixedCents: number;
  paymentFeeBps: number;
  contingencyBps: number;
  roundingMode: RoundingMode;
  fxRates: Record<string, number>;
  lineItems: CostingLineItemInput[];
  totalNetCostCents: number;
  totalSellingPriceCents: number;
  perPersonPriceCents: number;
  netProfitCents: number;
  marginBps: number;
  pricingReviewNeeded: boolean;
};

type QuotationRow = {
  id: string;
  referenceCode: string;
  costingId: string | null;
  clientName: string;
  clientEmail: string | null;
  clientPhone: string | null;
  title: string;
  status: string;
  presentationMode: QuotationPresentationMode;
  validUntil: string;
  lockedSnapshot: Record<string, unknown>;
  internalSnapshot: Record<string, unknown>;
  totalSellingCents: number;
  perPersonCents: number;
  whatsappSummary: string | null;
  createdAt: string;
};

type AuditRow = {
  id: string;
  actorEmail: string | null;
  entityType: string;
  entityId: string;
  action: string;
  diff: Record<string, unknown> | null;
  createdAt: string;
};

type JourneyLite = {
  id: string;
  title: string;
  indicativePriceCents: number | null;
  pricingReviewNeeded: boolean;
};

type SubTab = "WORKBENCH" | "RATES" | "QUOTATIONS" | "AUDIT";

export function CostingSuiteAdminPanel({
  canApproveRates,
  prefillEnquiryId,
  onClearPrefillEnquiry,
}: {
  canApproveRates: boolean;
  prefillEnquiryId?: string | null;
  onClearPrefillEnquiry?: () => void;
}) {
  const [subTab, setSubTab] = useState<SubTab>("WORKBENCH");
  const [notice, setNotice] = useState<string | null>(null);
  const [rates, setRates] = useState<SupplierRateRow[]>([]);
  const [costings, setCostings] = useState<CostingSummary[]>([]);
  const [journeys, setJourneys] = useState<JourneyLite[]>([]);
  const [quotations, setQuotations] = useState<QuotationRow[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditRow[]>([]);

  // Supplier Rate Form
  const [rSupplier, setRSupplier] = useState("");
  const [rType, setRType] = useState<SupplierRateRow["itemType"]>("ACTIVITY");
  const [rTitle, setRTitle] = useState("");
  const [rBasis, setRBasis] = useState<CostingPricingBasis>("PER_PERSON");
  const [rResidency, setRResidency] = useState("ALL");
  const [rCurrency, setRCurrency] = useState("USD");
  const [rNetUsd, setRNetUsd] = useState("100");
  const [rChildU11, setRChildU11] = useState("");
  const [rSingleSupp, setRSingleSupp] = useState("");
  const [rVehicleCap, setRVehicleCap] = useState("");
  const [rValidTo, setRValidTo] = useState("2026-12-31");
  const [rVerified, setRVerified] = useState(true);
  const [rComplimentary, setRComplimentary] = useState(false);

  // CSV Import
  const [csvText, setCsvText] = useState(
    "supplier_name,item_type,title,residency_band,pricing_basis,currency,net_rate_usd,verified\nShearwater,ACTIVITY,Guided Falls Tour,ALL,PER_PERSON,USD,32,true"
  );
  const [csvPreviewCount, setCsvPreviewCount] = useState<number | null>(null);

  // Workbench Form State
  const [editingCostingId, setEditingCostingId] = useState<string | undefined>(undefined);
  const [wTitle, setWTitle] = useState("Custom Victoria Falls Itinerary");
  const [wMode, setWMode] = useState<
    "EXISTING_PACKAGE" | "NEW_PACKAGE" | "CUSTOM_ITINERARY" | "QUICK_COSTING"
  >("CUSTOM_ITINERARY");
  const [wJourneyId, setWJourneyId] = useState<string>("");
  const [wEnquiryId, setWEnquiryId] = useState<string | null>(null);
  const [wTraveller, setWTraveller] = useState("");
  const [wResidency, setWResidency] = useState<CostingSummary["residencyBand"]>("INTERNATIONAL");
  const [wAdults, setWAdults] = useState(2);
  const [wChildren, setWChildren] = useState(0);
  const [wChildAgesText, setWChildAgesText] = useState("");
  const [wNights, setWNights] = useState(3);
  const [wStartDate, setWStartDate] = useState("");
  const [wProfMode, setWProfMode] = useState<ProfitabilityMode>("TARGET_MARGIN");
  const [wTargetMarginPct, setWTargetMarginPct] = useState(20);
  const [wFloorMarginPct, setWFloorMarginPct] = useState(10);
  const [wMarkupPct, setWMarkupPct] = useState(25);
  const [wFixedProfitUsd, setWFixedProfitUsd] = useState(200);
  const [wManualSellUsd, setWManualSellUsd] = useState(1200);
  const [wCommMode, setWCommMode] = useState<CommissionMode>("NONE");
  const [wCommPct, setWCommPct] = useState(0);
  const [wPaymentFeePct, setWPaymentFeePct] = useState(3.5);
  const [wContingencyPct, setWContingencyPct] = useState(2);
  const [wRounding, setWRounding] = useState<RoundingMode>("NEAREST_5");
  const [wFxRates] = useState<Record<string, number>>(DEFAULT_INTERNAL_FX_RATES);
  const [wLines, setWLines] = useState<CostingLineItemInput[]>([
    {
      id: "line-init-1",
      supplierName: "Victoria Falls Lodge Partner",
      itemType: "ACCOMMODATION",
      title: "3-Night Riverfront Suite (Bed & Breakfast)",
      pricingBasis: "PER_PERSON_PER_NIGHT",
      currency: "USD",
      netRateCents: 22000,
      nights: 3,
      dayNumber: 1,
      isVerified: true,
      isManual: false,
    },
  ]);

  const [calcResult, setCalcResult] = useState<CostingCalculationResult | null>(null);
  const [conflicts, setConflicts] = useState<string[]>([]);
  const [discountPct, setDiscountPct] = useState(0);
  const [discountSim, setDiscountSim] = useState<{
    discountCents: number;
    discountedSellCents: number;
    netProfitCents: number;
    marginBps: number;
    breachesFloor: boolean;
    isNegativeProfit: boolean;
  } | null>(null);

  // Issue quotation modal
  const [quoteClientName, setQuoteClientName] = useState("");
  const [quoteClientEmail, setQuoteClientEmail] = useState("");
  const [quotePresentation, setQuotePresentation] =
    useState<QuotationPresentationMode>("CATEGORY");
  const [printPreviewQuote, setPrintPreviewQuote] = useState<{
    quote: QuotationRow;
    view: "CLIENT" | "ITINERARY" | "INTERNAL";
  } | null>(null);

  const loadAll = useCallback(async () => {
    const [rRes, pRes, qRes] = await Promise.all([
      fetch("/api/admin/costing/supplier-rates"),
      fetch("/api/admin/costing/packages"),
      fetch("/api/admin/costing/quotations"),
    ]);
    if (rRes.ok) {
      const d = await rRes.json();
      setRates(d.rates || []);
      setAuditLogs(d.auditLogs || []);
    }
    if (pRes.ok) {
      const d = await pRes.json();
      setCostings(d.costings || []);
      setJourneys(d.journeys || []);
    }
    if (qRes.ok) {
      const d = await qRes.json();
      setQuotations(d.quotations || []);
    }
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch("/api/admin/costing/supplier-rates").then((r) => (r.ok ? r.json() : null)),
      fetch("/api/admin/costing/packages").then((r) => (r.ok ? r.json() : null)),
      fetch("/api/admin/costing/quotations").then((r) => (r.ok ? r.json() : null)),
    ]).then(([rData, pData, qData]) => {
      if (!active) return;
      if (rData) {
        setRates(rData.rates || []);
        setAuditLogs(rData.auditLogs || []);
      }
      if (pData) {
        setCostings(pData.costings || []);
        setJourneys(pData.journeys || []);
      }
      if (qData) {
        setQuotations(qData.quotations || []);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!prefillEnquiryId) return;
    fetch(`/api/admin/costing/packages?fromEnquiry=${encodeURIComponent(prefillEnquiryId)}`)
      .then(async (r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!d?.prefill) return;
        const p = d.prefill;
        setSubTab("WORKBENCH");
        setEditingCostingId(undefined);
        setWTitle(p.title);
        setWEnquiryId(p.enquiryId);
        setWTraveller(p.travellerName || "");
        setWAdults(p.adultsCount || 2);
        setWChildren(p.childrenCount || 0);
        setWChildAgesText(Array.isArray(p.childAges) ? p.childAges.join(",") : "");
        setWNights(p.nightsCount || 3);
        if (Array.isArray(p.lineItems) && p.lineItems.length > 0) {
          setWLines(p.lineItems);
        }
        setNotice(`Prefilled costing workbench from enquiry (${p.travellerName}).`);
        onClearPrefillEnquiry?.();
      })
      .catch(() => {});
  }, [prefillEnquiryId, onClearPrefillEnquiry]);

  const parsedChildAges = wChildAgesText
    .split(",")
    .map((x) => Number(x.trim()))
    .filter((n) => Number.isFinite(n) && n >= 0 && n <= 17);

  async function runCalculation() {
    const res = await fetch("/api/admin/costing/calculate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: wTitle,
        residencyBand: wResidency,
        adultsCount: wAdults,
        childrenCount: wChildren,
        childAges: parsedChildAges,
        nightsCount: wNights,
        startDate: wStartDate || null,
        profitabilityMode: wProfMode,
        targetMarginBps: Math.round(wTargetMarginPct * 100),
        floorMarginBps: Math.round(wFloorMarginPct * 100),
        markupBps: Math.round(wMarkupPct * 100),
        fixedProfitCents: Math.round(wFixedProfitUsd * 100),
        manualPriceCents: Math.round(wManualSellUsd * 100),
        commissionMode: wCommMode,
        commissionBps: Math.round(wCommPct * 100),
        commissionFixedCents: 0,
        paymentFeeBps: Math.round(wPaymentFeePct * 100),
        contingencyBps: Math.round(wContingencyPct * 100),
        roundingMode: wRounding,
        fxRates: wFxRates,
        lineItems: wLines,
        discountSimulator: discountPct > 0 ? { mode: "PERCENT", value: discountPct } : undefined,
      }),
    });
    const d = await res.json();
    if (res.ok) {
      setCalcResult(d.result);
      setConflicts(d.itineraryConflicts || []);
      setDiscountSim(d.discountSimulation || null);
    } else {
      setNotice(d.error || "Unable to compute costing.");
    }
  }

  async function saveCosting(
    action: "SAVE" | "PUBLISH_TO_JOURNEY" | "SAVE_NEW_JOURNEY_DRAFT"
  ) {
    const res = await fetch("/api/admin/costing/packages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: editingCostingId,
        title: wTitle,
        mode: wMode,
        status: action === "PUBLISH_TO_JOURNEY" ? "PUBLISHED" : "DRAFT",
        journeyId: wJourneyId || null,
        enquiryId: wEnquiryId,
        travellerName: wTraveller || null,
        residencyBand: wResidency,
        adultsCount: wAdults,
        childrenCount: wChildren,
        childAges: parsedChildAges,
        nightsCount: wNights,
        startDate: wStartDate || null,
        profitabilityMode: wProfMode,
        targetMarginBps: Math.round(wTargetMarginPct * 100),
        floorMarginBps: Math.round(wFloorMarginPct * 100),
        markupBps: Math.round(wMarkupPct * 100),
        fixedProfitCents: Math.round(wFixedProfitUsd * 100),
        manualPriceCents: Math.round(wManualSellUsd * 100),
        commissionMode: wCommMode,
        commissionBps: Math.round(wCommPct * 100),
        commissionFixedCents: 0,
        paymentFeeBps: Math.round(wPaymentFeePct * 100),
        contingencyBps: Math.round(wContingencyPct * 100),
        roundingMode: wRounding,
        fxRates: wFxRates,
        lineItems: wLines,
        action,
      }),
    });
    const d = await res.json();
    if (res.ok) {
      setEditingCostingId(d.costing.id);
      setCalcResult(d.calc);
      setNotice(
        action === "PUBLISH_TO_JOURNEY"
          ? "Verified costing published directly to Safari Journey!"
          : action === "SAVE_NEW_JOURNEY_DRAFT"
          ? "Costing saved and exported as a clean Safari Journey draft."
          : `Saved costing ${d.costing.code}.`
      );
      await loadAll();
    } else {
      setNotice(d.error || "Could not save costing.");
    }
  }

  async function issueLockedQuotation(e: React.FormEvent) {
    e.preventDefault();
    if (!editingCostingId) {
      setNotice("Save the costing first before issuing a locked quotation.");
      return;
    }
    const res = await fetch("/api/admin/costing/quotations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        costingId: editingCostingId,
        enquiryId: wEnquiryId,
        clientName: quoteClientName || wTraveller || "Safari Guest",
        clientEmail: quoteClientEmail || null,
        title: wTitle,
        presentationMode: quotePresentation,
        validDays: 14,
      }),
    });
    const d = await res.json();
    if (res.ok) {
      setNotice(`Issued immutable quotation ${d.quotation.referenceCode}.`);
      setSubTab("QUOTATIONS");
      await loadAll();
    } else {
      setNotice(d.error || "Unable to issue quotation.");
    }
  }

  async function importJourneyLines(jId: string) {
    if (!jId) return;
    const res = await fetch(`/api/admin/costing/packages?importJourney=${encodeURIComponent(jId)}`);
    const d = await res.json();
    if (res.ok && d.prefill) {
      setWMode("EXISTING_PACKAGE");
      setWJourneyId(jId);
      setWTitle(d.prefill.title);
      setWNights(d.prefill.nightsCount || 3);
      if (d.prefill.lineItems?.length > 0) setWLines(d.prefill.lineItems);
      setNotice(`Imported itinerary items from Safari Journey.`);
    }
  }

  async function createRate(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/costing/supplier-rates", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        supplierName: rSupplier,
        itemType: rType,
        title: rTitle,
        residencyBand: rResidency,
        pricingBasis: rBasis,
        currency: rCurrency,
        netRateCents: Math.round(Number(rNetUsd || "0") * 100),
        childUnder11Cents: rChildU11 ? Math.round(Number(rChildU11) * 100) : null,
        singleSupplementCents: rSingleSupp ? Math.round(Number(rSingleSupp) * 100) : null,
        vehicleCapacity: rVehicleCap ? Number(rVehicleCap) : null,
        validTo: rValidTo || null,
        isVerified: rVerified,
        isComplimentary: rComplimentary,
      }),
    });
    const d = await res.json();
    if (res.ok) {
      setNotice(`Saved supplier rate "${d.rate.title}".`);
      setRTitle("");
      await loadAll();
    } else {
      setNotice(d.error || "Unable to create supplier rate.");
    }
  }

  async function runCsv(action: "CSV_DRY_RUN" | "CSV_COMMIT") {
    const res = await fetch("/api/admin/costing/supplier-rates", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, csvText }),
    });
    const d = await res.json();
    if (res.ok) {
      if (action === "CSV_DRY_RUN") {
        setCsvPreviewCount(d.count);
        setNotice(`CSV dry-run parsed ${d.count} valid rate row(s).`);
      } else {
        setCsvPreviewCount(null);
        setNotice(`Imported ${d.createdCount} supplier rate(s) into database.`);
        await loadAll();
      }
    } else {
      setNotice(d.error || "CSV import failed.");
    }
  }

  return (
    <div className="space-y-6 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-3 border border-[#D96B16] bg-[#FAF6EE] p-4">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.2em] text-[#B4520B] uppercase">
            Operations Costing ERP (Private · Staff Only)
          </p>
          <h2 className="font-editorial text-2xl font-semibold text-[#161412]">
            Supplier Rate Cards, Package Costing &amp; Immutable Quotations
          </h2>
        </div>
        <div className="flex flex-wrap gap-2">
          {(
            [
              ["WORKBENCH", "Costing Workbench"],
              ["RATES", `Supplier Rates (${rates.length})`],
              ["QUOTATIONS", `Locked Quotes (${quotations.length})`],
              ["AUDIT", `Audit Trail (${auditLogs.length})`],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setSubTab(id)}
              className={`px-3 py-2 font-semibold uppercase ${
                subTab === id
                  ? "bg-[#161412] text-[#FAF6EE]"
                  : "border border-[#E5DAC9] bg-white text-[#161412]"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {notice && (
        <div className="border border-[#D96B16] bg-white p-3 font-medium text-[#161412]">
          {notice}
        </div>
      )}

      {subTab === "WORKBENCH" && (
        <div className="space-y-5">
          {/* Existing Costings + Journey Importer */}
          <div className="grid gap-3 border border-[#E5DAC9] bg-[#FAF6EE] p-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block font-semibold uppercase text-[#59524C]">
                Load Saved Costing ({costings.length})
              </label>
              <select
                value={editingCostingId || ""}
                onChange={(e) => {
                  const found = costings.find((c) => c.id === e.target.value);
                  if (!found) return;
                  setEditingCostingId(found.id);
                  setWTitle(found.title);
                  setWMode(found.mode as typeof wMode);
                  setWJourneyId(found.journeyId || "");
                  setWEnquiryId(found.enquiryId);
                  setWTraveller(found.travellerName || "");
                  setWResidency(found.residencyBand);
                  setWAdults(found.adultsCount);
                  setWChildren(found.childrenCount);
                  setWChildAgesText((found.childAges || []).join(","));
                  setWNights(found.nightsCount);
                  setWStartDate(found.startDate ? found.startDate.slice(0, 10) : "");
                  setWProfMode(found.profitabilityMode);
                  setWTargetMarginPct(found.targetMarginBps / 100);
                  setWFloorMarginPct(found.floorMarginBps / 100);
                  setWMarkupPct(found.markupBps / 100);
                  setWFixedProfitUsd(found.fixedProfitCents / 100);
                  setWCommMode(found.commissionMode);
                  setWCommPct(found.commissionBps / 100);
                  setWPaymentFeePct(found.paymentFeeBps / 100);
                  setWContingencyPct(found.contingencyBps / 100);
                  setWRounding(found.roundingMode);
                  setWLines(found.lineItems || []);
                  setNotice(`Loaded costing ${found.code}.`);
                }}
                className="w-full border border-[#E5DAC9] bg-white px-3 py-2"
              >
                <option value="">— New Costing Sheet —</option>
                {costings.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.code} · {c.title} ({formatUsd(c.totalSellingPriceCents)})
                    {c.pricingReviewNeeded ? " [REVIEW]" : ""}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block font-semibold uppercase text-[#59524C]">
                Import From Existing Safari Journey
              </label>
              <div className="flex gap-2">
                <select
                  value={wJourneyId}
                  onChange={(e) => setWJourneyId(e.target.value)}
                  className="flex-1 border border-[#E5DAC9] bg-white px-3 py-2"
                >
                  <option value="">Select Safari Journey...</option>
                  {journeys.map((j) => (
                    <option key={j.id} value={j.id}>
                      {j.title} {j.pricingReviewNeeded ? "(Needs Pricing Review)" : ""}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => void importJourneyLines(wJourneyId)}
                  className="border border-[#161412] bg-white px-3 py-2 font-semibold uppercase"
                >
                  Import
                </button>
              </div>
            </div>
          </div>

          {/* Core Trip & Profitability Controls */}
          <div className="space-y-4 border border-[#E5DAC9] bg-[#FAF6EE] p-5">
            <div className="grid gap-3 sm:grid-cols-4">
              <label className="sm:col-span-2">
                <span className="mb-1 block font-semibold uppercase text-[#59524C]">Costing Title</span>
                <input
                  value={wTitle}
                  onChange={(e) => setWTitle(e.target.value)}
                  className="w-full border border-[#E5DAC9] bg-white px-3 py-2"
                />
              </label>
              <label>
                <span className="mb-1 block font-semibold uppercase text-[#59524C]">Residency Band</span>
                <select
                  value={wResidency}
                  onChange={(e) => setWResidency(e.target.value as typeof wResidency)}
                  className="w-full border border-[#E5DAC9] bg-white px-3 py-2"
                >
                  <option value="INTERNATIONAL">International</option>
                  <option value="ZIMBABWE_RESIDENT">Zimbabwe Resident</option>
                  <option value="REGIONAL_SADC">Regional SADC</option>
                  <option value="ALL">All</option>
                </select>
              </label>
              <label>
                <span className="mb-1 block font-semibold uppercase text-[#59524C]">Start Date</span>
                <input
                  type="date"
                  value={wStartDate}
                  onChange={(e) => setWStartDate(e.target.value)}
                  className="w-full border border-[#E5DAC9] bg-white px-3 py-2"
                />
              </label>
              <label>
                <span className="mb-1 block font-semibold uppercase text-[#59524C]">Adults</span>
                <input
                  type="number"
                  min={1}
                  value={wAdults}
                  onChange={(e) => setWAdults(Number(e.target.value) || 1)}
                  className="w-full border border-[#E5DAC9] bg-white px-3 py-2"
                />
              </label>
              <label>
                <span className="mb-1 block font-semibold uppercase text-[#59524C]">Children</span>
                <input
                  type="number"
                  min={0}
                  value={wChildren}
                  onChange={(e) => setWChildren(Number(e.target.value) || 0)}
                  className="w-full border border-[#E5DAC9] bg-white px-3 py-2"
                />
              </label>
              <label>
                <span className="mb-1 block font-semibold uppercase text-[#59524C]">Child Ages (comma)</span>
                <input
                  value={wChildAgesText}
                  onChange={(e) => setWChildAgesText(e.target.value)}
                  placeholder="e.g. 7, 13"
                  className="w-full border border-[#E5DAC9] bg-white px-3 py-2"
                />
              </label>
              <label>
                <span className="mb-1 block font-semibold uppercase text-[#59524C]">Nights</span>
                <input
                  type="number"
                  min={1}
                  value={wNights}
                  onChange={(e) => setWNights(Number(e.target.value) || 1)}
                  className="w-full border border-[#E5DAC9] bg-white px-3 py-2"
                />
              </label>
            </div>

            <div className="grid gap-3 border-t border-[#E5DAC9] pt-4 sm:grid-cols-6">
              <label className="sm:col-span-2">
                <span className="mb-1 block font-semibold uppercase text-[#59524C]">Profitability Mode</span>
                <select
                  value={wProfMode}
                  onChange={(e) => setWProfMode(e.target.value as ProfitabilityMode)}
                  className="w-full border border-[#E5DAC9] bg-white px-2.5 py-2"
                >
                  {PROFITABILITY_MODES.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                <span className="mb-1 block font-semibold uppercase text-[#59524C]">
                  {wProfMode === "MARKUP"
                    ? "Markup %"
                    : wProfMode === "FIXED_PROFIT"
                    ? "Profit ($)"
                    : wProfMode === "MANUAL_PRICE"
                    ? "Manual Sell ($)"
                    : "Target Margin %"}
                </span>
                {wProfMode === "MARKUP" ? (
                  <input
                    type="number"
                    step="0.5"
                    value={wMarkupPct}
                    onChange={(e) => setWMarkupPct(Number(e.target.value))}
                    className="w-full border border-[#E5DAC9] bg-white px-2.5 py-2"
                  />
                ) : wProfMode === "FIXED_PROFIT" ? (
                  <input
                    type="number"
                    value={wFixedProfitUsd}
                    onChange={(e) => setWFixedProfitUsd(Number(e.target.value))}
                    className="w-full border border-[#E5DAC9] bg-white px-2.5 py-2"
                  />
                ) : wProfMode === "MANUAL_PRICE" ? (
                  <input
                    type="number"
                    value={wManualSellUsd}
                    onChange={(e) => setWManualSellUsd(Number(e.target.value))}
                    className="w-full border border-[#E5DAC9] bg-white px-2.5 py-2"
                  />
                ) : (
                  <input
                    type="number"
                    step="0.5"
                    value={wTargetMarginPct}
                    onChange={(e) => setWTargetMarginPct(Number(e.target.value))}
                    className="w-full border border-[#E5DAC9] bg-white px-2.5 py-2"
                  />
                )}
              </label>
              <label>
                <span className="mb-1 block font-semibold uppercase text-[#59524C]">Floor Margin %</span>
                <input
                  type="number"
                  step="0.5"
                  value={wFloorMarginPct}
                  onChange={(e) => setWFloorMarginPct(Number(e.target.value))}
                  className="w-full border border-[#E5DAC9] bg-white px-2.5 py-2"
                />
              </label>
              <label>
                <span className="mb-1 block font-semibold uppercase text-[#59524C]">Payment Fee %</span>
                <input
                  type="number"
                  step="0.1"
                  value={wPaymentFeePct}
                  onChange={(e) => setWPaymentFeePct(Number(e.target.value))}
                  className="w-full border border-[#E5DAC9] bg-white px-2.5 py-2"
                />
              </label>
              <label>
                <span className="mb-1 block font-semibold uppercase text-[#59524C]">Rounding Mode</span>
                <select
                  value={wRounding}
                  onChange={(e) => setWRounding(e.target.value as RoundingMode)}
                  className="w-full border border-[#E5DAC9] bg-white px-2.5 py-2"
                >
                  {ROUNDING_MODES.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </div>

          {/* Line Items */}
          <div className="space-y-3 border border-[#E5DAC9] bg-[#FAF6EE] p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-editorial text-xl font-semibold">Costing Line Items</h3>
              <div className="flex flex-wrap gap-2">
                {rates.length > 0 && (
                  <select
                    defaultValue=""
                    onChange={(e) => {
                      const rt = rates.find((r) => r.id === e.target.value);
                      if (!rt) return;
                      setWLines((prev) => [
                        ...prev,
                        {
                          id: `rate-${Date.now()}`,
                          supplierRateId: rt.id,
                          supplierName: rt.supplierName,
                          itemType: rt.itemType,
                          title: rt.title,
                          pricingBasis: rt.pricingBasis,
                          currency: rt.currency,
                          netRateCents: rt.netRateCents,
                          childUnder11Cents: rt.childUnder11Cents,
                          child11PlusCents: rt.child11PlusCents,
                          singleSupplementCents: rt.singleSupplementCents,
                          vehicleCapacity: rt.vehicleCapacity,
                          validFrom: rt.validFrom,
                          validTo: rt.validTo,
                          isVerified: rt.isVerified,
                          isManual: false,
                          isComplimentary: rt.isComplimentary,
                        },
                      ]);
                      e.target.value = "";
                    }}
                    className="border border-[#D96B16] bg-white px-2.5 py-1.5 font-semibold"
                  >
                    <option value="">+ Insert Supplier Rate Card…</option>
                    {rates.map((r) => (
                      <option key={r.id} value={r.id}>
                        [{r.itemType}] {r.title} — {r.currency}{" "}
                        {(r.netRateCents / 100).toFixed(0)} ({r.pricingBasis})
                      </option>
                    ))}
                  </select>
                )}
                <button
                  type="button"
                  onClick={() =>
                    setWLines((prev) => [
                      ...prev,
                      {
                        id: `man-${Date.now()}`,
                        supplierName: "Manual Supplier",
                        itemType: "ACTIVITY",
                        title: "Custom Activity / Transfer",
                        pricingBasis: "PER_PERSON",
                        currency: "USD",
                        netRateCents: 10000,
                        isVerified: false,
                        isManual: true,
                      },
                    ])
                  }
                  className="inline-flex items-center gap-1 border border-[#161412] bg-white px-3 py-1.5 font-semibold uppercase"
                >
                  <Plus className="h-3.5 w-3.5" /> Add Manual Line
                </button>
              </div>
            </div>

            <div className="space-y-2">
              {wLines.map((line, idx) => (
                <div
                  key={line.id}
                  className="grid gap-2 border border-[#E5DAC9] bg-white p-3 sm:grid-cols-12 sm:items-center"
                >
                  <input
                    value={line.title}
                    onChange={(e) =>
                      setWLines((prev) =>
                        prev.map((x, i) => (i === idx ? { ...x, title: e.target.value } : x))
                      )
                    }
                    placeholder="Line title"
                    className="border border-[#E5DAC9] px-2 py-1.5 sm:col-span-3"
                  />
                  <select
                    value={line.itemType}
                    onChange={(e) =>
                      setWLines((prev) =>
                        prev.map((x, i) =>
                          i === idx
                            ? { ...x, itemType: e.target.value as CostingLineItemInput["itemType"] }
                            : x
                        )
                      )
                    }
                    className="border border-[#E5DAC9] px-2 py-1.5 sm:col-span-2"
                  >
                    {["ACCOMMODATION", "ACTIVITY", "TRANSFER", "MEAL", "PARK_FEE", "OTHER"].map(
                      (t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      )
                    )}
                  </select>
                  <select
                    value={line.pricingBasis}
                    onChange={(e) =>
                      setWLines((prev) =>
                        prev.map((x, i) =>
                          i === idx
                            ? { ...x, pricingBasis: e.target.value as CostingPricingBasis }
                            : x
                        )
                      )
                    }
                    className="border border-[#E5DAC9] px-2 py-1.5 sm:col-span-2"
                  >
                    {COSTING_PRICING_BASES.map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>
                  <select
                    value={line.currency}
                    onChange={(e) =>
                      setWLines((prev) =>
                        prev.map((x, i) => (i === idx ? { ...x, currency: e.target.value } : x))
                      )
                    }
                    className="border border-[#E5DAC9] px-2 py-1.5 sm:col-span-1"
                  >
                    {["USD", "ZAR", "GBP", "EUR", "AUD", "ZWG"].map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                  <input
                    type="number"
                    value={Math.round(line.netRateCents / 100)}
                    onChange={(e) =>
                      setWLines((prev) =>
                        prev.map((x, i) =>
                          i === idx
                            ? { ...x, netRateCents: Math.max(0, Number(e.target.value) * 100) }
                            : x
                        )
                      )
                    }
                    title="Net rate (whole units)"
                    className="border border-[#E5DAC9] px-2 py-1.5 sm:col-span-1"
                  />
                  <input
                    type="number"
                    min={1}
                    value={line.dayNumber ?? ""}
                    placeholder="Day"
                    onChange={(e) =>
                      setWLines((prev) =>
                        prev.map((x, i) =>
                          i === idx
                            ? { ...x, dayNumber: e.target.value ? Number(e.target.value) : null }
                            : x
                        )
                      )
                    }
                    className="border border-[#E5DAC9] px-2 py-1.5 sm:col-span-1"
                  />
                  <label className="flex items-center gap-1 sm:col-span-1">
                    <input
                      type="checkbox"
                      checked={Boolean(line.isVerified)}
                      onChange={(e) =>
                        setWLines((prev) =>
                          prev.map((x, i) =>
                            i === idx ? { ...x, isVerified: e.target.checked } : x
                          )
                        )
                      }
                    />
                    <span>Verif</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => setWLines((prev) => prev.filter((_, i) => i !== idx))}
                    className="inline-flex justify-center border border-red-200 px-2 py-1.5 text-red-700 sm:col-span-1"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-2 pt-2">
              <button
                type="button"
                onClick={() => void runCalculation()}
                className="inline-flex items-center gap-1.5 bg-[#D96B16] px-4 py-2 font-semibold text-white uppercase"
              >
                <Calculator className="h-3.5 w-3.5" /> Calculate Costing &amp; Scenarios
              </button>
              <button
                type="button"
                onClick={() => void saveCosting("SAVE")}
                className="bg-[#161412] px-4 py-2 font-semibold text-[#FAF6EE] uppercase"
              >
                Save Draft Costing
              </button>
              <button
                type="button"
                onClick={() => void saveCosting("SAVE_NEW_JOURNEY_DRAFT")}
                className="border border-[#161412] bg-white px-4 py-2 font-semibold uppercase"
              >
                Save as New Safari Journey Draft
              </button>
              {canApproveRates && wJourneyId && (
                <button
                  type="button"
                  onClick={() => void saveCosting("PUBLISH_TO_JOURNEY")}
                  className="inline-flex items-center gap-1 border border-emerald-700 bg-emerald-50 px-4 py-2 font-semibold text-emerald-900 uppercase"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" /> Publish Selling Price to Journey
                </button>
              )}
            </div>
          </div>

          {calcResult && (
            <div className="space-y-4 border border-[#161412] bg-white p-5">
              {calcResult.blockingIssues.length > 0 && (
                <div className="border border-red-400 bg-red-50 p-3 text-red-900">
                  <p className="font-semibold uppercase">Blocking Issues:</p>
                  <ul className="mt-1 list-disc pl-4">
                    {calcResult.blockingIssues.map((b) => (
                      <li key={b}>{b}</li>
                    ))}
                  </ul>
                </div>
              )}
              {(calcResult.warnings.length > 0 || conflicts.length > 0) && (
                <div className="border border-amber-400 bg-amber-50 p-3 text-amber-900">
                  <p className="inline-flex items-center gap-1 font-semibold uppercase">
                    <AlertTriangle className="h-3.5 w-3.5" /> Warnings &amp; Schedule Conflicts
                  </p>
                  <ul className="mt-1 list-disc pl-4">
                    {[...calcResult.warnings, ...conflicts].map((w) => (
                      <li key={w}>{w}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="grid gap-3 sm:grid-cols-5">
                <div className="border border-[#E5DAC9] bg-[#FAF6EE] p-3">
                  <p className="text-[10px] text-[#59524C] uppercase">Total Net Cost</p>
                  <p className="font-editorial text-2xl font-semibold">
                    {formatUsd(calcResult.totalNetCostCents)}
                  </p>
                </div>
                <div className="border border-[#E5DAC9] bg-[#FAF6EE] p-3">
                  <p className="text-[10px] text-[#59524C] uppercase">Total Selling Price</p>
                  <p className="font-editorial text-2xl font-semibold text-[#D96B16]">
                    {formatUsd(calcResult.totalSellingPriceCents)}
                  </p>
                </div>
                <div className="border border-[#E5DAC9] bg-[#FAF6EE] p-3">
                  <p className="text-[10px] text-[#59524C] uppercase">Per Person</p>
                  <p className="font-editorial text-2xl font-semibold">
                    {formatUsd(calcResult.perPersonPriceCents)}
                  </p>
                </div>
                <div className="border border-[#E5DAC9] bg-[#FAF6EE] p-3">
                  <p className="text-[10px] text-[#59524C] uppercase">Net Profit (After Fees)</p>
                  <p className="font-editorial text-2xl font-semibold text-emerald-800">
                    {formatUsd(calcResult.netProfitCents)}
                  </p>
                </div>
                <div className="border border-[#E5DAC9] bg-[#FAF6EE] p-3">
                  <p className="text-[10px] text-[#59524C] uppercase">Net Margin</p>
                  <p className="font-editorial text-2xl font-semibold">
                    {(calcResult.marginBps / 100).toFixed(1)}%
                  </p>
                </div>
              </div>

              {/* Discount Simulator */}
              <div className="flex flex-wrap items-center gap-3 border-t border-[#E5DAC9] pt-3">
                <span className="font-semibold uppercase">Discount Simulator (%):</span>
                <input
                  type="number"
                  min={0}
                  max={50}
                  value={discountPct}
                  onChange={(e) => setDiscountPct(Number(e.target.value) || 0)}
                  className="w-20 border border-[#E5DAC9] px-2 py-1"
                />
                <button
                  type="button"
                  onClick={() => void runCalculation()}
                  className="border border-[#161412] px-3 py-1 font-semibold uppercase"
                >
                  Simulate
                </button>
                {discountSim && (
                  <span className={discountSim.breachesFloor ? "text-red-700 font-semibold" : "text-emerald-800"}>
                    Discounted Sell: {formatUsd(discountSim.discountedSellCents)} · Profit:{" "}
                    {formatUsd(discountSim.netProfitCents)} (
                    {(discountSim.marginBps / 100).toFixed(1)}%)
                    {discountSim.breachesFloor ? " — BREACHES FLOOR MARGIN" : ""}
                  </span>
                )}
              </div>

              {/* Group & Residency Scenarios */}
              {calcResult.scenarios.length > 0 && (
                <div>
                  <p className="mb-2 font-semibold uppercase text-[#59524C]">
                    Group Size &amp; Residency Scenarios
                  </p>
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse text-left">
                      <thead>
                        <tr className="border-b border-[#E5DAC9] text-[10px] uppercase text-[#59524C]">
                          <th className="py-1.5">Scenario</th>
                          <th className="py-1.5">Net Cost</th>
                          <th className="py-1.5">Total Sell</th>
                          <th className="py-1.5">Per Person</th>
                          <th className="py-1.5">Net Profit</th>
                          <th className="py-1.5">Margin</th>
                        </tr>
                      </thead>
                      <tbody>
                        {calcResult.scenarios.map((sc) => (
                          <tr key={sc.label} className="border-b border-[#E5DAC9]/60">
                            <td className="py-1.5 font-medium">{sc.label}</td>
                            <td className="py-1.5">{formatUsd(sc.totalNetCostCents)}</td>
                            <td className="py-1.5 font-semibold">{formatUsd(sc.totalSellingPriceCents)}</td>
                            <td className="py-1.5">{formatUsd(sc.perPersonPriceCents)}</td>
                            <td className="py-1.5">{formatUsd(sc.netProfitCents)}</td>
                            <td className="py-1.5">{(sc.marginBps / 100).toFixed(1)}%</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Lock & Issue Quotation */}
              <form
                onSubmit={issueLockedQuotation}
                className="grid gap-3 border-t border-[#E5DAC9] pt-4 sm:grid-cols-4"
              >
                <input
                  value={quoteClientName}
                  onChange={(e) => setQuoteClientName(e.target.value)}
                  placeholder={wTraveller || "Client Name"}
                  className="border border-[#E5DAC9] px-2.5 py-1.5"
                />
                <input
                  type="email"
                  value={quoteClientEmail}
                  onChange={(e) => setQuoteClientEmail(e.target.value)}
                  placeholder="Client Email (optional)"
                  className="border border-[#E5DAC9] px-2.5 py-1.5"
                />
                <select
                  value={quotePresentation}
                  onChange={(e) =>
                    setQuotePresentation(e.target.value as QuotationPresentationMode)
                  }
                  className="border border-[#E5DAC9] px-2.5 py-1.5"
                >
                  {PRESENTATION_MODES.map((m) => (
                    <option key={m} value={m}>
                      Presentation: {m}
                    </option>
                  ))}
                </select>
                <button
                  type="submit"
                  className="bg-[#161412] px-4 py-2 font-semibold text-[#FAF6EE] uppercase"
                >
                  Lock &amp; Issue Client Quote
                </button>
              </form>
            </div>
          )}
        </div>
      )}

      {subTab === "RATES" && (
        <div className="space-y-5">
          {canApproveRates && (
            <div className="grid gap-5 lg:grid-cols-2">
              <form
                onSubmit={createRate}
                className="space-y-3 border border-[#E5DAC9] bg-[#FAF6EE] p-5"
              >
                <h3 className="font-editorial text-xl font-semibold">Add Contracted Supplier Rate</h3>
                <div className="grid gap-2 sm:grid-cols-2">
                  <input
                    required
                    value={rSupplier}
                    onChange={(e) => setRSupplier(e.target.value)}
                    placeholder="Supplier / Operator Name"
                    className="border border-[#E5DAC9] bg-white px-2.5 py-1.5"
                  />
                  <select
                    value={rType}
                    onChange={(e) => setRType(e.target.value as SupplierRateRow["itemType"])}
                    className="border border-[#E5DAC9] bg-white px-2.5 py-1.5"
                  >
                    {["ACCOMMODATION", "ACTIVITY", "TRANSFER", "MEAL", "PARK_FEE", "OTHER"].map(
                      (t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      )
                    )}
                  </select>
                  <input
                    required
                    value={rTitle}
                    onChange={(e) => setRTitle(e.target.value)}
                    placeholder="Service / Room / Activity Title"
                    className="border border-[#E5DAC9] bg-white px-2.5 py-1.5 sm:col-span-2"
                  />
                  <select
                    value={rBasis}
                    onChange={(e) => setRBasis(e.target.value as CostingPricingBasis)}
                    className="border border-[#E5DAC9] bg-white px-2.5 py-1.5"
                  >
                    {COSTING_PRICING_BASES.map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>
                  <select
                    value={rResidency}
                    onChange={(e) => setRResidency(e.target.value)}
                    className="border border-[#E5DAC9] bg-white px-2.5 py-1.5"
                  >
                    <option value="ALL">All Residencies</option>
                    <option value="INTERNATIONAL">International</option>
                    <option value="ZIMBABWE_RESIDENT">Zimbabwe Resident</option>
                    <option value="REGIONAL_SADC">Regional SADC</option>
                  </select>
                  <input
                    value={rCurrency}
                    onChange={(e) => setRCurrency(e.target.value.toUpperCase())}
                    placeholder="Currency (USD/ZAR)"
                    className="border border-[#E5DAC9] bg-white px-2.5 py-1.5"
                  />
                  <input
                    required
                    type="number"
                    step="0.01"
                    value={rNetUsd}
                    onChange={(e) => setRNetUsd(e.target.value)}
                    placeholder="Net Rate"
                    className="border border-[#E5DAC9] bg-white px-2.5 py-1.5"
                  />
                  <input
                    type="number"
                    value={rChildU11}
                    onChange={(e) => setRChildU11(e.target.value)}
                    placeholder="Child <11 Net (opt)"
                    className="border border-[#E5DAC9] bg-white px-2.5 py-1.5"
                  />
                  <input
                    type="number"
                    value={rSingleSupp}
                    onChange={(e) => setRSingleSupp(e.target.value)}
                    placeholder="Single Supp/night (opt)"
                    className="border border-[#E5DAC9] bg-white px-2.5 py-1.5"
                  />
                  <input
                    type="number"
                    value={rVehicleCap}
                    onChange={(e) => setRVehicleCap(e.target.value)}
                    placeholder="Vehicle cap (opt)"
                    className="border border-[#E5DAC9] bg-white px-2.5 py-1.5"
                  />
                  <input
                    type="date"
                    value={rValidTo}
                    onChange={(e) => setRValidTo(e.target.value)}
                    className="border border-[#E5DAC9] bg-white px-2.5 py-1.5"
                  />
                </div>
                <div className="flex flex-wrap gap-4">
                  <label className="flex items-center gap-1.5">
                    <input
                      type="checkbox"
                      checked={rVerified}
                      onChange={(e) => setRVerified(e.target.checked)}
                    />
                    <span>Contract Verified</span>
                  </label>
                  <label className="flex items-center gap-1.5">
                    <input
                      type="checkbox"
                      checked={rComplimentary}
                      onChange={(e) => setRComplimentary(e.target.checked)}
                    />
                    <span>Complimentary ($0 allowed)</span>
                  </label>
                </div>
                <button
                  type="submit"
                  className="bg-[#161412] px-4 py-2 font-semibold text-[#FAF6EE] uppercase"
                >
                  Save Rate Card
                </button>
              </form>

              <div className="space-y-3 border border-[#E5DAC9] bg-[#FAF6EE] p-5">
                <h3 className="flex items-center gap-1.5 font-editorial text-xl font-semibold">
                  <FileSpreadsheet className="h-4 w-4 text-[#D96B16]" /> CSV Rate Sheet Importer
                </h3>
                <textarea
                  rows={6}
                  value={csvText}
                  onChange={(e) => setCsvText(e.target.value)}
                  className="w-full border border-[#E5DAC9] bg-white p-2 font-mono text-[11px]"
                />
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => void runCsv("CSV_DRY_RUN")}
                    className="border border-[#161412] bg-white px-3 py-1.5 font-semibold uppercase"
                  >
                    Dry-Run Preview
                  </button>
                  <button
                    type="button"
                    onClick={() => void runCsv("CSV_COMMIT")}
                    className="inline-flex items-center gap-1 bg-[#D96B16] px-3 py-1.5 font-semibold text-white uppercase"
                  >
                    <Upload className="h-3.5 w-3.5" /> Commit Import{" "}
                    {csvPreviewCount !== null ? `(${csvPreviewCount})` : ""}
                  </button>
                </div>
              </div>
            </div>
          )}

          <div className="space-y-2">
            {rates.map((r) => (
              <div
                key={r.id}
                className="flex flex-wrap items-center justify-between gap-3 border border-[#E5DAC9] bg-[#FAF6EE] p-4"
              >
                <div>
                  <p className="text-[11px] font-semibold text-[#B4520B] uppercase">
                    {r.itemType} · {r.supplierName} · {r.pricingBasis} · {r.residencyBand}
                  </p>
                  <p className="font-editorial text-lg font-semibold text-[#161412]">
                    {r.title} — {r.currency} {(r.netRateCents / 100).toFixed(2)}
                  </p>
                  <p className="text-[#59524C]">
                    {r.isVerified ? "Verified" : "Unverified"} ·{" "}
                    {r.validTo ? `Valid to ${r.validTo.slice(0, 10)}` : "Open validity"}
                  </p>
                </div>
                {canApproveRates && (
                  <button
                    type="button"
                    onClick={async () => {
                      await fetch("/api/admin/costing/supplier-rates", {
                        method: "PATCH",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ id: r.id, isVerified: !r.isVerified }),
                      });
                      await loadAll();
                    }}
                    className="border border-[#161412] bg-white px-3 py-1.5 font-semibold uppercase"
                  >
                    {r.isVerified ? "Mark Unverified" : "Verify Rate"}
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {subTab === "QUOTATIONS" && (
        <div className="space-y-4">
          {quotations.map((q) => (
            <div
              key={q.id}
              className="flex flex-wrap items-center justify-between gap-4 border border-[#E5DAC9] bg-[#FAF6EE] p-4"
            >
              <div>
                <p className="font-semibold text-[#B4520B] uppercase">
                  {q.referenceCode} · {q.status} · {q.presentationMode}
                </p>
                <h3 className="font-editorial text-xl font-semibold">{q.title}</h3>
                <p className="text-[#59524C]">
                  {q.clientName} · Total {formatUsd(q.totalSellingCents)} ({formatUsd(q.perPersonCents)} pp) · Valid until{" "}
                  {q.validUntil.slice(0, 10)}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={q.status}
                  onChange={async (e) => {
                    await fetch("/api/admin/costing/quotations", {
                      method: "PATCH",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ id: q.id, status: e.target.value }),
                    });
                    await loadAll();
                  }}
                  className="border border-[#E5DAC9] bg-white px-2.5 py-1.5 font-semibold"
                >
                  {QUOTATION_WORKFLOW_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
                {(["CLIENT", "ITINERARY", "INTERNAL"] as const).map((view) => (
                  <button
                    key={view}
                    type="button"
                    onClick={() => setPrintPreviewQuote({ quote: q, view })}
                    className="inline-flex items-center gap-1 border border-[#161412] bg-white px-2.5 py-1.5 font-semibold uppercase"
                  >
                    <Printer className="h-3 w-3" /> {view}
                  </button>
                ))}
                {q.whatsappSummary && (
                  <a
                    href={`https://wa.me/${(q.clientPhone || "").replace(/[^0-9]/g, "")}?text=${encodeURIComponent(
                      q.whatsappSummary
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 bg-emerald-700 px-3 py-1.5 font-semibold text-white uppercase"
                  >
                    <Send className="h-3 w-3" /> WhatsApp
                  </a>
                )}
              </div>
            </div>
          ))}

          {printPreviewQuote && (
            <div className="border-2 border-[#161412] bg-white p-6">
              <div className="mb-4 flex items-center justify-between border-b border-[#E5DAC9] pb-3">
                <div>
                  <p className="text-[11px] font-semibold text-[#D96B16] uppercase">
                    Printable / PDF Preview — {printPreviewQuote.view} VIEW
                  </p>
                  <h3 className="font-editorial text-2xl font-semibold">
                    {printPreviewQuote.quote.referenceCode} — {printPreviewQuote.quote.title}
                  </h3>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="bg-[#161412] px-3 py-1.5 font-semibold text-white uppercase"
                  >
                    Print / Save PDF
                  </button>
                  <button
                    type="button"
                    onClick={() => setPrintPreviewQuote(null)}
                    className="border border-[#E5DAC9] px-3 py-1.5"
                  >
                    Close
                  </button>
                </div>
              </div>
              <pre className="max-h-96 overflow-auto bg-[#FAF6EE] p-4 text-[11px]">
                {JSON.stringify(
                  printPreviewQuote.view === "INTERNAL"
                    ? printPreviewQuote.quote.internalSnapshot
                    : printPreviewQuote.quote.lockedSnapshot,
                  null,
                  2
                )}
              </pre>
            </div>
          )}
        </div>
      )}

      {subTab === "AUDIT" && (
        <div className="space-y-2">
          {auditLogs.map((log) => (
            <div
              key={log.id}
              className="flex flex-wrap items-center justify-between border border-[#E5DAC9] bg-[#FAF6EE] p-3"
            >
              <div>
                <p className="font-semibold text-[#161412]">
                  {log.entityType} · {log.action}
                </p>
                <p className="text-[#59524C]">
                  Actor: {log.actorEmail || "System"} · Entity: {log.entityId}
                </p>
              </div>
              <span className="text-[#766D64]">{log.createdAt.slice(0, 19).replace("T", " ")}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
