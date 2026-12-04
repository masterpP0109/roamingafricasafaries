import {
  computeDepositAndBalance,
  isPromoWindowActive,
} from "@/lib/money";
import type { ResidencyFeeOption, ResidencyTierKey } from "@/lib/experience-pricing-catalog";

export type AgeBandInput = {
  label: string;
  minAge: number;
  maxAge: number;
  percentOfAdult: number;
  fixedPriceCents?: number | null;
  requiresConfirmation?: boolean;
  note?: string | null;
};

export type ProductVariantInput = {
  id: string;
  name: string;
  priceCents: number;
  statutoryFeeCents?: number;
  minParticipants?: number | null;
  isDefault?: boolean;
  isActive?: boolean;
};

export type PriceableExperienceInput = {
  id: string;
  title: string;
  priceCents: number | null;
  approvedSellingPriceCents?: number | null;
  priceDisplayMode?: "FIXED" | "FROM" | "RANGE" | "ON_REQUEST";
  statutoryFeeCents: number;
  compulsoryFeesConfirmed?: boolean;
  minAge: number;
  maxAge: number | null;
  minGroupSize: number;
  maxCapacity: number;
  pricingModel: "PER_PERSON" | "PER_GROUP" | "PER_VEHICLE" | "PER_BOAT";
  pricingApprovalStatus?: "PENDING_APPROVAL" | "APPROVED" | "NEEDS_REVISION" | "EXPIRED";
  verificationStatus?: "VERIFIED" | "NEEDS_OPERATOR_CONFIRMATION" | "UNVERIFIED";
  bookingMode?: "ASSISTED" | "INSTANT";
  promoPriceCents?: number | null;
  promoValidFrom?: string | Date | null;
  promoValidTo?: string | Date | null;
  rateValidFrom?: string | Date | null;
  rateValidTo?: string | Date | null;
  residencyPricing?: unknown;
  ageBands?: AgeBandInput[];
  variants?: ProductVariantInput[];
};

export type PricingRequestParams = {
  adultsCount: number;
  childrenCount: number;
  childAges?: number[];
  depositPercent?: number;
  travelDate?: string | Date | null;
  variantId?: string | null;
  residencyTier?: ResidencyTierKey | null;
  referenceNow?: Date;
};

export type AutoCheckoutEligibility = {
  eligible: boolean;
  reasons: string[];
};

export type CalculatedPriceResult = {
  currency: "USD";
  adultsCount: number;
  childrenCount: number;
  totalParticipants: number;
  unitPriceCents: number | null;
  standardUnitPriceCents: number | null;
  promoApplied: boolean;
  selectedVariantId: string | null;
  selectedVariantName: string | null;
  residencyTier: ResidencyTierKey | null;
  residencyFeeCents: number;
  compulsoryFeesConfirmed: boolean;
  hasUnknownChildRates: boolean;
  subtotalCents: number;
  statutoryFeesCents: number;
  totalCents: number;
  depositPercent: number;
  within30DaysOfTravel: boolean;
  depositCents: number;
  balanceCents: number;
  isQuoteOnly: boolean;
  autoCheckoutEligibility: AutoCheckoutEligibility;
  lineItems: Array<{
    title: string;
    quantity: number;
    unitPriceCents: number;
    totalCents: number;
  }>;
};

export class PricingValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "PricingValidationError";
  }
}

export function isWithin30DaysOfTravel(
  travelDate: string | Date | null | undefined,
  referenceNow: Date = new Date()
): boolean {
  if (!travelDate) return false;
  const target = travelDate instanceof Date ? travelDate : new Date(travelDate);
  if (Number.isNaN(target.getTime())) return false;
  const diffMs = target.getTime() - referenceNow.getTime();
  const diffDays = diffMs / (1000 * 60 * 60 * 24);
  return diffDays <= 30;
}

