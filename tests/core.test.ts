import test from "node:test";
import assert from "node:assert/strict";
import {
  calculatePercentageCents,
  computeDepositAndBalance,
  computeRemainingBalance,
  formatUsd,
} from "../lib/money";
import {
  assertValidBookingTransition,
  assertValidPaymentTransition,
  StateTransitionError,
} from "../lib/state-machines";
import {
  calculateExperiencePrice,
  PricingValidationError,
} from "../lib/pricing";
import { recommendFromCompass } from "../lib/recommendations";
import { hashToken, timingSafeTokenMatch } from "../lib/auth";
import { generatePaynowHash, verifyPaynowHash } from "../lib/payments/paynow";
import { sanitizeAnalyticsProperties } from "../lib/analytics";
import { getAppUrl } from "../lib/brand";

test("Monetary integer math avoids float drift and preserves deposit + balance", () => {
  const total = 180000; // $1,800.00
  const { depositCents, balanceCents } = computeDepositAndBalance(total, 30);
  assert.equal(depositCents, 54000);
  assert.equal(balanceCents, 126000);
  assert.equal(depositCents + balanceCents, total);
  assert.equal(calculatePercentageCents(21000, 30), 6300);
  assert.equal(computeRemainingBalance(180000, 54000), 126000);
  assert.equal(formatUsd(21000), "$210");
  assert.equal(formatUsd(null), "Tailored on request");
});

test("Booking & Payment state machines enforce valid transitions only", () => {
  assert.doesNotThrow(() =>
    assertValidBookingTransition("QUOTE_SENT", "QUOTE_ACCEPTED")
  );
  assert.throws(
    () => assertValidBookingTransition("ENQUIRY_RECEIVED", "COMPLETED"),
    StateTransitionError
  );
  assert.doesNotThrow(() =>
    assertValidPaymentTransition("DEPOSIT_RECEIVED", "FULLY_PAID")
  );
  assert.throws(
    () => assertValidPaymentTransition("REFUNDED", "FULLY_PAID"),
    StateTransitionError
  );
});

test("Server pricing engine validates age restrictions and calculates exact integer totals", () => {
  const rafting = {
    id: "exp-raft",
    title: "White Water Rafting",
    priceCents: 21000,
    statutoryFeeCents: 1000,
    minAge: 15,
    maxAge: null,
    minGroupSize: 1,
    maxCapacity: 12,
    pricingModel: "PER_PERSON" as const,
  };

  assert.throws(
    () =>
      calculateExperiencePrice(rafting, {
        adultsCount: 2,
        childrenCount: 1,
        childAges: [10],
      }),
    PricingValidationError
  );

  const calc = calculateExperiencePrice(rafting, {
    adultsCount: 2,
    childrenCount: 0,
    depositPercent: 30,
  });
  assert.equal(calc.subtotalCents, 42000);
  assert.equal(calc.statutoryFeesCents, 2000);
  assert.equal(calc.totalCents, 44000);
  assert.equal(calc.depositCents, 13200);
  assert.equal(calc.balanceCents, 30800);
});

test("Roaming Compass strictly excludes age-ineligible, non-accessible, and over-budget items", () => {
  const catalog = [
    {
      id: "1",
      slug: "white-water-rafting",
      title: "White Water Rafting",
      subtitle: "",
      category: "WATER" as const,
      destinationSlug: "victoria-falls",
      destinationName: "Victoria Falls",
      durationLabel: "Full day",
      durationHours: 7,
      priceCents: 21000,
      intensity: "ADVENTUROUS" as const,
      familySuitable: false,
      accessibleFriendly: false,
      minAge: 15,
      maxAge: null,
      motivations: ["adventure"],
      featuredImage: "",
      shortDescription: "",
    },
    {
      id: "2",
      slug: "sunset-cruise",
      title: "Sunset Cruise",
      subtitle: "",
      category: "WATER" as const,
      destinationSlug: "victoria-falls",
      destinationName: "Victoria Falls",
      durationLabel: "2.5h",
      durationHours: 2.5,
      priceCents: 7000,
      intensity: "RELAXED" as const,
      familySuitable: true,
      accessibleFriendly: true,
      minAge: 0,
      maxAge: null,
      motivations: ["family", "romance"],
      featuredImage: "",
      shortDescription: "",
    },
  ];

  const familyMatch = recommendFromCompass(
    {
      motivation: "family",
      familyWithChildren: true,
      youngestChildAge: 6,
      requiresAccessible: true,
      maxBudgetPerPersonCents: 10000,
    },
    catalog,
    []
  );

  assert.equal(familyMatch.experiences.length, 1);
  assert.equal(familyMatch.experiences[0].item.slug, "sunset-cruise");
  assert.equal(familyMatch.excludedCount, 1);
});

test("Security tokens, Paynow SHA-512 hash, and analytics PII scrubbing work properly", () => {
  const token = "secret-storybook-token-123";
  const digest = hashToken(token);
  assert.equal(timingSafeTokenMatch(token, digest), true);
  assert.equal(timingSafeTokenMatch("wrong-token", digest), false);

  const fields: Record<string, string> = {
    id: "1234",
    reference: "RAS-PAY-001",
    amount: "210.00",
    status: "Paid",
  };
  fields.hash = generatePaynowHash(fields, "integration-secret-key");
  assert.equal(verifyPaynowHash(fields, "integration-secret-key"), true);
  assert.equal(verifyPaynowHash({ ...fields, amount: "1.00" }, "integration-secret-key"), false);

  const clean = sanitizeAnalyticsProperties({
    email: "secret@example.com",
    fullName: "John Doe",
    slug: "sunset-cruise",
    amountCents: 7000,
  });
  assert.equal("email" in clean, false);
  assert.equal("fullName" in clean, false);
  assert.equal(clean.slug, "sunset-cruise");
});

test("getAppUrl safely normalizes domains, Vercel URLs, and invalid placeholders", () => {
  const prevAppUrl = process.env.APP_URL;
  const prevVercelProd = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  const prevVercelUrl = process.env.VERCEL_URL;

  try {
    process.env.APP_URL = "roamingafricasafaries.vercel.app";
    assert.equal(getAppUrl(), "https://roamingafricasafaries.vercel.app");

    process.env.APP_URL = "not a valid url";
    process.env.VERCEL_PROJECT_PRODUCTION_URL = "";
    process.env.VERCEL_URL = "preview-123.vercel.app";
    assert.equal(getAppUrl(), "https://preview-123.vercel.app");

    process.env.APP_URL = "";
    process.env.VERCEL_URL = "";
    assert.equal(getAppUrl(), "http://localhost:3000");
  } finally {
    process.env.APP_URL = prevAppUrl;
    process.env.VERCEL_PROJECT_PRODUCTION_URL = prevVercelProd;
    process.env.VERCEL_URL = prevVercelUrl;
  }
});
