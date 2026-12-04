export type CompassInput = {
  motivation?: string;
  travellerType?: string;
  intensity?: "RELAXED" | "MODERATE" | "ADVENTUROUS" | "ANY";
  category?: "AIR" | "LAND" | "WATER" | "ANY";
  destinationSlug?: string;
  durationDays?: number;
  familyWithChildren?: boolean;
  youngestChildAge?: number | null;
  requiresAccessible?: boolean;
  maxBudgetPerPersonCents?: number | null;
};

export type CompassCandidateExperience = {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  category: "AIR" | "LAND" | "WATER";
  destinationSlug: string;
  destinationName: string;
  durationLabel: string;
  durationHours: number;
  priceCents: number | null;
  approvedSellingPriceCents?: number | null;
  priceDisplayMode?: "FIXED" | "FROM" | "RANGE" | "ON_REQUEST";
  priceRangeMaxCents?: number | null;
  pricingModel?: "PER_PERSON" | "PER_GROUP" | "PER_VEHICLE" | "PER_BOAT";
  statutoryFeeCents?: number;
  compulsoryFeesConfirmed?: boolean;
  promoPriceCents?: number | null;
  promoValidFrom?: Date | string | null;
  promoValidTo?: Date | string | null;
  intensity: "RELAXED" | "MODERATE" | "ADVENTUROUS";
  familySuitable: boolean;
  accessibleFriendly: boolean;
  minAge: number;
  maxAge: number | null;
  motivations: string[];
  featuredImage: string;
  shortDescription: string;
};

export type CompassCandidateJourney = {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  durationDays: number;
  durationNights: number;
  travelStyle: string;
  indicativePriceCents: number | null;
  motivations: string[];
  featuredImage: string;
  destinationSlugs: string[];
  minAgeRequired: number;
};

export type CompassMatch<T> = {
  item: T;
  score: number;
  matchReasons: string[];
};

export function recommendFromCompass(
  input: CompassInput,
  experiences: CompassCandidateExperience[],
  journeys: CompassCandidateJourney[]
): {
  experiences: CompassMatch<CompassCandidateExperience>[];
  journeys: CompassMatch<CompassCandidateJourney>[];
  excludedCount: number;
} {
  let excludedCount = 0;

  const eligibleExperiences: CompassMatch<CompassCandidateExperience>[] = [];

  for (const exp of experiences) {
    // 1. Strict child age & family suitability guard
    if (input.familyWithChildren) {
      if (
        typeof input.youngestChildAge === "number" &&
        input.youngestChildAge < exp.minAge
      ) {
        excludedCount += 1;
        continue;
      }
      if (!exp.familySuitable && exp.minAge >= 12) {
        excludedCount += 1;
        continue;
      }
    }

    // 2. Strict accessibility guard
    if (input.requiresAccessible && !exp.accessibleFriendly) {
      excludedCount += 1;
      continue;
    }

    // 3. Strict budget ceiling guard (when specified)
    if (
      typeof input.maxBudgetPerPersonCents === "number" &&
      input.maxBudgetPerPersonCents > 0 &&
      exp.priceCents !== null &&
      exp.priceCents > input.maxBudgetPerPersonCents
    ) {
      excludedCount += 1;
      continue;
    }

    // 4. Optional category / destination hard filters
    if (input.category && input.category !== "ANY" && exp.category !== input.category) {
      continue;
    }
    if (input.destinationSlug && exp.destinationSlug !== input.destinationSlug) {
      continue;
    }

    let score = 10;
    const matchReasons: string[] = [];

    if (input.motivation && exp.motivations.includes(input.motivation)) {
      score += 35;
      matchReasons.push(`Matches your "${input.motivation}" interest`);
    }

    if (input.intensity && input.intensity !== "ANY") {
      if (exp.intensity === input.intensity) {
        score += 25;
        matchReasons.push(`Matches ${input.intensity.toLowerCase()} pace`);
      } else if (
        input.intensity === "MODERATE" &&
        exp.intensity === "RELAXED"
      ) {
        score += 10;
      }
    }

    if (input.familyWithChildren && exp.familySuitable) {
      score += 15;
      matchReasons.push(
        exp.minAge > 0 ? `Family-friendly (ages ${exp.minAge}+)` : "Suitable for all ages"
      );
    }

    if (input.requiresAccessible && exp.accessibleFriendly) {
      score += 20;
      matchReasons.push("Step-free / accessible-friendly option");
    }

    if (
      typeof input.durationDays === "number" &&
      input.durationDays <= 1 &&
      exp.durationHours <= 4
    ) {
      score += 12;
      matchReasons.push("Fits comfortably in a 1-day stay");
    }

    if (matchReasons.length === 0) {
      matchReasons.push(`Signature ${exp.category.toLowerCase()} experience in ${exp.destinationName}`);
    }

    eligibleExperiences.push({ item: exp, score, matchReasons });
  }

  eligibleExperiences.sort((a, b) => b.score - a.score);

  const matchedJourneys: CompassMatch<CompassCandidateJourney>[] = [];
  for (const journey of journeys) {
    if (
      input.familyWithChildren &&
      typeof input.youngestChildAge === "number" &&
      input.youngestChildAge < journey.minAgeRequired
    ) {
      continue;
    }

    let score = 15;
    const matchReasons: string[] = [];

    if (input.motivation && journey.motivations.includes(input.motivation)) {
      score += 35;
      matchReasons.push(`Curated for ${input.motivation} travel`);
    }
    if (
      input.destinationSlug &&
      journey.destinationSlugs.includes(input.destinationSlug)
    ) {
      score += 25;
      matchReasons.push("Includes your chosen destination");
    }
    if (typeof input.durationDays === "number" && input.durationDays > 0) {
      const diff = Math.abs(journey.durationDays - input.durationDays);
      if (diff <= 1) {
        score += 20;
        matchReasons.push(`Matches your ${input.durationDays}-day timeframe`);
      }
    }
    if (matchReasons.length === 0) {
      matchReasons.push(`${journey.durationDays}-day multi-experience framework`);
    }

    matchedJourneys.push({ item: journey, score, matchReasons });
  }

  matchedJourneys.sort((a, b) => b.score - a.score);

  return {
    experiences: eligibleExperiences.slice(0, 6),
    journeys: matchedJourneys.slice(0, 2),
    excludedCount,
  };
}