export function resolveEffectiveDepositPercent(
  configuredDepositPercent: number,
  travelDate: string | Date | null | undefined,
  referenceNow: Date = new Date()
): { effectiveDepositPercent: number; within30Days: boolean } {
  const within30Days = isWithin30DaysOfTravel(travelDate, referenceNow);
  return {
    effectiveDepositPercent: within30Days ? 100 : configuredDepositPercent,
    within30Days,
  };
}

export function isRateExpired(
  rateValidFrom: string | Date | null | undefined,
  rateValidTo: string | Date | null | undefined,
  checkDate: string | Date | null | undefined,
  referenceNow: Date = new Date()
): boolean {
  const target = checkDate
    ? checkDate instanceof Date
      ? checkDate
      : new Date(checkDate)
    : referenceNow;
  const effectiveTarget = Number.isNaN(target.getTime()) ? referenceNow : target;

  if (rateValidFrom) {
    const start = rateValidFrom instanceof Date ? rateValidFrom : new Date(rateValidFrom);
    if (!Number.isNaN(start.getTime()) && effectiveTarget.getTime() < start.getTime()) {
      return true;
    }
  }
  if (rateValidTo) {
    const end = rateValidTo instanceof Date ? rateValidTo : new Date(rateValidTo);
    if (!Number.isNaN(end.getTime()) && effectiveTarget.getTime() > end.getTime()) {
      return true;
    }
  }
  return false;
}

export function resolveActivePromoPriceCents(
  exp: Pick<PriceableExperienceInput, "promoPriceCents" | "promoValidFrom" | "promoValidTo">,
  checkDate?: string | Date | null,
  referenceNow: Date = new Date()
): number | null {
  const target = checkDate
    ? checkDate instanceof Date
      ? checkDate
      : new Date(checkDate)
    : referenceNow;
  const effectiveNow = Number.isNaN(target.getTime()) ? referenceNow : target;

  if (
    isPromoWindowActive(
      exp.promoPriceCents,
      exp.promoValidFrom,
      exp.promoValidTo,
      effectiveNow
    )
  ) {
    return exp.promoPriceCents ?? null;
  }
  return null;
}

export function parseResidencyOptions(raw: unknown): ResidencyFeeOption[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter(
    (item): item is ResidencyFeeOption =>
      Boolean(item) &&
      typeof item === "object" &&
      typeof (item as ResidencyFeeOption).tier === "string" &&
      typeof (item as ResidencyFeeOption).label === "string" &&
      typeof (item as ResidencyFeeOption).feeCents === "number"
  );
}

export function resolveChildPriceCents(
  adultPriceCents: number,
  age: number,
  ageBands?: AgeBandInput[]
): { priceCents: number; bandLabel: string; hasConfiguredBand: boolean; requiresConfirmation: boolean } {
  if (ageBands && ageBands.length > 0) {
    const matched = ageBands.find((b) => age >= b.minAge && age <= b.maxAge);
    if (matched) {
      const priceCents =
        typeof matched.fixedPriceCents === "number"
          ? matched.fixedPriceCents
          : Math.round((adultPriceCents * matched.percentOfAdult) / 100);
      return {
        priceCents,
        bandLabel: matched.label,
        hasConfiguredBand: true,
        requiresConfirmation: Boolean(matched.requiresConfirmation),
      };
    }
  }
  // Never invent or apply an automatic 50% child discount when no CMS age band is configured
  return {
    priceCents: adultPriceCents,
    bandLabel: "Child rate on request (adult benchmark)",
    hasConfiguredBand: false,
    requiresConfirmation: true,
  };
}

