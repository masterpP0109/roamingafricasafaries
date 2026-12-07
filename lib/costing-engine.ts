export const DEFAULT_INTERNAL_FX_RATES: Record<string, number> = {
  USD: 1,
  ZAR: 18.2,
  GBP: 0.79,
  EUR: 0.92,
  AUD: 1.54,
  ZWG: 26.8,
};

export const COSTING_PRICING_BASES = [
  "PER_PERSON",
  "PER_PERSON_PER_NIGHT",
  "PER_PERSON_SHARING",
  "PER_ROOM_PER_NIGHT",
  "PER_ROOM_PER_STAY",
  "PER_ADULT",
  "PER_CHILD_UNDER_11",
  "PER_CHILD_11_PLUS",
  "PER_GROUP",
  "PER_GROUP_PER_DAY",
  "PER_TRANSFER",
  "PER_VEHICLE",
  "PER_WAY",
  "PER_DAY",
  "FLAT",
  "PERCENTAGE",
  "PER_BOAT",
  "PER_NIGHT",
] as const;

export type CostingPricingBasis = (typeof COSTING_PRICING_BASES)[number];

export const PROFITABILITY_MODES = [
  "TARGET_MARGIN",
  "TARGET_MARGIN_WITH_FEES",
  "MARKUP",
  "FIXED_PROFIT",
  "MANUAL_PRICE",
  "BREAK_EVEN",
] as const;

export type ProfitabilityMode = (typeof PROFITABILITY_MODES)[number];

export const COMMISSION_MODES = [
  "NONE",
  "NET_TO_AGENCY",
  "GROSS_MINUS_PCT",
  "GROSS_PLUS_FIXED",
] as const;

export type CommissionMode = (typeof COMMISSION_MODES)[number];

export const ROUNDING_MODES = [
  "NONE",
  "NEAREST_1",
  "NEAREST_5",
  "NEAREST_10",
  "UP_1",
  "UP_5",
  "UP_10",
  "DOWN_5",
  "CHARM_99",
] as const;

export type RoundingMode = (typeof ROUNDING_MODES)[number];

export const QUOTATION_WORKFLOW_STATUSES = [
  "DRAFT",
  "INTERNAL_REVIEW",
  "APPROVED_TO_SEND",
  "SENT",
  "VIEWED",
  "REVISION_REQUESTED",
  "REVISED",
  "ACCEPTED",
  "DEPOSIT_INVOICED",
  "DEPOSIT_PAID",
  "EXPIRED",
  "CANCELLED",
] as const;

export type QuotationWorkflowStatus = (typeof QUOTATION_WORKFLOW_STATUSES)[number];

export const PRESENTATION_MODES = [
  "CONSOLIDATED",
  "CATEGORY",
  "ITEMISED",
] as const;

export type QuotationPresentationMode = (typeof PRESENTATION_MODES)[number];

export type CostingLineItemInput = {
  id: string;
  supplierRateId?: string | null;
  supplierName: string;
  itemType: "ACCOMMODATION" | "ACTIVITY" | "TRANSFER" | "MEAL" | "PARK_FEE" | "OTHER";
  title: string;
  pricingBasis: CostingPricingBasis;
  currency: string;
  netRateCents: number;
  childUnder11Cents?: number | null;
  child11PlusCents?: number | null;
  singleSupplementCents?: number | null;
  vehicleCapacity?: number | null;
  quantity?: number;
  nights?: number;
  days?: number;
  dayNumber?: number | null;
  timeSlot?: "MORNING" | "AFTERNOON" | "EVENING" | "FLEXIBLE" | null;
  validFrom?: string | null;
  validTo?: string | null;
  isVerified?: boolean;
  isManual?: boolean;
  isComplimentary?: boolean;
  isOptional?: boolean;
  residencyBand?: string;
  notes?: string | null;
};

export type CostingCalculationInput = {
  title: string;
  residencyBand: "ALL" | "ZIMBABWE_RESIDENT" | "REGIONAL_SADC" | "INTERNATIONAL";
  adultsCount: number;
  childrenCount: number;
  childAges: number[];
  nightsCount: number;
  startDate?: string | null;
  profitabilityMode: ProfitabilityMode;
  targetMarginBps: number;
  floorMarginBps: number;
  markupBps: number;
  fixedProfitCents: number;
  manualPriceCents?: number | null;
  commissionMode: CommissionMode;
  commissionBps: number;
  commissionFixedCents: number;
  paymentFeeBps: number;
  contingencyBps: number;
  roundingMode: RoundingMode;
  fxRates: Record<string, number>;
  lineItems: CostingLineItemInput[];
};

