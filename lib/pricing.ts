import { computeDepositAndBalance } from "@/lib/money";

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
};

export type PricingRequestParams = {
  adultsCount: number;
  childrenCount: number;
  childAges?: number[];
  depositPercent?: number;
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

export function calculateExperiencePrice(
  experience: PriceableExperienceInput,
  params: PricingRequestParams
): CalculatedPriceResult {
  const adultsCount = Math.max(0, Math.floor(params.adultsCount));
  const childrenCount = Math.max(0, Math.floor(params.childrenCount));
  const totalParticipants = adultsCount + childrenCount;
  const depositPercent = params.depositPercent ?? 30;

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

  if (childrenCount > 0 && params.childAges && params.childAges.length > 0) {
    for (const age of params.childAges) {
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
  } else if (childrenCount > 0 && experience.minAge >= 12) {
    throw new PricingValidationError(
      `Please provide child ages — ${experience.title} has a minimum age of ${experience.minAge} years.`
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
      depositPercent,
      depositCents: 0,
      balanceCents: 0,
      isQuoteOnly: true,
      lineItems: [],
    };
  }

  const quantity =
    experience.pricingModel === "PER_PERSON" ? totalParticipants : 1;
  const subtotalCents = experience.priceCents * quantity;
  const statutoryFeesCents = experience.statutoryFeeCents * quantity;
  const totalCents = subtotalCents + statutoryFeesCents;
  const { depositCents, balanceCents } = computeDepositAndBalance(
    totalCents,
    depositPercent
  );

  const lineItems = [
    {
      title: `${experience.title} (${quantity} ${
        experience.pricingModel === "PER_PERSON" ? "traveller(s)" : "unit"
      })`,
      quantity,
      unitPriceCents: experience.priceCents,
      totalCents: subtotalCents,
    },
  ];

  if (statutoryFeesCents > 0) {
    lineItems.push({
      title: "Applicable Park / Conservation Fees",
      quantity,
      unitPriceCents: experience.statutoryFeeCents,
      totalCents: statutoryFeesCents,
    });
  }

  return {
    currency: "USD",
    adultsCount,
    childrenCount,
    totalParticipants,
    unitPriceCents: experience.priceCents,
    subtotalCents,
    statutoryFeesCents,
    totalCents,
    depositPercent,
    depositCents,
    balanceCents,
    isQuoteOnly: false,
    lineItems,
  };
}