export function evaluateAutomaticCheckoutEligibility(
  experience: PriceableExperienceInput,
  options: {
    travelDate?: string | Date | null;
    referenceNow?: Date;
    hasUnknownChildRates?: boolean;
    residencyFeeUnconfirmed?: boolean;
    isQuoteOnly?: boolean;
  } = {}
): AutoCheckoutEligibility {
  const reasons: string[] = [];
  const now = options.referenceNow ?? new Date();

  if (experience.bookingMode !== "INSTANT") {
    reasons.push("Availability must be confirmed by a Victoria Falls specialist before payment.");
  }
  if (experience.pricingApprovalStatus !== "APPROVED") {
    reasons.push("Published benchmark pricing is awaiting management approval.");
  }
  const sellingPrice = experience.approvedSellingPriceCents ?? null;
  if (sellingPrice === null || sellingPrice <= 0 || options.isQuoteOnly) {
    reasons.push("Approved agency selling price is not finalized.");
  }
  if (experience.priceDisplayMode === "ON_REQUEST" || experience.priceDisplayMode === "RANGE") {
    reasons.push("Variable or on-request pricing requires a personalised quotation.");
  }
  if (!experience.compulsoryFeesConfirmed || options.residencyFeeUnconfirmed) {
    reasons.push("Compulsory National Parks or operator levies require confirmation before payment.");
  }
  if (experience.verificationStatus && experience.verificationStatus !== "VERIFIED") {
    reasons.push("Operator product details and pricing verification are incomplete.");
  }
  if (
    isRateExpired(experience.rateValidFrom, experience.rateValidTo, options.travelDate, now)
  ) {
    reasons.push(
      "Rate validity has expired or selected travel dates fall outside confirmed 2026 rate validity."
    );
  }
  if (options.hasUnknownChildRates) {
    reasons.push("Child rates for the selected ages require supplier confirmation.");
  }

  return {
    eligible: reasons.length === 0,
    reasons,
  };
}