export type ComputedCostingLine = {
  id: string;
  title: string;
  itemType: string;
  supplierName: string;
  pricingBasis: CostingPricingBasis;
  originalCurrency: string;
  fxRateToUsd: number;
  unitCountLabel: string;
  netUsdCents: number;
  sellUsdCents: number;
  isOptional: boolean;
  isVerified: boolean;
  isManual: boolean;
  dayNumber: number | null;
  timeSlot: string | null;
  warnings: string[];
};

export type CostingScenarioRow = {
  label: string;
  adultsCount: number;
  childrenCount: number;
  residencyBand: string;
  totalNetCostCents: number;
  totalSellingPriceCents: number;
  perPersonPriceCents: number;
  netProfitCents: number;
  marginBps: number;
};

export type CostingCalculationResult = {
  ok: boolean;
  blockingIssues: string[];
  warnings: string[];
  lines: ComputedCostingLine[];
  supplierNetSubtotalCents: number;
  contingencyCents: number;
  totalNetCostCents: number;
  grossSellingBeforeRoundingCents: number;
  totalSellingPriceCents: number;
  perAdultSellingCents: number;
  perPersonPriceCents: number;
  paymentFeeCents: number;
  commissionCents: number;
  netProfitCents: number;
  marginBps: number;
  floorBreachedAndCorrected: boolean;
  scenarios: CostingScenarioRow[];
};

function clampInt(val: number, min = 0): number {
  if (!Number.isFinite(val)) return min;
  return Math.max(min, Math.round(val));
}

export function resolveChildBrackets(
  childrenCount: number,
  childAges: number[]
): { under11: number; elevenPlus: number } {
  const safeCount = clampInt(childrenCount, 0);
  let under11 = 0;
  let elevenPlus = 0;
  for (let i = 0; i < safeCount; i++) {
    const age = childAges[i];
    if (typeof age === "number" && Number.isFinite(age) && age >= 11) {
      elevenPlus += 1;
    } else {
      under11 += 1;
    }
  }
  return { under11, elevenPlus };
}

export function resolveFxRateToUsd(
  currency: string,
  fxRates: Record<string, number>
): number | null {
  const upper = currency.trim().toUpperCase() || "USD";
  if (upper === "USD") return 1;
  const raw = fxRates[upper];
  if (typeof raw !== "number" || !Number.isFinite(raw) || raw <= 0) {
    return null;
  }
  // fxRates stores "how many units of foreign currency per 1 USD" OR direct multiplier if < 0?
  // Convention matched across Frankfurter/outbound: USD-based FX rate (1 USD = X CUR), so USD = foreign / rate.
  return raw;
}

export function convertCurrencyCentsToUsdCents(
  amountCents: number,
  currency: string,
  fxRates: Record<string, number>
): { ok: true; usdCents: number; rateUsed: number } | { ok: false; error: string } {
  const rate = resolveFxRateToUsd(currency, fxRates);
  if (rate === null) {
    return {
      ok: false,
      error: `Missing or invalid USD FX rate for ${currency.toUpperCase()}.`,
    };
  }
  return {
    ok: true,
    usdCents: Math.round(amountCents / rate),
    rateUsed: rate,
  };
}

export function applyRoundingCents(
  cents: number,
  mode: RoundingMode
): number {
  const safe = Math.max(0, Math.round(cents));
  if (mode === "NONE") return safe;
  if (mode === "NEAREST_1") return Math.round(safe / 100) * 100;
  if (mode === "NEAREST_5") return Math.round(safe / 500) * 500;
  if (mode === "NEAREST_10") return Math.round(safe / 1000) * 1000;
  if (mode === "UP_1") return Math.ceil(safe / 100) * 100;
  if (mode === "UP_5") return Math.ceil(safe / 500) * 500;
  if (mode === "UP_10") return Math.ceil(safe / 1000) * 1000;
  if (mode === "DOWN_5") return Math.floor(safe / 500) * 500;
  if (mode === "CHARM_99") {
    const dollars = Math.max(1, Math.round(safe / 100));
    const roundedDollar = Math.max(1, Math.floor(dollars / 5) * 5 + 4);
    return roundedDollar * 100 + 99;
  }
  return safe;
}

