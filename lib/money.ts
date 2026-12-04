export function formatUsd(cents: number | null | undefined): string {
  if (cents === null || cents === undefined) {
    return "Price on request";
  }
  const dollars = cents / 100;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: cents % 100 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(dollars);
}

export function formatUsdWithPrefix(cents: number | null | undefined): string {
  if (cents === null || cents === undefined) {
    return "Price on request";
  }
  return `US${formatUsd(cents)}`;
}

export function formatPricingUnitLabel(
  pricingModel?: "PER_PERSON" | "PER_GROUP" | "PER_VEHICLE" | "PER_BOAT" | string | null
): string {
  switch (pricingModel) {
    case "PER_GROUP":
      return "per group";
    case "PER_VEHICLE":
      return "per vehicle";
    case "PER_BOAT":
      return "per boat";
    case "PER_PERSON":
    default:
      return "per person";
  }
}

export type ExperiencePriceDisplayInput = {
  priceCents: number | null;
  approvedSellingPriceCents?: number | null;
  priceDisplayMode?: "FIXED" | "FROM" | "RANGE" | "ON_REQUEST" | null;
  priceRangeMaxCents?: number | null;
  pricingModel?: "PER_PERSON" | "PER_GROUP" | "PER_VEHICLE" | "PER_BOAT" | null;
  statutoryFeeCents?: number | null;
  compulsoryFeesConfirmed?: boolean | null;
  promoPriceCents?: number | null;
  promoValidFrom?: Date | string | null;
  promoValidTo?: Date | string | null;
  promoLabel?: string | null;
  pricingApprovalStatus?: string | null;
};

export type ExperiencePriceDisplay = {
  headline: string;
  compactAmount: string;
  sublabel: string | null;
  promoBadge: string | null;
  isOnRequest: boolean;
  isPromoActive: boolean;
  displayedAdultTotalCents: number | null;
};

function toDate(value: Date | string | null | undefined): Date | null {
  if (!value) return null;
  const d = value instanceof Date ? value : new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
}

export function isPromoWindowActive(
  promoPriceCents: number | null | undefined,
  promoValidFrom: Date | string | null | undefined,
  promoValidTo: Date | string | null | undefined,
  referenceNow?: Date | string | null
): boolean {
  if (promoPriceCents === null || promoPriceCents === undefined || promoPriceCents <= 0) {
    return false;
  }
  const refDate = toDate(referenceNow);
  if (!refDate) {
    // When no reference timestamp is supplied (e.g., SSR static fallback without clock),
    // only mark active if no expiry constraint is attached.
    return !promoValidFrom && !promoValidTo;
  }
  const start = toDate(promoValidFrom);
  const end = toDate(promoValidTo);
  if (start && refDate.getTime() < start.getTime()) return false;
  if (end && refDate.getTime() > end.getTime()) return false;
  return true;
}

export function formatExperiencePriceDisplay(
  exp: ExperiencePriceDisplayInput,
  referenceNow?: Date | string | null
): ExperiencePriceDisplay {
  const mode = exp.priceDisplayMode ?? (exp.priceCents == null ? "ON_REQUEST" : "FIXED");
  const unitLabel = formatPricingUnitLabel(exp.pricingModel);
  const baseCents =
    exp.approvedSellingPriceCents !== undefined && exp.approvedSellingPriceCents !== null
      ? exp.approvedSellingPriceCents
      : exp.priceCents;

  if (mode === "ON_REQUEST" || baseCents === null || baseCents <= 0) {
    return {
      headline: "Price on request",
      compactAmount: "Price on request",
      sublabel: "Confirmed on quotation",
      promoBadge: null,
      isOnRequest: true,
      isPromoActive: false,
      displayedAdultTotalCents: null,
    };
  }

  if (mode === "RANGE" && exp.priceRangeMaxCents && exp.priceRangeMaxCents > baseCents) {
    const minStr = formatUsdWithPrefix(baseCents);
    const maxStr = formatUsd(exp.priceRangeMaxCents).replace("$", "");
    const compact = `${minStr}–${maxStr}`;
    return {
      headline: `${compact} ${unitLabel}`,
      compactAmount: compact,
      sublabel: exp.compulsoryFeesConfirmed
        ? "Fees included"
        : "Benchmark range · fees & itinerary TBC",
      promoBadge: null,
      isOnRequest: false,
      isPromoActive: false,
      displayedAdultTotalCents: baseCents,
    };
  }

  const promoActive = isPromoWindowActive(
    exp.promoPriceCents,
    exp.promoValidFrom,
    exp.promoValidTo,
    referenceNow
  );
  const effectiveBaseCents = promoActive && exp.promoPriceCents ? exp.promoPriceCents : baseCents;
  const feesConfirmed = Boolean(exp.compulsoryFeesConfirmed);
  const feeCents = exp.statutoryFeeCents ?? 0;
  const displayedCents =
    feesConfirmed && feeCents > 0 ? effectiveBaseCents + feeCents : effectiveBaseCents;

  const formattedAmount = formatUsdWithPrefix(displayedCents);
  const prefix = mode === "FROM" ? "From " : "";
  const compactAmount = `${prefix}${formattedAmount}`;
  const headline = `${compactAmount} ${unitLabel}`;

  let sublabel: string | null = null;
  if (feesConfirmed && feeCents > 0) {
    sublabel = `Incl. ${formatUsdWithPrefix(feeCents)} compulsory fee`;
  } else if (!feesConfirmed && feeCents > 0) {
    sublabel = `Base rate · +${formatUsdWithPrefix(feeCents)} park fee TBC`;
  } else if (!feesConfirmed) {
    sublabel = "Base rate · additional fees TBC";
  }

  const promoBadge = promoActive
    ? `Promo ${formatUsdWithPrefix(effectiveBaseCents)} (std ${formatUsdWithPrefix(baseCents)})`
    : null;

  return {
    headline,
    compactAmount,
    sublabel,
    promoBadge,
    isOnRequest: false,
    isPromoActive: promoActive,
    displayedAdultTotalCents: displayedCents,
  };
}

export function calculatePercentageCents(amountCents: number, percent: number): number {
  if (amountCents < 0 || percent < 0 || percent > 100) {
    throw new Error("Invalid monetary percentage inputs");
  }
  return Math.round((amountCents * percent) / 100);
}

export function computeDepositAndBalance(
  totalCents: number,
  depositPercent: number
): { depositCents: number; balanceCents: number } {
  const depositCents = calculatePercentageCents(totalCents, depositPercent);
  const balanceCents = Math.max(0, totalCents - depositCents);
  return { depositCents, balanceCents };
}

export function computeRemainingBalance(totalCents: number, paidCents: number): number {
  return Math.max(0, totalCents - paidCents);
}