export function calculateExperiencePrice(
  experience: PriceableExperienceInput,
  params: PricingRequestParams
): CalculatedPriceResult {
  const now = params.referenceNow ?? new Date();
  const adultsCount = Math.max(0, Math.floor(params.adultsCount));
  const childrenCount = Math.max(0, Math.floor(params.childrenCount));
  const totalParticipants = adultsCount + childrenCount;
  const baseDepositPercent = params.depositPercent ?? 30;
  const { effectiveDepositPercent, within30Days } = resolveEffectiveDepositPercent(
    baseDepositPercent,
    params.travelDate,
    now
  );

  const activeVariants = (experience.variants ?? []).filter((v) => v.isActive !== false);
  const selectedVariant =
    (params.variantId
      ? activeVariants.find((v) => v.id === params.variantId)
      : activeVariants.find((v) => v.isDefault) || activeVariants[0]) || null;

  const effectiveMinGroupSize = Math.max(
    experience.minGroupSize,
    selectedVariant?.minParticipants ?? 1
  );

  if (totalParticipants < 1) {
    throw new PricingValidationError("At least 1 traveller is required.");
  }

  if (totalParticipants < effectiveMinGroupSize) {
    throw new PricingValidationError(
      `${experience.title}${selectedVariant ? ` (${selectedVariant.name})` : ""} requires a minimum of ${effectiveMinGroupSize} participant(s).`
    );
  }

  if (totalParticipants > experience.maxCapacity) {
    throw new PricingValidationError(
      `${experience.title} supports up to ${experience.maxCapacity} participants per booking.`
    );
  }

  const ages = params.childAges ?? [];
  if (childrenCount > 0 && ages.length > 0) {
    for (const age of ages) {
      if (age < experience.minAge) {
        throw new PricingValidationError(
          `Minimum age for ${experience.title} is ${experience.minAge} years.`
        );
      }
      if (experience.maxAge !== null && age > experience.maxAge) {
        throw new PricingValidationError(
          `Maximum age for ${experience.title} is ${experience.maxAge} years.`
        );
      }
    }
  } else if (childrenCount > 0 && experience.minAge > 0) {
    throw new PricingValidationError(
      `Please provide children's ages — ${experience.title} has a minimum age of ${experience.minAge} years.`
    );
  }

  // Server-authoritative unit price selection:
  // If pricingApprovalStatus === APPROVED and approvedSellingPriceCents is set (for base product),
  // prefer approvedSellingPriceCents; otherwise fall back to variant or benchmark priceCents.
  const baseStandardCents = selectedVariant
    ? selectedVariant.priceCents
    : experience.pricingApprovalStatus === "APPROVED" &&
        typeof experience.approvedSellingPriceCents === "number" &&
        experience.approvedSellingPriceCents > 0
      ? experience.approvedSellingPriceCents
      : experience.priceCents;

  const activePromoCents = !selectedVariant
    ? resolveActivePromoPriceCents(experience, params.travelDate, now)
    : null;

  const effectiveAdultUnitCents =
    activePromoCents !== null && baseStandardCents !== null && activePromoCents < baseStandardCents
      ? activePromoCents
      : baseStandardCents;

  const promoApplied =
    activePromoCents !== null &&
    baseStandardCents !== null &&
    effectiveAdultUnitCents === activePromoCents;

  if (
    experience.priceDisplayMode === "ON_REQUEST" ||
    effectiveAdultUnitCents === null ||
    effectiveAdultUnitCents <= 0
  ) {
    const autoCheckoutEligibility = evaluateAutomaticCheckoutEligibility(experience, {
      travelDate: params.travelDate,
      referenceNow: now,
      isQuoteOnly: true,
    });
    return {
      currency: "USD",
      adultsCount,
      childrenCount,
      totalParticipants,
      unitPriceCents: null,
      standardUnitPriceCents: baseStandardCents ?? null,
      promoApplied: false,
      selectedVariantId: selectedVariant?.id ?? null,
      selectedVariantName: selectedVariant?.name ?? null,
      residencyTier: params.residencyTier ?? null,
      residencyFeeCents: 0,
      compulsoryFeesConfirmed: Boolean(experience.compulsoryFeesConfirmed),
      hasUnknownChildRates: childrenCount > 0,
      subtotalCents: 0,
      statutoryFeesCents: 0,
      totalCents: 0,
      depositPercent: effectiveDepositPercent,
      within30DaysOfTravel: within30Days,
      depositCents: 0,
      balanceCents: 0,
      isQuoteOnly: true,
      autoCheckoutEligibility,
      lineItems: [],
    };
  }

  let subtotalCents = 0;
  let hasUnknownChildRates = false;
  const lineItems: CalculatedPriceResult["lineItems"] = [];

  if (experience.pricingModel !== "PER_PERSON") {
    subtotalCents = effectiveAdultUnitCents;
    lineItems.push({
      title: `${experience.title}${selectedVariant ? ` — ${selectedVariant.name}` : ""} (1 unit)`,
      quantity: 1,
      unitPriceCents: effectiveAdultUnitCents,
      totalCents: subtotalCents,
    });
  } else {
    const adultSubtotal = effectiveAdultUnitCents * adultsCount;
    if (adultsCount > 0) {
      subtotalCents += adultSubtotal;
      lineItems.push({
        title: `${experience.title}${selectedVariant ? ` — ${selectedVariant.name}` : ""} — Adults (${adultsCount})`,
        quantity: adultsCount,
        unitPriceCents: effectiveAdultUnitCents,
        totalCents: adultSubtotal,
      });
    }

    if (childrenCount > 0) {
      for (let i = 0; i < childrenCount; i++) {
        const age = ages[i];
        const resolved =
          typeof age === "number"
            ? resolveChildPriceCents(effectiveAdultUnitCents, age, experience.ageBands)
            : {
                priceCents: effectiveAdultUnitCents,
                bandLabel: "Child age not provided (adult benchmark)",
                hasConfiguredBand: false,
                requiresConfirmation: true,
              };
        if (!resolved.hasConfiguredBand || resolved.requiresConfirmation) {
          hasUnknownChildRates = true;
        }
        subtotalCents += resolved.priceCents;
        lineItems.push({
          title: `${experience.title} — Child${
            typeof age === "number" ? ` (age ${age}, ${resolved.bandLabel})` : ` (${resolved.bandLabel})`
          }`,
          quantity: 1,
          unitPriceCents: resolved.priceCents,
          totalCents: resolved.priceCents,
        });
      }
    }
  }

  // Compulsory fees (and residency entrance fee if applicable, e.g., Guided Victoria Falls Tour)
  const residencyOptions = parseResidencyOptions(experience.residencyPricing);
  const selectedResidency =
    residencyOptions.length > 0
      ? residencyOptions.find((r) => r.tier === (params.residencyTier || "INTERNATIONAL")) ??
        residencyOptions[0]
      : null;

  const baseFeePerUnit = selectedVariant
    ? selectedVariant.statutoryFeeCents ?? experience.statutoryFeeCents
    : experience.statutoryFeeCents;
  const residencyFeePerAdult = selectedResidency ? selectedResidency.feeCents : 0;
  // Do NOT invent child entrance fees when residency fees exist: charge residency fee on adults, flag children as needing ZimParks confirmation
  if (selectedResidency && childrenCount > 0) {
    hasUnknownChildRates = true;
  }

  const feeQuantity = experience.pricingModel === "PER_PERSON" ? totalParticipants : 1;
  const baseStatutoryFeesCents = baseFeePerUnit * feeQuantity;
  const residencyTotalFeesCents =
    residencyFeePerAdult * (experience.pricingModel === "PER_PERSON" ? adultsCount : 1);
  const statutoryFeesCents = baseStatutoryFeesCents + residencyTotalFeesCents;

  if (baseStatutoryFeesCents > 0) {
    lineItems.push({
      title: experience.compulsoryFeesConfirmed
        ? "Compulsory Park / Aviation Fees"
        : "Estimated Park / Aviation Fees (Confirm before payment)",
      quantity: feeQuantity,
      unitPriceCents: baseFeePerUnit,
      totalCents: baseStatutoryFeesCents,
    });
  }

  if (residencyTotalFeesCents > 0 && selectedResidency) {
    lineItems.push({
      title: `Rainforest Entrance Fee (${selectedResidency.label})`,
      quantity: experience.pricingModel === "PER_PERSON" ? adultsCount : 1,
      unitPriceCents: residencyFeePerAdult,
      totalCents: residencyTotalFeesCents,
    });
  }

  const totalCents = subtotalCents + statutoryFeesCents;
  const { depositCents, balanceCents } = computeDepositAndBalance(
    totalCents,
    effectiveDepositPercent
  );

  const autoCheckoutEligibility = evaluateAutomaticCheckoutEligibility(experience, {
    travelDate: params.travelDate,
    referenceNow: now,
    hasUnknownChildRates,
    residencyFeeUnconfirmed: Boolean(selectedResidency && !selectedResidency.confirmed),
    isQuoteOnly: false,
  });

  return {
    currency: "USD",
    adultsCount,
    childrenCount,
    totalParticipants,
    unitPriceCents: effectiveAdultUnitCents,
    standardUnitPriceCents: baseStandardCents,
    promoApplied,
    selectedVariantId: selectedVariant?.id ?? null,
    selectedVariantName: selectedVariant?.name ?? null,
    residencyTier: selectedResidency?.tier ?? null,
    residencyFeeCents: residencyFeePerAdult,
    compulsoryFeesConfirmed: Boolean(experience.compulsoryFeesConfirmed),
    hasUnknownChildRates,
    subtotalCents,
    statutoryFeesCents,
    totalCents,
    depositPercent: effectiveDepositPercent,
    within30DaysOfTravel: within30Days,
    depositCents,
    balanceCents,
    isQuoteOnly: false,
    autoCheckoutEligibility,
    lineItems,
  };
}