function computeLineNetRaw(
  line: CostingLineItemInput,
  input: CostingCalculationInput,
  nonPctSubtotalUsdCents: number,
  fxRate: number
): { rawUsdCents: number; unitCountLabel: string } {
  const adults = Math.max(1, clampInt(input.adultsCount, 1));
  const { under11, elevenPlus } = resolveChildBrackets(
    input.childrenCount,
    input.childAges
  );
  const totalPax = adults + under11 + elevenPlus;
  const nights = Math.max(1, clampInt(line.nights ?? input.nightsCount, 1));
  const days = Math.max(1, clampInt(line.days ?? nights, 1));
  const qty = Math.max(1, clampInt(line.quantity ?? 1, 1));

  const adultUsd = Math.round(line.netRateCents / fxRate);
  const childU11Usd = Math.round(
    (line.childUnder11Cents ?? line.netRateCents) / fxRate
  );
  const child11PlusUsd = Math.round(
    (line.child11PlusCents ?? line.netRateCents) / fxRate
  );
  const singleSuppUsd = Math.round((line.singleSupplementCents ?? 0) / fxRate);
  const soloSuppTotal = adults === 1 && singleSuppUsd > 0 ? singleSuppUsd * nights : 0;

  switch (line.pricingBasis) {
    case "PER_PERSON":
      return {
        rawUsdCents: adultUsd * adults + childU11Usd * under11 + child11PlusUsd * elevenPlus,
        unitCountLabel: `${totalPax} pax × ${qty}`,
      };
    case "PER_PERSON_PER_NIGHT":
      return {
        rawUsdCents:
          (adultUsd * adults + childU11Usd * under11 + child11PlusUsd * elevenPlus) *
            nights +
          soloSuppTotal,
        unitCountLabel: `${totalPax} pax × ${nights}n${soloSuppTotal > 0 ? " + single supp" : ""}`,
      };
    case "PER_PERSON_SHARING": {
      const sharingCost =
        (adultUsd * adults + childU11Usd * under11 + child11PlusUsd * elevenPlus) * nights;
      return {
        rawUsdCents: sharingCost + soloSuppTotal,
        unitCountLabel: `${totalPax} pax sharing × ${nights}n${soloSuppTotal > 0 ? " + single supp" : ""}`,
      };
    }
    case "PER_ROOM_PER_NIGHT": {
      const roomsNeeded = line.quantity ? qty : Math.max(1, Math.ceil(adults / 2));
      return {
        rawUsdCents: adultUsd * roomsNeeded * nights + soloSuppTotal,
        unitCountLabel: `${roomsNeeded} rm × ${nights}n`,
      };
    }
    case "PER_ROOM_PER_STAY": {
      const roomsNeeded = line.quantity ? qty : Math.max(1, Math.ceil(adults / 2));
      return {
        rawUsdCents: adultUsd * roomsNeeded,
        unitCountLabel: `${roomsNeeded} rm stay`,
      };
    }
    case "PER_ADULT":
      return {
        rawUsdCents: adultUsd * adults * qty,
        unitCountLabel: `${adults} adults`,
      };
    case "PER_CHILD_UNDER_11":
      return {
        rawUsdCents: childU11Usd * under11 * qty,
        unitCountLabel: `${under11} child <11`,
      };
    case "PER_CHILD_11_PLUS":
      return {
        rawUsdCents: child11PlusUsd * elevenPlus * qty,
        unitCountLabel: `${elevenPlus} child 11+`,
      };
    case "PER_GROUP":
    case "FLAT":
      return {
        rawUsdCents: adultUsd * qty,
        unitCountLabel: `Flat × ${qty}`,
      };
    case "PER_GROUP_PER_DAY":
    case "PER_DAY":
      return {
        rawUsdCents: adultUsd * days * qty,
        unitCountLabel: `${days} days`,
      };
    case "PER_TRANSFER":
    case "PER_BOAT":
      return {
        rawUsdCents: adultUsd * qty,
        unitCountLabel: `${qty} unit`,
      };
    case "PER_WAY":
      return {
        rawUsdCents: adultUsd * qty,
        unitCountLabel: `${qty} way`,
      };
    case "PER_VEHICLE": {
      const cap = Math.max(1, clampInt(line.vehicleCapacity ?? 6, 1));
      const vehicles = Math.max(qty, Math.ceil(totalPax / cap));
      return {
        rawUsdCents: adultUsd * vehicles,
        unitCountLabel: `${vehicles} vehicle${vehicles > 1 ? "s" : ""} (cap ${cap})`,
      };
    }
    case "PER_NIGHT":
      return {
        rawUsdCents: adultUsd * nights * qty,
        unitCountLabel: `${nights} nights`,
      };
    case "PERCENTAGE":
      // netRateCents treated as basis points when > 100 or %*100 (e.g. 500 = 5%)
      return {
        rawUsdCents: Math.round((nonPctSubtotalUsdCents * line.netRateCents) / 10000),
        unitCountLabel: `${(line.netRateCents / 100).toFixed(2)}% of base`,
      };
  }
}

