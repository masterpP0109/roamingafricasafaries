"use client";

import { useMemo, useState } from "react";
import { Check, Copy, Edit3, Plus, ShieldAlert, Trash2 } from "lucide-react";
import {
  formatExperiencePriceDisplay,
  formatUsd,
  formatUsdWithPrefix,
} from "@/lib/money";
import { CmsMediaPicker } from "@/components/admin/CmsMediaPicker";
import { CmsGalleryManager } from "@/components/admin/CmsGalleryManager";

export type AdminExperienceRow = {
  id: string;
  slug: string;
  title: string;
  subtitle?: string;
  shortDescription?: string;
  overview?: string;
  whySpecial?: string;
  durationLabel?: string;
  departureSchedule?: string;
  seasonalAvailability?: string;
  highlights?: string[];
  inclusions?: string[];
  exclusions?: string[];
  practicalInfo?: string;
  featuredImage?: string;
  galleryImages?: string[];
  isFeatured?: boolean;
  sortOrder?: number;
  category: "AIR" | "LAND" | "WATER";
  destinationId?: string;
  intensity?: "GENTLE" | "MODERATE" | "ACTIVE" | "ADVENTURE";
  minAge?: number;
  maxAge?: number | null;
  maxCapacity?: number;
  familySuitable?: boolean;
  accessibleFriendly?: boolean;
  motivations?: string[];
  timeline?: Array<{ time: string; title: string; description: string }>;
  faqs?: Array<{ question: string; answer: string }>;
  seoTitle?: string | null;
  seoDescription?: string | null;
  ogImage?: string | null;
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
  destinations?: Array<{ id: string; name: string }>;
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
  destinations = [],
  canEdit,
  isFinanceOrAdmin,
  onRefresh,
  onNotice,
}: Props) {
  const [filter, setFilter] = useState<"ALL" | "PENDING_APPROVAL" | "APPROVED" | "FEES_TBC">("ALL");
  const [search, setSearch] = useState("");
  const [copiedChecklist, setCopiedChecklist] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editorMode, setEditorMode] = useState<"PRICING" | "CONTENT">("PRICING");
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // New Experience Form State
  const [showCreate, setShowCreate] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newSlug, setNewSlug] = useState("");
  const [newSubtitle, setNewSubtitle] = useState("");
  const [newCategory, setNewCategory] = useState<"AIR" | "LAND" | "WATER">("LAND");
  const [newDestId, setNewDestId] = useState(destinations[0]?.id || "");
  const [newDuration, setNewDuration] = useState("Half Day (3–4 hours)");
  const [newPriceUsd, setNewPriceUsd] = useState("");
  const [newShortDesc, setNewShortDesc] = useState("");
  const [newImage, setNewImage] = useState("/images/hero-victoria-falls.jpg");

  // Content & Media edit fields
  const [subtitle, setSubtitle] = useState("");
  const [shortDescription, setShortDescription] = useState("");
  const [overview, setOverview] = useState("");
  const [whySpecial, setWhySpecial] = useState("");
  const [durationLabel, setDurationLabel] = useState("");
  const [departureSchedule, setDepartureSchedule] = useState("");
  const [seasonalAvailability, setSeasonalAvailability] = useState("");
  const [highlightsText, setHighlightsText] = useState("");
  const [inclusionsText, setInclusionsText] = useState("");
  const [exclusionsText, setExclusionsText] = useState("");
  const [practicalInfo, setPracticalInfo] = useState("");
  const [featuredImage, setFeaturedImage] = useState("");
  const [galleryImages, setGalleryImages] = useState<string[]>([]);
  const [expCategory, setExpCategory] = useState<"AIR" | "LAND" | "WATER">("LAND");
  const [destinationId, setDestinationId] = useState(destinations[0]?.id || "");
  const [intensity, setIntensity] = useState<"GENTLE" | "MODERATE" | "ACTIVE" | "ADVENTURE">("MODERATE");
  const [minAgeStr, setMinAgeStr] = useState("0");
  const [maxAgeStr, setMaxAgeStr] = useState("");
  const [maxCapacityStr, setMaxCapacityStr] = useState("20");
  const [familySuitable, setFamilySuitable] = useState(true);
  const [accessibleFriendly, setAccessibleFriendly] = useState(false);
  const [motivations, setMotivations] = useState<string[]>([]);
  const [timeline, setTimeline] = useState<Array<{ time: string; title: string; description: string }>>([]);
  const [faqs, setFaqs] = useState<Array<{ question: string; answer: string }>>([]);
  const [seoTitle, setSeoTitle] = useState("");
  const [seoDescription, setSeoDescription] = useState("");
  const [ogImage, setOgImage] = useState("");
  const [isFeatured, setIsFeatured] = useState(false);
  const [sortOrderStr, setSortOrderStr] = useState("100");
  const [publishStatus, setPublishStatus] = useState("PUBLISHED");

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
    setEditorMode("PRICING");
    setFormError(null);
    setTitle(exp.title);
    setSubtitle(exp.subtitle || "");
    setShortDescription(exp.shortDescription || "");
    setOverview(exp.overview || "");
    setWhySpecial(exp.whySpecial || "");
    setDurationLabel(exp.durationLabel || "");
    setDepartureSchedule(exp.departureSchedule || "");
    setSeasonalAvailability(exp.seasonalAvailability || "");
    setHighlightsText((exp.highlights || []).join("\n"));
    setInclusionsText((exp.inclusions || []).join("\n"));
    setExclusionsText((exp.exclusions || []).join("\n"));
    setPracticalInfo(exp.practicalInfo || "");
    setFeaturedImage(exp.featuredImage || "/images/hero-victoria-falls.jpg");
    setGalleryImages(exp.galleryImages || []);
    setExpCategory(exp.category || "LAND");
    setDestinationId(exp.destinationId || destinations[0]?.id || "");
    setIntensity(exp.intensity || "MODERATE");
    setMinAgeStr(String(exp.minAge ?? 0));
    setMaxAgeStr(exp.maxAge != null ? String(exp.maxAge) : "");
    setMaxCapacityStr(String(exp.maxCapacity ?? 20));
    setFamilySuitable(exp.familySuitable ?? true);
    setAccessibleFriendly(exp.accessibleFriendly ?? false);
    setMotivations(Array.isArray(exp.motivations) ? exp.motivations : []);
    setTimeline(
      Array.isArray(exp.timeline)
        ? exp.timeline.map((step) => ({
            time: String(step?.time || ""),
            title: String(step?.title || ""),
            description: String(step?.description || ""),
          }))
        : []
    );
    setFaqs(
      Array.isArray(exp.faqs)
        ? exp.faqs.map((faq) => ({
            question: String(faq?.question || ""),
            answer: String(faq?.answer || ""),
          }))
        : []
    );
    setSeoTitle(exp.seoTitle || "");
    setSeoDescription(exp.seoDescription || "");
    setOgImage(exp.ogImage || "");
    setIsFeatured(Boolean(exp.isFeatured));
    setSortOrderStr(String(exp.sortOrder ?? 100));
    setPublishStatus(exp.status || "PUBLISHED");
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

  async function createExperience(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFormError(null);
    try {
      const slugVal =
        newSlug.trim() ||
        newTitle
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, "");
      const res = await fetch("/api/admin/experiences", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: newTitle.trim(),
          slug: slugVal,
          subtitle: newSubtitle.trim() || newTitle.trim(),
          category: newCategory,
          destinationId: newDestId || destinations[0]?.id,
          durationLabel: newDuration.trim() || "Half Day",
          priceCents: dollarsInputToCents(newPriceUsd),
          shortDescription: newShortDesc.trim(),
          overview: newShortDesc.trim(),
          whySpecial: newShortDesc.trim(),
          featuredImage: newImage.trim() || "/images/hero-victoria-falls.jpg",
          status: "PUBLISHED",
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setFormError(data.error || "Unable to create experience.");
        return;
      }
      setShowCreate(false);
      setNewTitle("");
      setNewSlug("");
      setNewSubtitle("");
      setNewShortDesc("");
      setNewPriceUsd("");
      onNotice(`Created experience "${newTitle}".`);
      onRefresh();
    } finally {
      setSaving(false);
    }
  }

  async function saveExperience(id: string) {
    setSaving(true);
    setFormError(null);
    try {
      const payload: Record<string, unknown> = {
        title: title.trim(),
        subtitle: subtitle.trim() || undefined,
        shortDescription: shortDescription.trim() || undefined,
        overview: overview.trim() || undefined,
        whySpecial: whySpecial.trim() || undefined,
        durationLabel: durationLabel.trim() || undefined,
        departureSchedule: departureSchedule.trim() || undefined,
        seasonalAvailability: seasonalAvailability.trim() || undefined,
        highlights: highlightsText
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean),
        inclusions: inclusionsText
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean),
        exclusions: exclusionsText
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean),
        practicalInfo: practicalInfo.trim() || undefined,
        featuredImage: featuredImage.trim() || undefined,
        galleryImages,
        category: expCategory,
        destinationId: destinationId || undefined,
        intensity,
        minAge: Math.max(0, Number.parseInt(minAgeStr, 10) || 0),
        maxAge: maxAgeStr.trim() ? Math.max(0, Number.parseInt(maxAgeStr, 10) || 0) : null,
        maxCapacity: Math.max(1, Number.parseInt(maxCapacityStr, 10) || 20),
        familySuitable,
        accessibleFriendly,
        motivations,
        timeline: timeline
          .map((s) => ({
            time: s.time.trim(),
            title: s.title.trim(),
            description: s.description.trim(),
          }))
          .filter((s) => s.title.length > 0),
        faqs: faqs
          .map((f) => ({
            question: f.question.trim(),
            answer: f.answer.trim(),
          }))
          .filter((f) => f.question.length >= 2 && f.answer.length >= 2),
        seoTitle: seoTitle.trim() || null,
        seoDescription: seoDescription.trim() || null,
        ogImage: ogImage.trim() || null,
        isFeatured,
        sortOrder: Number.parseInt(sortOrderStr, 10) || 100,
        status: publishStatus,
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
          <div className="flex flex-wrap gap-2">
            {canEdit && destinations.length > 0 && (
              <button
                type="button"
                onClick={() => setShowCreate((p) => !p)}
                className="inline-flex items-center gap-1.5 bg-[#D96B16] px-4 py-2 text-xs font-semibold tracking-wider text-white uppercase hover:bg-[#B4520B]"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Experience</span>
              </button>
            )}
            <button
              type="button"
              onClick={copyPricingChecklist}
              className="inline-flex items-center gap-1.5 border border-[#161412] bg-white px-4 py-2 text-xs font-semibold tracking-wider text-[#161412] uppercase hover:bg-[#161412] hover:text-[#FAF6EE]"
            >
              {copiedChecklist ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copiedChecklist ? "Checklist Copied" : "Copy Pricing Checklist"}</span>
            </button>
          </div>
        </div>

        {showCreate && (
          <form
            onSubmit={createExperience}
            className="mt-4 space-y-3 border border-[#D96B16] bg-white p-4 text-xs"
          >
            <p className="font-editorial text-xl font-semibold text-[#161412]">
              Create New Experience
            </p>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <input
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Experience Title"
                className="border border-[#E5DAC9] px-2.5 py-1.5"
              />
              <input
                value={newSlug}
                onChange={(e) => setNewSlug(e.target.value)}
                placeholder="url-slug (optional)"
                className="border border-[#E5DAC9] px-2.5 py-1.5"
              />
              <select
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value as "AIR" | "LAND" | "WATER")}
                className="border border-[#E5DAC9] px-2.5 py-1.5"
              >
                <option value="AIR">AIR</option>
                <option value="LAND">LAND</option>
                <option value="WATER">WATER</option>
              </select>
              <select
                value={newDestId || destinations[0]?.id || ""}
                onChange={(e) => setNewDestId(e.target.value)}
                className="border border-[#E5DAC9] px-2.5 py-1.5"
              >
                {destinations.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <input
                value={newSubtitle}
                onChange={(e) => setNewSubtitle(e.target.value)}
                placeholder="Subtitle / tagline"
                className="border border-[#E5DAC9] px-2.5 py-1.5"
              />
              <input
                value={newDuration}
                onChange={(e) => setNewDuration(e.target.value)}
                placeholder="Duration (e.g. 2.5 hours)"
                className="border border-[#E5DAC9] px-2.5 py-1.5"
              />
              <input
                value={newPriceUsd}
                onChange={(e) => setNewPriceUsd(e.target.value)}
                placeholder="Price USD (blank = On Request)"
                className="border border-[#E5DAC9] px-2.5 py-1.5"
              />
            </div>
            <textarea
              required
              rows={2}
              value={newShortDesc}
              onChange={(e) => setNewShortDesc(e.target.value)}
              placeholder="Overview description..."
              className="w-full border border-[#E5DAC9] px-2.5 py-1.5"
            />
            <CmsMediaPicker
              label="Featured Image"
              value={newImage}
              onChange={setNewImage}
            />
            <div className="flex gap-2">
              <button
                type="submit"
                disabled={saving}
                className="bg-[#161412] px-4 py-2 font-semibold text-white uppercase"
              >
                Create &amp; Publish
              </button>
              <button
                type="button"
                onClick={() => setShowCreate(false)}
                className="border border-[#E5DAC9] px-4 py-2 font-semibold uppercase"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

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
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={async () => {
                          const r = await fetch(`/api/admin/experiences/${exp.id}`, {
                            method: "POST",
                          });
                          if (r.ok) {
                            onNotice(`Duplicated "${exp.title}" as DRAFT copy.`);
                            onRefresh();
                          } else {
                            onNotice("Unable to duplicate experience.");
                          }
                        }}
                        className="inline-flex items-center gap-1 border border-[#E5DAC9] bg-white px-2.5 py-1.5 text-xs font-semibold uppercase hover:border-[#161412]"
                        title="Duplicate Experience"
                      >
                        <Copy className="h-3.5 w-3.5" />
                        <span>Duplicate</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => (isEditing ? setEditingId(null) : openEditor(exp))}
                        className="inline-flex items-center gap-1 border border-[#161412] bg-white px-3 py-1.5 text-xs font-semibold uppercase hover:bg-[#161412] hover:text-[#FAF6EE]"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                        <span>{isEditing ? "Close" : "Edit & Price"}</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {isEditing && (
                <div className="mt-4 space-y-4 border-t border-[#E5DAC9] bg-white p-4 text-xs">
                  <div className="flex flex-wrap gap-2 border-b border-[#E5DAC9] pb-2">
                    <button
                      type="button"
                      onClick={() => setEditorMode("PRICING")}
                      className={`px-3 py-1 font-semibold uppercase ${
                        editorMode === "PRICING"
                          ? "bg-[#161412] text-white"
                          : "border border-[#E5DAC9] bg-[#FAF6EE]"
                      }`}
                    >
                      Pricing &amp; Approval
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditorMode("CONTENT")}
                      className={`px-3 py-1 font-semibold uppercase ${
                        editorMode === "CONTENT"
                          ? "bg-[#D96B16] text-white"
                          : "border border-[#E5DAC9] bg-[#FAF6EE]"
                      }`}
                    >
                      Content, Details &amp; Image
                    </button>
                  </div>
                  {formError && (
                    <div className="flex items-start gap-2 border border-red-300 bg-red-50 p-3 text-red-900">
                      <ShieldAlert className="h-4 w-4 shrink-0" />
                      <span>{formError}</span>
                    </div>
                  )}

                  {editorMode === "CONTENT" ? (
                    <div className="space-y-3">
                      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                        <div>
                          <label className="block font-semibold uppercase">Title</label>
                          <input
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            className="mt-1 w-full border border-[#E5DAC9] px-2.5 py-1.5"
                          />
                        </div>
                        <div>
                          <label className="block font-semibold uppercase">Subtitle</label>
                          <input
                            value={subtitle}
                            onChange={(e) => setSubtitle(e.target.value)}
                            className="mt-1 w-full border border-[#E5DAC9] px-2.5 py-1.5"
                          />
                        </div>
                        <div>
                          <label className="block font-semibold uppercase">Duration</label>
                          <input
                            value={durationLabel}
                            onChange={(e) => setDurationLabel(e.target.value)}
                            className="mt-1 w-full border border-[#E5DAC9] px-2.5 py-1.5"
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="block font-semibold uppercase">Sort</label>
                            <input
                              type="number"
                              value={sortOrderStr}
                              onChange={(e) => setSortOrderStr(e.target.value)}
                              className="mt-1 w-full border border-[#E5DAC9] px-2 py-1.5"
                            />
                          </div>
                          <div>
                            <label className="block font-semibold uppercase">Status</label>
                            <select
                              value={publishStatus}
                              onChange={(e) => setPublishStatus(e.target.value)}
                              className="mt-1 w-full border border-[#E5DAC9] px-2 py-1.5"
                            >
                              <option value="PUBLISHED">PUBLISHED</option>
                              <option value="DRAFT">DRAFT</option>
                            </select>
                          </div>
                        </div>
                      </div>
                      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
                        <div>
                          <label className="block font-semibold uppercase">Category</label>
                          <select
                            value={expCategory}
                            onChange={(e) =>
                              setExpCategory(e.target.value as "AIR" | "LAND" | "WATER")
                            }
                            className="mt-1 w-full border border-[#E5DAC9] px-2 py-1.5"
                          >
                            <option value="AIR">AIR</option>
                            <option value="LAND">LAND</option>
                            <option value="WATER">WATER</option>
                          </select>
                        </div>
                        <div>
                          <label className="block font-semibold uppercase">Destination</label>
                          <select
                            value={destinationId}
                            onChange={(e) => setDestinationId(e.target.value)}
                            className="mt-1 w-full border border-[#E5DAC9] px-2 py-1.5"
                          >
                            {destinations.map((d) => (
                              <option key={d.id} value={d.id}>
                                {d.name}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="block font-semibold uppercase">Intensity</label>
                          <select
                            value={intensity}
                            onChange={(e) =>
                              setIntensity(
                                e.target.value as
                                  | "GENTLE"
                                  | "MODERATE"
                                  | "ACTIVE"
                                  | "ADVENTURE"
                              )
                            }
                            className="mt-1 w-full border border-[#E5DAC9] px-2 py-1.5"
                          >
                            <option value="GENTLE">GENTLE</option>
                            <option value="MODERATE">MODERATE</option>
                            <option value="ACTIVE">ACTIVE</option>
                            <option value="ADVENTURE">ADVENTURE</option>
                          </select>
                        </div>
                        <div>
                          <label className="block font-semibold uppercase">Min Age</label>
                          <input
                            type="number"
                            min={0}
                            value={minAgeStr}
                            onChange={(e) => setMinAgeStr(e.target.value)}
                            className="mt-1 w-full border border-[#E5DAC9] px-2 py-1.5"
                          />
                        </div>
                        <div>
                          <label className="block font-semibold uppercase">Max Age</label>
                          <input
                            type="number"
                            min={0}
                            value={maxAgeStr}
                            onChange={(e) => setMaxAgeStr(e.target.value)}
                            placeholder="Optional"
                            className="mt-1 w-full border border-[#E5DAC9] px-2 py-1.5"
                          />
                        </div>
                        <div>
                          <label className="block font-semibold uppercase">Max Capacity</label>
                          <input
                            type="number"
                            min={1}
                            value={maxCapacityStr}
                            onChange={(e) => setMaxCapacityStr(e.target.value)}
                            className="mt-1 w-full border border-[#E5DAC9] px-2 py-1.5"
                          />
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-4 border border-[#E5DAC9] bg-[#FAF6EE] px-3 py-2">
                        <label className="inline-flex items-center gap-1.5 font-semibold">
                          <input
                            type="checkbox"
                            checked={familySuitable}
                            onChange={(e) => setFamilySuitable(e.target.checked)}
                            className="accent-[#D96B16]"
                          />
                          <span>Family Suitable</span>
                        </label>
                        <label className="inline-flex items-center gap-1.5 font-semibold">
                          <input
                            type="checkbox"
                            checked={accessibleFriendly}
                            onChange={(e) => setAccessibleFriendly(e.target.checked)}
                            className="accent-[#D96B16]"
                          />
                          <span>Accessible Friendly</span>
                        </label>
                        <span className="font-semibold uppercase text-[#59524C]">
                          Motivations:
                        </span>
                        {[
                          "wildlife",
                          "romance",
                          "adventure",
                          "family",
                          "photography",
                          "relaxation",
                        ].map((mot) => {
                          const checked = motivations.includes(mot);
                          return (
                            <label key={mot} className="inline-flex items-center gap-1 capitalize">
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={(e) =>
                                  setMotivations((prev) =>
                                    e.target.checked
                                      ? [...prev, mot]
                                      : prev.filter((item) => item !== mot)
                                  )
                                }
                                className="accent-[#D96B16]"
                              />
                              <span>{mot}</span>
                            </label>
                          );
                        })}
                      </div>
                      <textarea
                        rows={2}
                        value={shortDescription}
                        onChange={(e) => setShortDescription(e.target.value)}
                        placeholder="Short card summary"
                        className="w-full border border-[#E5DAC9] px-2.5 py-1.5"
                      />
                      <div className="grid gap-3 sm:grid-cols-2">
                        <textarea
                          rows={3}
                          value={overview}
                          onChange={(e) => setOverview(e.target.value)}
                          placeholder="Full detail page overview"
                          className="w-full border border-[#E5DAC9] px-2.5 py-1.5"
                        />
                        <textarea
                          rows={3}
                          value={whySpecial}
                          onChange={(e) => setWhySpecial(e.target.value)}
                          placeholder="Why this experience is special"
                          className="w-full border border-[#E5DAC9] px-2.5 py-1.5"
                        />
                      </div>
                      <div className="grid gap-3 sm:grid-cols-3">
                        <textarea
                          rows={3}
                          value={highlightsText}
                          onChange={(e) => setHighlightsText(e.target.value)}
                          placeholder="Highlights (one per line)"
                          className="border border-[#E5DAC9] px-2.5 py-1.5"
                        />
                        <textarea
                          rows={3}
                          value={inclusionsText}
                          onChange={(e) => setInclusionsText(e.target.value)}
                          placeholder="Inclusions (one per line)"
                          className="border border-[#E5DAC9] px-2.5 py-1.5"
                        />
                        <textarea
                          rows={3}
                          value={exclusionsText}
                          onChange={(e) => setExclusionsText(e.target.value)}
                          placeholder="Exclusions (one per line)"
                          className="border border-[#E5DAC9] px-2.5 py-1.5"
                        />
                      </div>
                      <div className="grid gap-3 sm:grid-cols-3">
                        <input
                          value={departureSchedule}
                          onChange={(e) => setDepartureSchedule(e.target.value)}
                          placeholder="Departure schedule"
                          className="border border-[#E5DAC9] px-2.5 py-1.5"
                        />
                        <input
                          value={seasonalAvailability}
                          onChange={(e) => setSeasonalAvailability(e.target.value)}
                          placeholder="Seasonal availability"
                          className="border border-[#E5DAC9] px-2.5 py-1.5"
                        />
                        <input
                          value={practicalInfo}
                          onChange={(e) => setPracticalInfo(e.target.value)}
                          placeholder="Practical notes"
                          className="border border-[#E5DAC9] px-2.5 py-1.5"
                        />
                      </div>
                      <CmsMediaPicker
                        label="Featured Experience Photo"
                        value={featuredImage}
                        onChange={setFeaturedImage}
                      />
                      <CmsGalleryManager
                        label="Experience Multi-Photo Gallery"
                        images={galleryImages}
                        featuredImage={featuredImage}
                        onChange={setGalleryImages}
                        onSetFeatured={setFeaturedImage}
                        defaultCategory="Experiences"
                      />

                      <div className="space-y-2 border border-[#E5DAC9] bg-[#FAF6EE] p-3">
                        <div className="flex items-center justify-between">
                          <span className="font-semibold uppercase text-[#161412]">
                            Experience Timeline ({timeline.length} steps)
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              setTimeline((prev) => [
                                ...prev,
                                { time: "", title: "", description: "" },
                              ])
                            }
                            className="inline-flex items-center gap-1 border border-[#161412] bg-white px-2 py-1 text-[11px] font-semibold uppercase"
                          >
                            <Plus className="h-3 w-3" />
                            <span>Add Timeline Step</span>
                          </button>
                        </div>
                        {timeline.map((step, idx) => (
                          <div
                            key={idx}
                            className="grid gap-2 border border-[#E5DAC9] bg-white p-2 sm:grid-cols-12"
                          >
                            <input
                              value={step.time}
                              onChange={(e) =>
                                setTimeline((prev) =>
                                  prev.map((row, i) =>
                                    i === idx ? { ...row, time: e.target.value } : row
                                  )
                                )
                              }
                              placeholder="Time (e.g. 06:00)"
                              className="border border-[#E5DAC9] px-2 py-1 sm:col-span-2"
                            />
                            <input
                              value={step.title}
                              onChange={(e) =>
                                setTimeline((prev) =>
                                  prev.map((row, i) =>
                                    i === idx ? { ...row, title: e.target.value } : row
                                  )
                                )
                              }
                              placeholder="Step title"
                              className="border border-[#E5DAC9] px-2 py-1 sm:col-span-4"
                            />
                            <input
                              value={step.description}
                              onChange={(e) =>
                                setTimeline((prev) =>
                                  prev.map((row, i) =>
                                    i === idx
                                      ? { ...row, description: e.target.value }
                                      : row
                                  )
                                )
                              }
                              placeholder="Step description"
                              className="border border-[#E5DAC9] px-2 py-1 sm:col-span-5"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                setTimeline((prev) => prev.filter((_, i) => i !== idx))
                              }
                              className="flex items-center justify-center border border-red-200 px-2 py-1 text-red-700 sm:col-span-1"
                              title="Remove step"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>

                      <div className="space-y-2 border border-[#E5DAC9] bg-[#FAF6EE] p-3">
                        <div className="flex items-center justify-between">
                          <span className="font-semibold uppercase text-[#161412]">
                            Experience FAQs ({faqs.length})
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              setFaqs((prev) => [...prev, { question: "", answer: "" }])
                            }
                            className="inline-flex items-center gap-1 border border-[#161412] bg-white px-2 py-1 text-[11px] font-semibold uppercase"
                          >
                            <Plus className="h-3 w-3" />
                            <span>Add FAQ</span>
                          </button>
                        </div>
                        {faqs.map((faq, idx) => (
                          <div
                            key={idx}
                            className="grid gap-2 border border-[#E5DAC9] bg-white p-2 sm:grid-cols-12"
                          >
                            <input
                              value={faq.question}
                              onChange={(e) =>
                                setFaqs((prev) =>
                                  prev.map((row, i) =>
                                    i === idx ? { ...row, question: e.target.value } : row
                                  )
                                )
                              }
                              placeholder="Question"
                              className="border border-[#E5DAC9] px-2 py-1 sm:col-span-5"
                            />
                            <input
                              value={faq.answer}
                              onChange={(e) =>
                                setFaqs((prev) =>
                                  prev.map((row, i) =>
                                    i === idx ? { ...row, answer: e.target.value } : row
                                  )
                                )
                              }
                              placeholder="Answer"
                              className="border border-[#E5DAC9] px-2 py-1 sm:col-span-6"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                setFaqs((prev) => prev.filter((_, i) => i !== idx))
                              }
                              className="flex items-center justify-center border border-red-200 px-2 py-1 text-red-700 sm:col-span-1"
                              title="Remove FAQ"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>

                      <div className="grid gap-3 sm:grid-cols-3">
                        <input
                          value={seoTitle}
                          onChange={(e) => setSeoTitle(e.target.value)}
                          placeholder="SEO Title override"
                          className="border border-[#E5DAC9] px-2.5 py-1.5"
                        />
                        <input
                          value={seoDescription}
                          onChange={(e) => setSeoDescription(e.target.value)}
                          placeholder="SEO Meta Description override"
                          className="border border-[#E5DAC9] px-2.5 py-1.5"
                        />
                        <input
                          value={ogImage}
                          onChange={(e) => setOgImage(e.target.value)}
                          placeholder="OG Social Image URL (optional)"
                          className="border border-[#E5DAC9] px-2.5 py-1.5"
                        />
                      </div>

                      <label className="inline-flex items-center gap-2 font-semibold">
                        <input
                          type="checkbox"
                          checked={isFeatured}
                          onChange={(e) => setIsFeatured(e.target.checked)}
                          className="accent-[#D96B16]"
                        />
                        <span>Feature on Homepage</span>
                      </label>
                    </div>
                  ) : (
                    <>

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
                    </>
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
                        {saving ? "Saving..." : "Save Experience"}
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