export type JourneyPackageComponent = {
  slug: string;
  title: string;
  priceCents: number | null;
  approvedSellingPriceCents?: number | null;
  pricingApprovalStatus?: string | null;
  statutoryFeeCents: number;
  compulsoryFeesConfirmed?: boolean;
  isOptional?: boolean;
};

export function calculateJourneyPackageTotals(items: JourneyPackageComponent[]): {
  baseActivityTotalCents: number;
  confirmedFeesTotalCents: number;
  unconfirmedFeesTotalCents: number;
  indicativePackageTotalCents: number;
  includedItemsCount: number;
} {
  let baseActivityTotalCents = 0;
  let confirmedFeesTotalCents = 0;
  let unconfirmedFeesTotalCents = 0;
  let includedItemsCount = 0;

  for (const item of items) {
    if (item.isOptional) continue;
    includedItemsCount += 1;
    const base =
      item.pricingApprovalStatus === "APPROVED" &&
      typeof item.approvedSellingPriceCents === "number" &&
      item.approvedSellingPriceCents > 0
        ? item.approvedSellingPriceCents
        : item.priceCents ?? 0;
    baseActivityTotalCents += base;
    if (item.compulsoryFeesConfirmed) {
      confirmedFeesTotalCents += item.statutoryFeeCents;
    } else {
      unconfirmedFeesTotalCents += item.statutoryFeeCents;
    }
  }

  return {
    baseActivityTotalCents,
    confirmedFeesTotalCents,
    unconfirmedFeesTotalCents,
    indicativePackageTotalCents: baseActivityTotalCents + confirmedFeesTotalCents,
    includedItemsCount,
  };
}