export function calculateCostingCore(
  input: CostingCalculationInput,
  options?: { includeScenarios?: boolean }
): CostingCalculationResult {
  const blockingIssues: string[] = [];
  const warnings: string[] = [];
  const activeLines = input.lineItems.filter((l) => !l.isOptional);

  if (activeLines.length === 0) {
    blockingIssues.push("Add at least one active non-optional line item to calculate a costing.");
  }

  const pctLines = activeLines.filter((l) => l.pricingBasis === "PERCENTAGE");

  let nonPctNetSubtotal = 0;
  const computedLines: ComputedCostingLine[] = [];

  for (const line of input.lineItems) {
    const lineWarnings: string[] = [];
    const fx = resolveFxRateToUsd(line.currency || "USD", input.fxRates);
    if (fx === null) {
      blockingIssues.push(
        `Line "${line.title}" uses ${line.currency} without a configured USD FX rate.`
      );
      continue;
    }

    if (line.netRateCents === 0 && !line.isComplimentary && line.pricingBasis !== "PERCENTAGE") {
      blockingIssues.push(
        `Line "${line.title}" has a $0 net rate and is not flagged as Complimentary.`
      );
    }

    if (line.validTo && input.startDate) {
      const validToDate = new Date(line.validTo);
      const travelStart = new Date(input.startDate);
      if (
        !Number.isNaN(validToDate.getTime()) &&
        !Number.isNaN(travelStart.getTime()) &&
        validToDate < travelStart
      ) {
        blockingIssues.push(
          `Supplier rate for "${line.title}" expired (${line.validTo.slice(0, 10)}) before travel start (${input.startDate.slice(0, 10)}).`
        );
      }
    }

    if (!line.isVerified || line.isManual) {
      lineWarnings.push("Requires supplier rate verification before publishing.");
      warnings.push(`"${line.title}" is unverified or manually entered.`);
    }

    if (line.pricingBasis === "PERCENTAGE") continue;

    const { rawUsdCents, unitCountLabel } = computeLineNetRaw(line, input, 0, fx);
    if (!line.isOptional) {
      nonPctNetSubtotal += rawUsdCents;
    }

    computedLines.push({
      id: line.id,
      title: line.title,
      itemType: line.itemType,
      supplierName: line.supplierName,
      pricingBasis: line.pricingBasis,
      originalCurrency: (line.currency || "USD").toUpperCase(),
      fxRateToUsd: fx,
      unitCountLabel,
      netUsdCents: rawUsdCents,
      sellUsdCents: rawUsdCents,
      isOptional: Boolean(line.isOptional),
      isVerified: Boolean(line.isVerified),
      isManual: Boolean(line.isManual),
      dayNumber: line.dayNumber ?? null,
      timeSlot: line.timeSlot ?? null,
      warnings: lineWarnings,
    });
  }

  let pctNetTotal = 0;
  for (const line of pctLines) {
    const fx = resolveFxRateToUsd(line.currency || "USD", input.fxRates) ?? 1;
    const { rawUsdCents, unitCountLabel } = computeLineNetRaw(
      line,
      input,
      nonPctNetSubtotal,
      fx
    );
    pctNetTotal += rawUsdCents;
    computedLines.push({
      id: line.id,
      title: line.title,
      itemType: line.itemType,
      supplierName: line.supplierName,
      pricingBasis: line.pricingBasis,
      originalCurrency: (line.currency || "USD").toUpperCase(),
      fxRateToUsd: fx,
      unitCountLabel,
      netUsdCents: rawUsdCents,
      sellUsdCents: rawUsdCents,
      isOptional: Boolean(line.isOptional),
      isVerified: Boolean(line.isVerified),
      isManual: Boolean(line.isManual),
      dayNumber: line.dayNumber ?? null,
      timeSlot: line.timeSlot ?? null,
      warnings: !line.isVerified || line.isManual ? ["Requires verification"] : [],
    });
  }

  const supplierNetSubtotalCents = nonPctNetSubtotal + pctNetTotal;
  const contingencyCents = Math.round(
    (supplierNetSubtotalCents * Math.max(0, input.contingencyBps)) / 10000
  );
  const totalNetCostCents = supplierNetSubtotalCents + contingencyCents;

  // Solve selling price before rounding based on Profitability Mode
  const paymentFeeRate = Math.max(0, input.paymentFeeBps) / 10000;
  const targetMarginRate = Math.min(0.95, Math.max(0, input.targetMarginBps) / 10000);
  const markupRate = Math.max(0, input.markupBps) / 10000;
  const commRate =
    input.commissionMode === "GROSS_MINUS_PCT"
      ? Math.max(0, input.commissionBps) / 10000
      : 0;
  const commFixed =
    input.commissionMode === "GROSS_PLUS_FIXED"
      ? Math.max(0, input.commissionFixedCents)
      : 0;

  let grossSellBeforeRounding = totalNetCostCents;
  switch (input.profitabilityMode) {
    case "TARGET_MARGIN": {
      const denom = Math.max(0.05, 1 - targetMarginRate);
      grossSellBeforeRounding = Math.round((totalNetCostCents + commFixed) / denom);
      break;
    }
    case "TARGET_MARGIN_WITH_FEES": {
      const denom = Math.max(0.05, 1 - targetMarginRate - paymentFeeRate - commRate);
      grossSellBeforeRounding = Math.round((totalNetCostCents + commFixed) / denom);
      break;
    }
    case "MARKUP":
      grossSellBeforeRounding = Math.round(totalNetCostCents * (1 + markupRate)) + commFixed;
      break;
    case "FIXED_PROFIT":
      grossSellBeforeRounding = totalNetCostCents + clampInt(input.fixedProfitCents) + commFixed;
      break;
    case "MANUAL_PRICE":
      grossSellBeforeRounding = clampInt(input.manualPriceCents ?? totalNetCostCents);
      break;
    case "BREAK_EVEN": {
      const denom = Math.max(0.05, 1 - paymentFeeRate - commRate);
      grossSellBeforeRounding = Math.round((totalNetCostCents + commFixed) / denom);
      break;
    }
  }

  let totalSellingPriceCents =
    input.profitabilityMode === "MANUAL_PRICE"
      ? grossSellBeforeRounding
      : applyRoundingCents(grossSellBeforeRounding, input.roundingMode);

  const calcFinanceForSell = (sellCents: number) => {
    const feeCents = Math.round(sellCents * paymentFeeRate);
    let commCents = 0;
    if (input.commissionMode === "GROSS_MINUS_PCT") {
      commCents = Math.round(sellCents * commRate);
    } else if (input.commissionMode === "NET_TO_AGENCY") {
      commCents = Math.round(
        supplierNetSubtotalCents * (Math.max(0, input.commissionBps) / 10000)
      );
    } else if (input.commissionMode === "GROSS_PLUS_FIXED") {
      commCents = commFixed;
    }
    const profit =
      input.commissionMode === "NET_TO_AGENCY"
        ? sellCents - totalNetCostCents - feeCents + commCents
        : sellCents - totalNetCostCents - feeCents - commCents;
    const margin = sellCents > 0 ? Math.round((profit / sellCents) * 10000) : 0;
    return { feeCents, commCents, profit, margin };
  };

  let finance = calcFinanceForSell(totalSellingPriceCents);
  let floorBreachedAndCorrected = false;

  if (
    input.floorMarginBps > 0 &&
    input.profitabilityMode !== "MANUAL_PRICE" &&
    input.profitabilityMode !== "BREAK_EVEN" &&
    finance.margin < input.floorMarginBps
  ) {
    // Rounding downward breached floor margin — override to UP_5
    const correctedSell = applyRoundingCents(grossSellBeforeRounding, "UP_5");
    if (correctedSell > totalSellingPriceCents) {
      totalSellingPriceCents = correctedSell;
      finance = calcFinanceForSell(totalSellingPriceCents);
      floorBreachedAndCorrected = true;
      warnings.push(
        `Rounding adjusted upward to protect minimum floor margin (${(input.floorMarginBps / 100).toFixed(1)}%).`
      );
    }
  }

  if (finance.profit < 0) {
    blockingIssues.push(
      `Net profit is negative (-$${(Math.abs(finance.profit) / 100).toFixed(2)}). Increase selling price or lower fees.`
    );
  } else if (input.floorMarginBps > 0 && finance.margin < input.floorMarginBps) {
    warnings.push(
      `Achieved net margin (${(finance.margin / 100).toFixed(1)}%) is below configured floor (${(input.floorMarginBps / 100).toFixed(1)}%).`
    );
  }

  // Distribute selling price proportionally across active computed lines (for itemised quotes)
  if (supplierNetSubtotalCents > 0) {
    let allocated = 0;
    const activeComputed = computedLines.filter((l) => !l.isOptional);
    activeComputed.forEach((line, idx) => {
      if (idx === activeComputed.length - 1) {
        line.sellUsdCents = Math.max(0, totalSellingPriceCents - allocated);
      } else {
        const share = Math.round(
          (line.netUsdCents / supplierNetSubtotalCents) * totalSellingPriceCents
        );
        line.sellUsdCents = share;
        allocated += share;
      }
    });
  }

  const totalPax = Math.max(1, clampInt(input.adultsCount, 1) + clampInt(input.childrenCount, 0));
  const perPersonPriceCents = Math.round(totalSellingPriceCents / totalPax);
  const perAdultSellingCents = Math.round(
    totalSellingPriceCents / Math.max(1, clampInt(input.adultsCount, 1))
  );

  const scenarios: CostingScenarioRow[] = [];
  if (options?.includeScenarios !== false) {
    const scenarioConfigs: Array<{
      label: string;
      adultsCount: number;
      childrenCount: number;
      childAges: number[];
      residencyBand: CostingCalculationInput["residencyBand"];
    }> = [
      { label: "Solo Traveller (1 Adult)", adultsCount: 1, childrenCount: 0, childAges: [], residencyBand: input.residencyBand },
      { label: "Couple (2 Adults)", adultsCount: 2, childrenCount: 0, childAges: [], residencyBand: input.residencyBand },
      { label: "Family (2 Adults + 2 Children u11)", adultsCount: 2, childrenCount: 2, childAges: [7, 9], residencyBand: input.residencyBand },
      { label: "Small Group (4 Adults)", adultsCount: 4, childrenCount: 0, childAges: [], residencyBand: input.residencyBand },
      { label: "Private Group (6 Adults)", adultsCount: 6, childrenCount: 0, childAges: [], residencyBand: input.residencyBand },
      { label: "Extended Group (8 Adults)", adultsCount: 8, childrenCount: 0, childAges: [], residencyBand: input.residencyBand },
      { label: "Zimbabwe Resident (2 Adults)", adultsCount: 2, childrenCount: 0, childAges: [], residencyBand: "ZIMBABWE_RESIDENT" },
      { label: "SADC Regional (2 Adults)", adultsCount: 2, childrenCount: 0, childAges: [], residencyBand: "REGIONAL_SADC" },
      { label: "International (2 Adults)", adultsCount: 2, childrenCount: 0, childAges: [], residencyBand: "INTERNATIONAL" },
    ];

    for (const sc of scenarioConfigs) {
      const scRes = calculateCostingCore(
        {
          ...input,
          adultsCount: sc.adultsCount,
          childrenCount: sc.childrenCount,
          childAges: sc.childAges,
          residencyBand: sc.residencyBand,
        },
        { includeScenarios: false }
      );
      scenarios.push({
        label: sc.label,
        adultsCount: sc.adultsCount,
        childrenCount: sc.childrenCount,
        residencyBand: sc.residencyBand,
        totalNetCostCents: scRes.totalNetCostCents,
        totalSellingPriceCents: scRes.totalSellingPriceCents,
        perPersonPriceCents: scRes.perPersonPriceCents,
        netProfitCents: scRes.netProfitCents,
        marginBps: scRes.marginBps,
      });
    }
  }

  return {
    ok: blockingIssues.length === 0,
    blockingIssues,
    warnings,
    lines: computedLines,
    supplierNetSubtotalCents,
    contingencyCents,
    totalNetCostCents,
    grossSellingBeforeRoundingCents: grossSellBeforeRounding,
    totalSellingPriceCents,
    perAdultSellingCents,
    perPersonPriceCents,
    paymentFeeCents: finance.feeCents,
    commissionCents: finance.commCents,
    netProfitCents: finance.profit,
    marginBps: finance.margin,
    floorBreachedAndCorrected,
    scenarios,
  };
}

