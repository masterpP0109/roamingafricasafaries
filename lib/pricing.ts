import { computeDepositAndBalance } from "@/lib/money";

export type AgeBandInput = {
  label: string;
  minAge: number;
  maxAge: number;
  percentOfAdult: number;
};

export type PriceableExperienceInput = {
  id: string;
  title: string;
  priceCents: number | null;
  statutoryFeeCents: number;
  minAge: number;
  maxAge: number | null;
  minGroupSize: number;
  maxCapacity: number;
  pricingModel: "PER_PERSON" | "PER_GROUP" | "PER_VEHICLE";
  ageBands?: AgeBandInput[];
};

export type PricingRequestParams = {
  adultsCount: number;
  childrenCount: number;
  childAges?: number[];
  depositPercent?: number;
  travelDate?: string | Date | null;
};

export type CalculatedPriceResult = {
  currency: "USD";
  adultsCount: number;
  childrenCount: number;
  totalParticipants: number;
  unitPriceCents: number | null;
  subtotalCents: number;
  statutoryFeesCents: number;
  totalCents: number;
  depositPercent: number;
  within30DaysOfTravel: boolean;
  depositCents: number;
  balanceCents: number;
  isQuoteOnly: boolean;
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

export function resolveChildPriceCents(
  adultPriceCents: number,
  age: number,
  ageBands?: AgeBandInput[]
): { priceCents: number; bandLabel: string } {
  if (ageBands && ageBands.length > 0) {
    const matched = ageBands.find((b) => age >= b.minAge && age <= b.maxAge);
    if (matched) {
      return {
        priceCents: Math.round((adultPriceCents * matched.percentOfAdult) / 100),
        bandLabel: matched.label,
      };
    }
  }
  // Never blindly assume 50% discount when no CMS age band is configured
  return { priceCents: adultPriceCents, bandLabel: "Standard rate" };
}

export function calculateExperiencePrice(
  experience: PriceableExperienceInput,
  params: PricingRequestParams
): CalculatedPriceResult {
  const adultsCount = Math.max(0, Math.floor(params.adultsCount));
  const childrenCount = Math.max(0, Math.floor(params.childrenCount));
  const totalParticipants = adultsCount + childrenCount;
  const baseDepositPercent = params.depositPercent ?? 30;
  const { effectiveDepositPercent, within30Days } = resolveEffectiveDepositPercent(
    baseDepositPercent,
    params.travelDate
  );

  if (totalParticipants < 1) {
    throw new PricingValidationError("At least 1 traveller is required.");
  }

  if (totalParticipants < experience.minGroupSize) {
    throw new PricingValidationError(
      `${experience.title} requires a minimum of ${experience.minGroupSize} participant(s).`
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

  if (experience.priceCents === null || experience.priceCents <= 0) {
    return {
      currency: "USD",
      adultsCount,
      childrenCount,
      totalParticipants,
      unitPriceCents: null,
      subtotalCents: 0,
      statutoryFeesCents: 0,
      totalCents: 0,
      depositPercent: effectiveDepositPercent,
      within30DaysOfTravel: within30Days,
      depositCents: 0,
      balanceCents: 0,
      isQuoteOnly: true,
      lineItems: [],
    };
  }

  let subtotalCents = 0;
  const lineItems: CalculatedPriceResult["lineItems"] = [];

  if (experience.pricingModel !== "PER_PERSON") {
    subtotalCents = experience.priceCents;
    lineItems.push({
      title: `${experience.title} (1 unit)`,
      quantity: 1,
      unitPriceCents: experience.priceCents,
      totalCents: subtotalCents,
    });
  } else {
    const adultSubtotal = experience.priceCents * adultsCount;
    if (adultsCount > 0) {
      subtotalCents += adultSubtotal;
      lineItems.push({
        title: `${experience.title} — Adults (${adultsCount})`,
        quantity: adultsCount,
        unitPriceCents: experience.priceCents,
        totalCents: adultSubtotal,
      });
    }

    if (childrenCount > 0) {
      for (let i = 0; i < childrenCount; i++) {
        const age = ages[i];
        const resolved =
          typeof age === "number"
            ? resolveChildPriceCents(experience.priceCents, age, experience.ageBands)
            : { priceCents: experience.priceCents, bandLabel: "Standard rate" };
        subtotalCents += resolved.priceCents;
        lineItems.push({
          title: `${experience.title} — Child${
            typeof age === "number" ? ` (age ${age}, ${resolved.bandLabel})` : ""
          }`,
          quantity: 1,
          unitPriceCents: resolved.priceCents,
          totalCents: resolved.priceCents,
        });
      }
    }
  }

  const feeQuantity =
    experience.pricingModel === "PER_PERSON" ? totalParticipants : 1;
  const statutoryFeesCents = experience.statutoryFeeCents * feeQuantity;
  if (statutoryFeesCents > 0) {
    lineItems.push({
      title: "Applicable Park / Conservation Fees",
      quantity: feeQuantity,
      unitPriceCents: experience.statutoryFeeCents,
      totalCents: statutoryFeesCents,
    });
  }

  const totalCents = subtotalCents + statutoryFeesCents;
  const { depositCents, balanceCents } = computeDepositAndBalance(
    totalCents,
    effectiveDepositPercent
  );

  return {
    currency: "USD",
    adultsCount,
    childrenCount,
    totalParticipants,
    unitPriceCents: experience.priceCents,
    subtotalCents,
    statutoryFeesCents,
    totalCents,
    depositPercent: effectiveDepositPercent,
    within30DaysOfTravel: within30Days,
    depositCents,
    balanceCents,
    isQuoteOnly: false,
    lineItems,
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