export type BasketConflictItem = {
  id: string;
  slug: string;
  title: string;
  preferredDate: string;
  timeSlot: "MORNING" | "AFTERNOON" | "EVENING" | "FULL_DAY" | "FLEXIBLE";
  durationHours?: number;
  minAge?: number;
  childAges?: number[];
  destinationName?: string;
};

export type BasketConflictWarning = {
  severity: "ERROR" | "WARNING";
  message: string;
};

export function detectBasketConflicts(
  items: BasketConflictItem[]
): BasketConflictWarning[] {
  const warnings: BasketConflictWarning[] = [];

  for (const item of items) {
    if (
      typeof item.minAge === "number" &&
      item.minAge > 0 &&
      item.childAges &&
      item.childAges.some((age) => age < item.minAge!)
    ) {
      warnings.push({
        severity: "ERROR",
        message: `${item.title} requires participants to be at least ${item.minAge} years old.`,
      });
    }
  }

  const byDate = new Map<string, BasketConflictItem[]>();
  for (const item of items) {
    if (!item.preferredDate) continue;
    const list = byDate.get(item.preferredDate) ?? [];
    list.push(item);
    byDate.set(item.preferredDate, list);
  }

  for (const [date, dayItems] of byDate.entries()) {
    if (dayItems.length < 2) continue;

    const fullDay = dayItems.find(
      (i) => i.timeSlot === "FULL_DAY" || (i.durationHours ?? 0) >= 6
    );
    if (fullDay && dayItems.length > 1) {
      warnings.push({
        severity: "WARNING",
        message: `On ${date}, "${fullDay.title}" is a full-day excursion (often involving border/transfer transit) and may overlap with other same-day activities.`,
      });
    }

    const slotCounts = new Map<string, BasketConflictItem[]>();
    for (const i of dayItems) {
      if (i.timeSlot === "FLEXIBLE" || i.timeSlot === "FULL_DAY") continue;
      const arr = slotCounts.get(i.timeSlot) ?? [];
      arr.push(i);
      slotCounts.set(i.timeSlot, arr);
    }

    for (const [slot, group] of slotCounts.entries()) {
      if (group.length > 1) {
        warnings.push({
          severity: "WARNING",
          message: `Scheduling conflict on ${date} (${slot.toLowerCase()}): "${group
            .map((g) => g.title)
            .join('" & "')}" occupy the same departure window.`,
        });
      }
    }
  }

  return warnings;
}