export function simulateCostingDiscount(
  result: CostingCalculationResult,
  params: {
    mode: "PERCENT" | "FIXED_CENTS";
    value: number;
    paymentFeeBps: number;
    floorMarginBps: number;
  }
) {
  const discountCents =
    params.mode === "PERCENT"
      ? Math.round((result.totalSellingPriceCents * Math.max(0, Math.min(95, params.value))) / 100)
      : Math.max(0, Math.round(params.value));
  const discountedSellCents = Math.max(0, result.totalSellingPriceCents - discountCents);
  const feeCents = Math.round(
    (discountedSellCents * Math.max(0, params.paymentFeeBps)) / 10000
  );
  const netProfitCents =
    discountedSellCents - result.totalNetCostCents - feeCents - result.commissionCents;
  const marginBps =
    discountedSellCents > 0 ? Math.round((netProfitCents / discountedSellCents) * 10000) : 0;

  return {
    discountCents,
    discountedSellCents,
    feeCents,
    netProfitCents,
    marginBps,
    breachesFloor: marginBps < params.floorMarginBps,
    isNegativeProfit: netProfitCents < 0,
  };
}

export function checkItineraryConflicts(
  lineItems: CostingLineItemInput[],
  meta: { startDate?: string | null; nightsCount: number }
): string[] {
  const conflicts: string[] = [];
  const active = lineItems.filter((l) => !l.isOptional);

  if (meta.startDate) {
    const start = new Date(meta.startDate);
    if (!Number.isNaN(start.getTime())) {
      const end = new Date(start.getTime() + Math.max(0, meta.nightsCount) * 86400000);
      for (const item of active) {
        if (item.validFrom && new Date(item.validFrom) > start) {
          conflicts.push(
            `Rate window mismatch: "${item.title}" starts ${item.validFrom.slice(0, 10)}, after trip start.`
          );
        }
        if (item.validTo && new Date(item.validTo) < end) {
          conflicts.push(
            `Rate window mismatch: "${item.title}" expires ${item.validTo.slice(0, 10)} before trip end.`
          );
        }
      }
    }
  }

  // Check accommodation nights coverage
  const stayLines = active.filter((l) => l.itemType === "ACCOMMODATION");
  if (stayLines.length > 0 && meta.nightsCount > 0) {
    const coveredNights = stayLines.reduce((acc, l) => acc + (l.nights ?? 0), 0);
    if (coveredNights > 0 && coveredNights < meta.nightsCount) {
      conflicts.push(
        `Accommodation gap: ${coveredNights} stay night(s) booked across ${meta.nightsCount} itinerary night(s).`
      );
    } else if (coveredNights > meta.nightsCount) {
      conflicts.push(
        `Accommodation overlap: ${coveredNights} stay night(s) exceed ${meta.nightsCount} itinerary night(s).`
      );
    }
  }

  // Check same-day + same-slot activity overlaps
  const slotMap = new Map<string, string[]>();
  for (const item of active) {
    if (item.itemType === "ACTIVITY" && item.dayNumber && item.timeSlot && item.timeSlot !== "FLEXIBLE") {
      const key = `${item.dayNumber}:${item.timeSlot}`;
      const list = slotMap.get(key) ?? [];
      list.push(item.title);
      slotMap.set(key, list);
    }
  }
  for (const [slotKey, titles] of slotMap.entries()) {
    if (titles.length > 1) {
      const [day, slot] = slotKey.split(":");
      conflicts.push(
        `Schedule conflict on Day ${day} (${slot}): ${titles.join(" vs ")}.`
      );
    }
  }

  return conflicts;
}

export function buildQuotationSnapshots(input: {
  referenceCode: string;
  title: string;
  clientName: string;
  presentationMode: QuotationPresentationMode;
  adultsCount: number;
  childrenCount: number;
  nightsCount: number;
  validUntilIso: string;
  costing: CostingCalculationResult;
}) {
  const categoryMap = new Map<string, { category: string; sellUsdCents: number; itemCount: number }>();
  for (const l of input.costing.lines.filter((x) => !x.isOptional)) {
    const entry = categoryMap.get(l.itemType) ?? {
      category: l.itemType,
      sellUsdCents: 0,
      itemCount: 0,
    };
    entry.sellUsdCents += l.sellUsdCents;
    entry.itemCount += 1;
    categoryMap.set(l.itemType, entry);
  }

  // Client-facing locked snapshot NEVER contains supplierNet, cost, margin, fee, or commission
  const lockedSnapshot = {
    referenceCode: input.referenceCode,
    title: input.title,
    clientName: input.clientName,
    presentationMode: input.presentationMode,
    adultsCount: input.adultsCount,
    childrenCount: input.childrenCount,
    nightsCount: input.nightsCount,
    validUntil: input.validUntilIso,
    totalSellingCents: input.costing.totalSellingPriceCents,
    perPersonCents: input.costing.perPersonPriceCents,
    currency: "USD",
    categories: Array.from(categoryMap.values()),
    items:
      input.presentationMode === "CONSOLIDATED"
        ? []
        : input.costing.lines
            .filter((x) => !x.isOptional)
            .map((l) => ({
              title: l.title,
              itemType: l.itemType,
              unitCountLabel: l.unitCountLabel,
              dayNumber: l.dayNumber,
              timeSlot: l.timeSlot,
              sellUsdCents:
                input.presentationMode === "ITEMISED" ? l.sellUsdCents : undefined,
            })),
  };

  const internalSnapshot = {
    supplierNetSubtotalCents: input.costing.supplierNetSubtotalCents,
    contingencyCents: input.costing.contingencyCents,
    totalNetCostCents: input.costing.totalNetCostCents,
    paymentFeeCents: input.costing.paymentFeeCents,
    commissionCents: input.costing.commissionCents,
    netProfitCents: input.costing.netProfitCents,
    marginBps: input.costing.marginBps,
    lines: input.costing.lines,
  };

  const totalUsd = `$${(input.costing.totalSellingPriceCents / 100).toLocaleString("en-US", {
    maximumFractionDigits: 0,
  })}`;
  const ppUsd = `$${(input.costing.perPersonPriceCents / 100).toLocaleString("en-US", {
    maximumFractionDigits: 0,
  })}`;

  const whatsappSummary = [
    `Hello ${input.clientName},`,
    `Here is your Roaming Africa Safaris quotation (${input.referenceCode}):`,
    `*${input.title}*`,
    `Guests: ${input.adultsCount} adult(s)${input.childrenCount > 0 ? `, ${input.childrenCount} child(ren)` : ""} · ${input.nightsCount} night(s)`,
    `Total Package Price: ${totalUsd} USD (${ppUsd} pp)`,
    `Valid until: ${input.validUntilIso.slice(0, 10)}`,
    `Reply YES to confirm availability and request your secure payment link.`,
  ].join("\n");

  return { lockedSnapshot, internalSnapshot, whatsappSummary };
}

export function sanitizeCsvCell(value: unknown): string {
  const raw = String(value ?? "");
  const needsPrefix = /^[=+\-@\t\r]/.test(raw);
  const safe = needsPrefix ? `'${raw}` : raw;
  return `"${safe.replaceAll('"', '""')}"`;
}

export function parseSupplierRateCsv(csvText: string): Array<{
  supplierName: string;
  itemType: string;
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
}> {
  const lines = csvText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);
  if (lines.length < 2) return [];

  const splitRow = (row: string): string[] => {
    const cols: string[] = [];
    let current = "";
    let inQuotes = false;
    for (let i = 0; i < row.length; i++) {
      const ch = row[i];
      if (ch === '"') {
        if (inQuotes && row[i + 1] === '"') {
          current += '"';
          i++;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (ch === "," && !inQuotes) {
        cols.push(current.trim());
        current = "";
      } else {
        current += ch;
      }
    }
    cols.push(current.trim());
    return cols;
  };

  const headers = splitRow(lines[0]).map((h) => h.toLowerCase().replace(/\s+/g, "_"));
  const colIndex = (name: string) => headers.indexOf(name);

  const parsed: ReturnType<typeof parseSupplierRateCsv> = [];
  for (let i = 1; i < lines.length; i++) {
    const cols = splitRow(lines[i]);
    const get = (k: string) => {
      const idx = colIndex(k);
      return idx >= 0 ? cols[idx] ?? "" : "";
    };
    const title = get("title");
    const supplierName = get("supplier_name") || get("supplier");
    if (!title || !supplierName) continue;

    const netUsd = Number(get("net_rate_usd") || get("net_rate") || "0");
    const netRateCents = Number.isFinite(netUsd) ? Math.round(netUsd * 100) : 0;
    const basisRaw = (get("pricing_basis") || "PER_PERSON").toUpperCase();
    const pricingBasis = (COSTING_PRICING_BASES as readonly string[]).includes(basisRaw)
      ? (basisRaw as CostingPricingBasis)
      : "PER_PERSON";

    const optUsd = (k: string): number | null => {
      const v = get(k);
      if (!v) return null;
      const num = Number(v);
      return Number.isFinite(num) ? Math.round(num * 100) : null;
    };

    const capRaw = get("vehicle_capacity");
    const vehicleCapacity = capRaw && Number.isFinite(Number(capRaw)) ? Math.round(Number(capRaw)) : null;

    parsed.push({
      supplierName,
      itemType: (get("item_type") || "ACTIVITY").toUpperCase(),
      title,
      itemSlug: get("item_slug") || null,
      residencyBand: (get("residency_band") || "ALL").toUpperCase(),
      pricingBasis,
      currency: (get("currency") || "USD").toUpperCase(),
      netRateCents,
      childUnder11Cents: optUsd("child_under_11_usd"),
      child11PlusCents: optUsd("child_11_plus_usd"),
      singleSupplementCents: optUsd("single_supplement_usd"),
      vehicleCapacity,
      validFrom: get("valid_from") || null,
      validTo: get("valid_to") || null,
      isVerified: get("verified").toLowerCase() === "true" || get("verified") === "1",
      isComplimentary: get("complimentary").toLowerCase() === "true" || netRateCents === 0,
    });
  }
  return parsed;
}
