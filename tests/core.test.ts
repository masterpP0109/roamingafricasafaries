import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import {
  calculatePercentageCents,
  computeDepositAndBalance,
  computeRemainingBalance,
  formatExperiencePriceDisplay,
  formatUsd,
  formatUsdWithPrefix,
} from "../lib/money";
import {
  assertValidBookingTransition,
  assertValidPaymentRequestTransition,
  assertValidPaymentTransition,
  StateTransitionError,
} from "../lib/state-machines";
import {
  calculateExperiencePrice,
  calculateJourneyPackageTotals,
  detectBasketConflicts,
  evaluateAutomaticCheckoutEligibility,
  PricingValidationError,
  resolveEffectiveDepositPercent,
} from "../lib/pricing";
import {
  EXPERIENCE_CATALOG_LIST,
  EXPERIENCE_PRICING_CATALOG,
} from "../lib/experience-pricing-catalog";
import {
  DEFAULT_SITE_FRONTEND_CONTENT,
  normalizeSiteFrontendContent,
} from "../lib/site-content";
import { recommendFromCompass } from "../lib/recommendations";
import { hashToken, timingSafeTokenMatch, validatePasswordStrength } from "../lib/auth";
import { generatePaynowHash, verifyPaynowHash } from "../lib/payments/paynow";
import {
  buildDpoCreateTokenXml,
  parseDpoVerifyResponse,
} from "../lib/payments/dpo";
import {
  computePayableAmountCents,
  computePaymentRequestTotals,
  decryptPaymentToken,
  encryptPaymentToken,
  recalculatePaymentRequestStatus,
} from "../lib/payment-requests";
import {
  EXPERIENCE_MEDIA_MAP,
  GALLERY_SEED_ITEMS,
} from "../lib/media-catalog";
import { ACCOMMODATION_SEED_DATA } from "../lib/accommodation-catalog";
import { EXTRA_EXPERIENCES_SEED } from "../lib/extra-experiences-catalog";
import { sanitizeAnalyticsProperties } from "../lib/analytics";
import { getAppUrl } from "../lib/brand";
import {
  escapeHtml,
  getSmtpConfig,
  textToBrandedEmailHtml,
} from "../lib/communications";
import {
  createCustomerPortalToken,
  formatDirectPaymentInternalNote,
  isUnallocatedPaymentRequest,
  parseDirectPaymentMeta,
  verifyCustomerPortalToken,
} from "../lib/customer-portal-token";
import {
  clearTurnstileReplayCacheForTests,
  TURNSTILE_ACTIONS,
  verifyTurnstileToken,
} from "../lib/turnstile";
import {
  calculateCostingCore,
  checkItineraryConflicts,
  DEFAULT_INTERNAL_FX_RATES,
  parseSupplierRateCsv,
  sanitizeCsvCell,
  simulateCostingDiscount,
} from "../lib/costing-engine";
import {
  countSharedLibraryDependencies,
  normalizeSharedLibraries,
} from "../lib/shared-libraries";
import {
  CANONICAL_STATIC_ROUTES,
  normalizeRouteSeoOverrides,
  normalizeSitemapConfig,
  scorePublishedContentSeo,
} from "../lib/seo-center";

test("Monetary integer math avoids float drift and preserves deposit + balance", () => {
  const total = 180000; // $1,800.00
  const { depositCents, balanceCents } = computeDepositAndBalance(total, 30);
  assert.equal(depositCents, 54000);
  assert.equal(balanceCents, 126000);
  assert.equal(depositCents + balanceCents, total);
  assert.equal(calculatePercentageCents(21000, 30), 6300);
  assert.equal(computeRemainingBalance(180000, 54000), 126000);
  assert.equal(formatUsd(21000), "$210");
  assert.equal(formatUsd(null), "Price on request");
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

test("CMS AgeBand child pricing, 30-day deposit rule, and basket conflict detection work properly", () => {
  const cruise = {
    id: "exp-cruise",
    title: "Sunset Cruise",
    priceCents: 7000,
    statutoryFeeCents: 0,
    minAge: 0,
    maxAge: null,
    minGroupSize: 1,
    maxCapacity: 20,
    pricingModel: "PER_PERSON" as const,
    ageBands: [{ label: "Child 4-11", minAge: 4, maxAge: 11, percentOfAdult: 60 }],
  };

  // Matched CMS age band (60% of $70 = $42) + >30 days (30% deposit)
  const farDate = new Date(Date.now() + 90 * 24 * 60 * 60 * 1000);
  const farRes = calculateExperiencePrice(cruise, {
    adultsCount: 1,
    childrenCount: 1,
    childAges: [8],
    depositPercent: 30,
    travelDate: farDate,
  });
  assert.equal(farRes.totalCents, 11200);
  assert.equal(farRes.within30DaysOfTravel, false);
  assert.equal(farRes.depositPercent, 30);

  // Within 30 days -> full 100% settlement required
  const nearDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  const nearRule = resolveEffectiveDepositPercent(30, nearDate);
  assert.equal(nearRule.within30Days, true);
  assert.equal(nearRule.effectiveDepositPercent, 100);

  // Conflict detection: morning overlap + underage rafting error
  const conflicts = detectBasketConflicts([
    {
      id: "1",
      slug: "guided-victoria-falls-tour",
      title: "Guided Victoria Falls Tour",
      preferredDate: "2027-02-15",
      timeSlot: "MORNING",
      durationHours: 2.5,
      minAge: 0,
      childAges: [8],
    },
    {
      id: "2",
      slug: "white-water-rafting",
      title: "White Water Rafting",
      preferredDate: "2027-02-15",
      timeSlot: "MORNING",
      durationHours: 7.5,
      minAge: 15,
      childAges: [8],
    },
  ]);
  assert.equal(conflicts.some((c) => c.severity === "ERROR"), true);
  assert.equal(conflicts.some((c) => c.severity === "WARNING"), true);
});

test("Standalone custom payment request totals, $2000/$500/$1500 deposit-balance flow, and token encryption work", () => {
  const totals = computePaymentRequestTotals(
    [
      { title: "Victoria Falls Lodge (4 nights)", quantity: 1, unitPriceCents: 150000 },
      { title: "Chobe Day Safari", quantity: 2, unitPriceCents: 25000 },
    ],
    0,
    0
  );
  assert.equal(totals.subtotalCents, 200000);
  assert.equal(totals.totalCents, 200000);

  // Deposit of $500 payable on $2,000 request
  const depositPayable = computePayableAmountCents({
    totalCents: 200000,
    paidCents: 0,
    amountDueCents: 50000,
    status: "PENDING",
    expiresAt: new Date(Date.now() + 86_400_000),
  });
  assert.equal(depositPayable.ok, true);
  if (depositPayable.ok) {
    assert.equal(depositPayable.payableCents, 50000);
    assert.equal(depositPayable.outstandingCents, 200000);
  }

  // After $500 paid -> status PARTIALLY_PAID & remaining balance $1,500
  const midStatus = recalculatePaymentRequestStatus({
    totalCents: 200000,
    paidCents: 50000,
    refundedCents: 0,
  });
  assert.equal(midStatus, "PARTIALLY_PAID");

  const balancePayable = computePayableAmountCents({
    totalCents: 200000,
    paidCents: 50000,
    amountDueCents: 150000,
    status: "PARTIALLY_PAID",
    expiresAt: new Date(Date.now() + 86_400_000),
  });
  assert.equal(balancePayable.ok, true);
  if (balancePayable.ok) {
    assert.equal(balancePayable.payableCents, 150000);
  }

  // Cancelled or expired links must reject payment
  const expiredCheck = computePayableAmountCents({
    totalCents: 200000,
    paidCents: 0,
    amountDueCents: 50000,
    status: "PENDING",
    expiresAt: new Date(Date.now() - 60_000),
  });
  assert.equal(expiredCheck.ok, false);

  const cancelledCheck = computePayableAmountCents({
    totalCents: 200000,
    paidCents: 0,
    amountDueCents: 50000,
    status: "CANCELLED",
    expiresAt: null,
  });
  assert.equal(cancelledCheck.ok, false);

  // PaymentRequest state machine
  assert.doesNotThrow(() =>
    assertValidPaymentRequestTransition("PENDING", "PARTIALLY_PAID")
  );
  assert.throws(
    () => assertValidPaymentRequestTransition("CANCELLED", "PAID"),
    StateTransitionError
  );

  // AES-256-GCM encryption roundtrip
  const rawToken = "test-secure-pay-token-99999";
  const cipher = encryptPaymentToken(rawToken);
  assert.notEqual(cipher, rawToken);
  assert.equal(decryptPaymentToken(cipher), rawToken);
});

test("DPO Pay XML builder and verifyToken response parser handle approved and declined cases", () => {
  const xmlReq = buildDpoCreateTokenXml({
    companyToken: "COMP-123",
    serviceType: "5525",
    amountCents: 50000,
    currency: "USD",
    merchantReference: "RAS-PR-TEST1",
    description: "Safari Deposit",
    customerEmail: "guest@example.com",
    customerName: "Jane Doe",
    redirectUrl: "https://roamingafricansafaris.co.zw/pay/tok?returned=1",
    backUrl: "https://roamingafricansafaris.co.zw/pay/tok",
    serviceDate: "2027-08-15 10:00:00",
  });
  assert.equal(xmlReq.includes("<PaymentAmount>500.00</PaymentAmount>"), true);
  assert.equal(xmlReq.includes("<PaymentCurrency>USD</PaymentCurrency>"), true);

  const okResp = parseDpoVerifyResponse(`
    <API3G>
      <Result>000</Result>
      <ResultExplanation>Transaction Paid</ResultExplanation>
      <CompanyRef>RAS-PR-TEST1</CompanyRef>
      <TransactionApproval>APP-7788</TransactionApproval>
      <TransactionAmount>500.00</TransactionAmount>
      <TransactionCurrency>USD</TransactionCurrency>
    </API3G>
  `);
  assert.equal(okResp.valid, true);
  assert.equal(okResp.paid, true);
  assert.equal(okResp.amountCents, 50000);
  assert.equal(okResp.merchantReference, "RAS-PR-TEST1");

  const failResp = parseDpoVerifyResponse(`
    <API3G>
      <Result>900</Result>
      <ResultExplanation>Transaction not paid yet</ResultExplanation>
      <CompanyRef>RAS-PR-TEST1</CompanyRef>
    </API3G>
  `);
  assert.equal(failResp.valid, true);
  assert.equal(failResp.paid, false);
});

test("Every local media path referenced across catalogs exists on disk with a safe image or video extension", () => {
  const allowedImageExt = new Set([".jpg", ".jpeg", ".png", ".webp", ".avif"]);
  const allowedVideoExt = new Set([".mp4", ".webm"]);
  const urls = new Map<string, "IMAGE" | "VIDEO">();

  for (const exp of Object.values(EXPERIENCE_MEDIA_MAP)) {
    urls.set(exp.featuredImage, "IMAGE");
    for (const g of exp.galleryImages) urls.set(g, "IMAGE");
  }
  for (const extra of EXTRA_EXPERIENCES_SEED) {
    urls.set(extra.featuredImage, "IMAGE");
    for (const g of extra.galleryImages) urls.set(g, "IMAGE");
  }
  for (const acc of ACCOMMODATION_SEED_DATA) {
    urls.set(acc.featuredImage, "IMAGE");
    for (const g of acc.galleryImages) urls.set(g, "IMAGE");
    for (const rm of acc.rooms) {
      urls.set(rm.featuredImage, "IMAGE");
      for (const g of rm.galleryImages) urls.set(g, "IMAGE");
    }
  }
  for (const item of GALLERY_SEED_ITEMS) {
    urls.set(item.url, item.mediaType ?? "IMAGE");
  }

  for (const [url, kind] of urls.entries()) {
    assert.equal(url.startsWith("/images/"), true, `Expected /images/ prefix: ${url}`);
    assert.equal(/[&+#]/.test(url), false, `URL-unsafe character (&, +, #) in path: ${url}`);
    const ext = path.extname(url).toLowerCase();
    const allowedSet = kind === "VIDEO" ? allowedVideoExt : allowedImageExt;
    assert.equal(allowedSet.has(ext), true, `Disallowed ${kind} extension for ${url}`);
    const diskPath = path.join(process.cwd(), "public", url.slice(1));
    assert.equal(fs.existsSync(diskPath), true, `Missing local asset on disk: ${diskPath}`);
  }
});

test("Canoe tours are completely excluded from media catalog, extra experiences, and gallery", () => {
  const serialized = JSON.stringify({
    mediaMap: EXPERIENCE_MEDIA_MAP,
    extra: EXTRA_EXPERIENCES_SEED,
    gallery: GALLERY_SEED_ITEMS,
  }).toLowerCase();

  assert.equal(serialized.includes("canoe"), false, "Found unexpected canoe reference in public catalog seeds");
});

test("escapeHtml, textToBrandedEmailHtml, and getSmtpConfig handle HTML escaping, links, and TLS port rules", () => {
  assert.equal(
    escapeHtml('<script>alert("xss")</script> & \'test\''),
    "&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt; &amp; &#39;test&#39;"
  );

  const html = textToBrandedEmailHtml(
    "Payment <Ready>",
    [
      "Roaming Africa Safaris (Victoria Falls, Zimbabwe)",
      "=========================================",
      "Hello <script>alert(1)</script>",
      "",
      "Pay securely here: https://roamingafricansafaris.co.zw/pay/abc123?ref=1",
      "-----------------------------------------",
    ].join("\n")
  );
  assert.equal(html.includes("<script>"), false);
  assert.equal(html.includes("&lt;script&gt;alert(1)&lt;/script&gt;"), true);
  assert.equal(html.includes("========================================="), false);
  assert.equal(
    html.includes('href="https://roamingafricansafaris.co.zw/pay/abc123?ref=1"'),
    true
  );

  const prevPort = process.env.SMTP_PORT;
  const prevSecure = process.env.SMTP_SECURE;
  try {
    delete process.env.SMTP_SECURE;
    process.env.SMTP_PORT = "465";
    assert.equal(getSmtpConfig().secure, true);
    assert.equal(getSmtpConfig().port, 465);

    process.env.SMTP_PORT = "587";
    assert.equal(getSmtpConfig().secure, false);
    assert.equal(getSmtpConfig().port, 587);
  } finally {
    if (prevPort === undefined) delete process.env.SMTP_PORT;
    else process.env.SMTP_PORT = prevPort;
    if (prevSecure === undefined) delete process.env.SMTP_SECURE;
    else process.env.SMTP_SECURE = prevSecure;
  }
});

test("createCustomerPortalToken and verifyCustomerPortalToken validate email, tamper resistance, and expiry", () => {
  const token = createCustomerPortalToken("  Guest.User@Example.COM  ");
  const valid = verifyCustomerPortalToken(token);
  assert.equal(valid.ok, true);
  if (valid.ok) {
    assert.equal(valid.email, "guest.user@example.com");
    assert.equal(valid.expiresAt > Date.now(), true);
  }

  const tampered = verifyCustomerPortalToken(`${token}tampered`);
  assert.equal(tampered.ok, false);

  const flippedHex = `${token.slice(0, -2)}${token.endsWith("00") ? "ff" : "00"}`;
  const tamperedHex = verifyCustomerPortalToken(flippedHex);
  assert.equal(tamperedHex.ok, false);

  const expiredToken = createCustomerPortalToken("guest@example.com", -5_000);
  const expired = verifyCustomerPortalToken(expiredToken);
  assert.equal(expired.ok, false);
});

test("Direct payment metadata helpers and unallocated detection handle references cleanly", () => {
  const note = formatDirectPaymentInternalNote({
    purpose: "Booking Deposit",
    customerReference: "WA-VICTORIA-150",
    notes: "Deposit agreed on WhatsApp",
  });
  const parsed = parseDirectPaymentMeta(note);
  assert.equal(parsed.isDirectPayment, true);
  assert.equal(parsed.customerReference, "WA-VICTORIA-150");

  const emptyMeta = parseDirectPaymentMeta("Standard staff invoice");
  assert.equal(emptyMeta.isDirectPayment, false);
  assert.equal(emptyMeta.customerReference, null);

  assert.equal(
    isUnallocatedPaymentRequest({ bookingId: null, quotationId: null }),
    true
  );
  assert.equal(
    isUnallocatedPaymentRequest({ bookingId: "bk-1", quotationId: null }),
    false
  );
  assert.equal(
    isUnallocatedPaymentRequest({ bookingId: null, quotationId: "qt-1" }),
    false
  );
});

test("Cloudflare Turnstile server verifier handles valid tokens, missing/unconfigured checks, replay, expiry, hostname, action, and network errors", async () => {
  const DUMMY_PASS_SECRET = "1x0000000000000000000000000000000AA";
  clearTurnstileReplayCacheForTests();

  // 1. Missing token rejected
  const missing = await verifyTurnstileToken({
    token: "   ",
    expectedActions: [TURNSTILE_ACTIONS.CONTACT_ENQUIRY],
    secretKeyOverride: DUMMY_PASS_SECRET,
  });
  assert.equal(missing.ok, false);
  if (!missing.ok) {
    assert.equal(missing.status, 400);
    assert.equal(missing.code, "MISSING_TOKEN");
  }

  // 2. Missing secret fails closed (temporarily clear env var)
  const prevSecret = process.env.TURNSTILE_SECRET_KEY;
  try {
    process.env.TURNSTILE_SECRET_KEY = "";
    const noSecret = await verifyTurnstileToken({
      token: "valid-looking-token",
      expectedActions: [TURNSTILE_ACTIONS.CONTACT_ENQUIRY],
    });
    assert.equal(noSecret.ok, false);
    if (!noSecret.ok) {
      assert.equal(noSecret.status, 503);
      assert.equal(noSecret.code, "TURNSTILE_NOT_CONFIGURED");
    }
  } finally {
    if (prevSecret === undefined) delete process.env.TURNSTILE_SECRET_KEY;
    else process.env.TURNSTILE_SECRET_KEY = prevSecret;
  }

  // 3. Valid Siteverify response with matching hostname + action passes once, then replay is blocked
  const okFetch: typeof fetch = async () =>
    new Response(
      JSON.stringify({
        success: true,
        hostname: "roamingafricasafaries.vercel.app",
        action: TURNSTILE_ACTIONS.CONTACT_ENQUIRY,
        challenge_ts: "2026-12-03T11:00:00Z",
      }),
      { status: 200, headers: { "Content-Type": "application/json" } }
    );

  const valid = await verifyTurnstileToken({
    token: "single-use-test-token-001",
    expectedActions: [TURNSTILE_ACTIONS.CONTACT_ENQUIRY],
    requestHost: "roamingafricasafaries.vercel.app",
    secretKeyOverride: DUMMY_PASS_SECRET,
    fetchImpl: okFetch,
  });
  assert.equal(valid.ok, true);
  if (valid.ok) {
    assert.equal(valid.hostname, "roamingafricasafaries.vercel.app");
    assert.equal(valid.action, TURNSTILE_ACTIONS.CONTACT_ENQUIRY);
  }

  const replayed = await verifyTurnstileToken({
    token: "single-use-test-token-001",
    expectedActions: [TURNSTILE_ACTIONS.CONTACT_ENQUIRY],
    requestHost: "roamingafricasafaries.vercel.app",
    secretKeyOverride: DUMMY_PASS_SECRET,
    fetchImpl: okFetch,
  });
  assert.equal(replayed.ok, false);
  if (!replayed.ok) {
    assert.equal(replayed.status, 403);
    assert.equal(replayed.code, "TOKEN_REUSED");
  }

  // 4. Cloudflare timeout-or-duplicate error code rejected with retryable hint
  const expiredFetch: typeof fetch = async () =>
    new Response(
      JSON.stringify({
        success: false,
        "error-codes": ["timeout-or-duplicate"],
      }),
      { status: 200, headers: { "Content-Type": "application/json" } }
    );

  const expired = await verifyTurnstileToken({
    token: "expired-token-002",
    expectedActions: [TURNSTILE_ACTIONS.SAFARI_PLANNER],
    secretKeyOverride: DUMMY_PASS_SECRET,
    fetchImpl: expiredFetch,
  });
  assert.equal(expired.ok, false);
  if (!expired.ok) {
    assert.equal(expired.status, 403);
    assert.equal(expired.code, "TOKEN_EXPIRED_OR_USED");
    assert.equal(expired.retryable, true);
  }

  // 5. Untrusted hostname rejected
  const badHostFetch: typeof fetch = async () =>
    new Response(
      JSON.stringify({
        success: true,
        hostname: "evil-phishing-domain.example",
        action: TURNSTILE_ACTIONS.ADMIN_LOGIN,
      }),
      { status: 200, headers: { "Content-Type": "application/json" } }
    );

  const badHost = await verifyTurnstileToken({
    token: "bad-host-token-003",
    expectedActions: [TURNSTILE_ACTIONS.ADMIN_LOGIN],
    requestHost: "roamingafricasafaries.vercel.app",
    secretKeyOverride: DUMMY_PASS_SECRET,
    fetchImpl: badHostFetch,
  });
  assert.equal(badHost.ok, false);
  if (!badHost.ok) {
    assert.equal(badHost.status, 403);
    assert.equal(badHost.code, "HOSTNAME_MISMATCH");
  }

  // 6. Action mismatch rejected
  const wrongActionFetch: typeof fetch = async () =>
    new Response(
      JSON.stringify({
        success: true,
        hostname: "roamingafricasafaries.vercel.app",
        action: TURNSTILE_ACTIONS.CONTACT_ENQUIRY,
      }),
      { status: 200, headers: { "Content-Type": "application/json" } }
    );

  const wrongAction = await verifyTurnstileToken({
    token: "wrong-action-token-004",
    expectedActions: [TURNSTILE_ACTIONS.ADMIN_LOGIN],
    requestHost: "roamingafricasafaries.vercel.app",
    secretKeyOverride: DUMMY_PASS_SECRET,
    fetchImpl: wrongActionFetch,
  });
  assert.equal(wrongAction.ok, false);
  if (!wrongAction.ok) {
    assert.equal(wrongAction.status, 403);
    assert.equal(wrongAction.code, "ACTION_MISMATCH");
  }

  // 7. Network / fetch error fails closed gracefully
  const failingFetch: typeof fetch = async () => {
    throw new Error("Simulated Cloudflare outage");
  };

  const netErr = await verifyTurnstileToken({
    token: "net-error-token-005",
    expectedActions: [TURNSTILE_ACTIONS.DIRECT_PAYMENT],
    secretKeyOverride: DUMMY_PASS_SECRET,
    fetchImpl: failingFetch,
  });
  assert.equal(netErr.ok, false);
  if (!netErr.ok) {
    assert.equal(netErr.status, 503);
    assert.equal(netErr.code, "VERIFICATION_NETWORK_ERROR");
  }

  clearTurnstileReplayCacheForTests();
});

test("All 26 researched experience catalog records start unapproved with accurate supplier & fee benchmarks", () => {
  assert.equal(EXPERIENCE_CATALOG_LIST.length, 26);

  const uniqueSlugs = new Set(EXPERIENCE_CATALOG_LIST.map((e) => e.slug));
  assert.equal(uniqueSlugs.size, 26);

  // Management approval checklist starts 0/26 approved
  assert.equal(
    EXPERIENCE_CATALOG_LIST.every((e) => e.pricingApprovalStatus === "PENDING_APPROVAL"),
    true
  );

  // Helicopter 12-13 min: $173 base + $37 fees = $210
  const heli12 = EXPERIENCE_PRICING_CATALOG["12-13-min-helicopter-flight"];
  assert.equal(heli12.priceCents, 17300);
  assert.equal(heli12.statutoryFeeCents, 3700);
  assert.equal(heli12.compulsoryFeesConfirmed, true);

  // Jetboat: normal $141 + promo $123 separate + minAge 10
  const jet = EXPERIENCE_PRICING_CATALOG["jetboat"];
  assert.equal(jet.priceCents, 14100);
  assert.equal(jet.promoPriceCents, 12300);
  assert.equal(jet.minAge, 10);

  // Gorge Swing: minAge 6
  assert.equal(EXPERIENCE_PRICING_CATALOG["gorge-swing"].minAge, 6);

  // Boma Dinner: $60 dinner-only (transfers excluded)
  assert.equal(EXPERIENCE_PRICING_CATALOG["boma-dinner"].priceCents, 6000);

  // Rhino tracking: Zambia alternative ($140 + $10), NOT mapped to zambezi-national-park
  const rhino = EXPERIENCE_PRICING_CATALOG["rhino-tracking-safari"];
  assert.equal(rhino.priceCents, 14000);
  assert.equal(rhino.statutoryFeeCents, 1000);
  assert.equal(rhino.compulsoryFeesConfirmed, false);
  assert.equal(rhino.destinationSlugOverride, "victoria-falls");

  // Bird Watching preserved at featured slot & range $115-$150
  const bird = EXPERIENCE_PRICING_CATALOG["bird-watching"];
  assert.equal(bird.priceCents, 11500);
  assert.equal(bird.priceRangeMaxCents, 15000);
  assert.equal(bird.preserveFeaturedSort, true);

  // Quad biking & Art & Craft Markets remain Price on request
  assert.equal(EXPERIENCE_PRICING_CATALOG["quad-biking-adventure"].priceDisplayMode, "ON_REQUEST");
  assert.equal(EXPERIENCE_PRICING_CATALOG["victoria-falls-craft-markets"].priceDisplayMode, "ON_REQUEST");
});

test("Standardized experience price presentation formats, promo expiry, and compulsory fee totals", () => {
  const dec2026 = new Date("2026-12-10T12:00:00.000Z");
  const jan2027 = new Date("2027-01-10T12:00:00.000Z");

  // 12-13 min Helicopter Flight -> US$210 per person
  const heliDisplay = formatExperiencePriceDisplay(
    EXPERIENCE_PRICING_CATALOG["12-13-min-helicopter-flight"],
    dec2026
  );
  assert.equal(heliDisplay.headline, "US$210 per person");
  assert.equal(heliDisplay.displayedAdultTotalCents, 21000);

  // Sunset Cruise -> From US$81 per person (incl. US$12 compulsory fee)
  const sunsetDisplay = formatExperiencePriceDisplay(
    EXPERIENCE_PRICING_CATALOG["sunset-cruise"],
    dec2026
  );
  assert.equal(sunsetDisplay.headline, "From US$81 per person");

  // Tiger Fishing -> From US$150 per person
  const tigerDisplay = formatExperiencePriceDisplay(
    EXPERIENCE_PRICING_CATALOG["zambezi-tiger-fishing"],
    dec2026
  );
  assert.equal(tigerDisplay.headline, "From US$150 per person");

  // Bird Watching -> US$115–150 per person
  const birdDisplay = formatExperiencePriceDisplay(
    EXPERIENCE_PRICING_CATALOG["bird-watching"],
    dec2026
  );
  assert.equal(birdDisplay.headline, "US$115–150 per person");

  // Quad Biking -> Price on request
  const quadDisplay = formatExperiencePriceDisplay(
    EXPERIENCE_PRICING_CATALOG["quad-biking-adventure"],
    dec2026
  );
  assert.equal(quadDisplay.headline, "Price on request");

  // Jetboat Promo ($123 active in Dec 2026 -> reverts to $141 in Jan 2027)
  const jetPromoActive = formatExperiencePriceDisplay(
    EXPERIENCE_PRICING_CATALOG["jetboat"],
    dec2026
  );
  assert.equal(jetPromoActive.isPromoActive, true);
  assert.equal(jetPromoActive.headline, "US$123 per person");
  assert.equal(jetPromoActive.promoBadge?.includes("US$141"), true);

  const jetPromoExpired = formatExperiencePriceDisplay(
    EXPERIENCE_PRICING_CATALOG["jetboat"],
    jan2027
  );
  assert.equal(jetPromoExpired.isPromoActive, false);
  assert.equal(jetPromoExpired.headline, "US$141 per person");
});

test("Residency fees, Tiger Fishing variants, child rates, and Safari Journey totals calculate accurately", () => {
  const dec2026 = new Date("2026-12-10T12:00:00.000Z");

  // Guided Victoria Falls Tour residency totals: Zim $39, SADC $67, International $90
  const fallsEntry = EXPERIENCE_PRICING_CATALOG["guided-victoria-falls-tour"];
  const fallsModel = {
    id: "exp-falls",
    title: "Guided Victoria Falls Tour",
    priceCents: fallsEntry.priceCents,
    approvedSellingPriceCents: 3200,
    priceDisplayMode: fallsEntry.priceDisplayMode,
    statutoryFeeCents: fallsEntry.statutoryFeeCents,
    compulsoryFeesConfirmed: true,
    minAge: 0,
    maxAge: null,
    minGroupSize: 1,
    maxCapacity: 20,
    pricingModel: "PER_PERSON" as const,
    pricingApprovalStatus: "APPROVED" as const,
    verificationStatus: "VERIFIED" as const,
    bookingMode: "INSTANT" as const,
    residencyPricing: fallsEntry.residencyPricing,
  };

  assert.equal(
    calculateExperiencePrice(fallsModel, {
      adultsCount: 1,
      childrenCount: 0,
      residencyTier: "ZIMBABWEAN",
      referenceNow: dec2026,
    }).totalCents,
    3900
  );
  assert.equal(
    calculateExperiencePrice(fallsModel, {
      adultsCount: 1,
      childrenCount: 0,
      residencyTier: "SADC",
      referenceNow: dec2026,
    }).totalCents,
    6700
  );
  assert.equal(
    calculateExperiencePrice(fallsModel, {
      adultsCount: 1,
      childrenCount: 0,
      residencyTier: "INTERNATIONAL",
      referenceNow: dec2026,
    }).totalCents,
    9000
  );

  // Tiger Fishing variants ($150 / $200 / $300) + min 2 guests enforcement
  const tigerEntry = EXPERIENCE_PRICING_CATALOG["zambezi-tiger-fishing"];
  const tigerModel = {
    id: "exp-tiger",
    title: "Upper Zambezi Catch-and-Release Tiger Fishing",
    priceCents: tigerEntry.priceCents,
    statutoryFeeCents: 0,
    compulsoryFeesConfirmed: false,
    minAge: 8,
    maxAge: null,
    minGroupSize: 2,
    maxCapacity: 8,
    pricingModel: "PER_PERSON" as const,
    variants: (tigerEntry.variants || []).map((v, i) => ({
      id: `var-${i}`,
      name: v.name,
      priceCents: v.priceCents,
      statutoryFeeCents: v.statutoryFeeCents,
      minParticipants: v.minParticipants,
      isDefault: v.isDefault,
      isActive: true,
    })),
  };

  assert.throws(
    () => calculateExperiencePrice(tigerModel, { adultsCount: 1, childrenCount: 0 }),
    PricingValidationError
  );
  const halfDayCalc = calculateExperiencePrice(tigerModel, {
    adultsCount: 2,
    childrenCount: 0,
    variantId: "var-1",
    referenceNow: dec2026,
  });
  assert.equal(halfDayCalc.subtotalCents, 40000);

  // Pure Africa Sunset Cruise fixed child rate ($35) + Cheetah Walk ($85) + Helicopter infant free ($0)
  const sunsetEntry = EXPERIENCE_PRICING_CATALOG["sunset-cruise"];
  const sunsetCalc = calculateExperiencePrice(
    {
      id: "exp-sun",
      title: "Sunset Cruise",
      priceCents: sunsetEntry.priceCents,
      statutoryFeeCents: sunsetEntry.statutoryFeeCents,
      compulsoryFeesConfirmed: true,
      minAge: 0,
      maxAge: null,
      minGroupSize: 1,
      maxCapacity: 20,
      pricingModel: "PER_PERSON",
      ageBands: sunsetEntry.ageBands,
    },
    { adultsCount: 2, childrenCount: 1, childAges: [8], referenceNow: dec2026 }
  );
  // 2 * $69 + 1 * $35 = $173 activity + 3 * $12 fees = $209
  assert.equal(sunsetCalc.subtotalCents, 17300);
  assert.equal(sunsetCalc.statutoryFeesCents, 3600);
  assert.equal(sunsetCalc.totalCents, 20900);

  // Safari Journey 1 & 2 recalculated totals
  const j1 = calculateJourneyPackageTotals(
    [
      "guided-victoria-falls-tour",
      "sunset-cruise",
      "game-drive-zambezi-np",
      "12-13-min-helicopter-flight",
      "boma-dinner",
    ].map((slug) => ({
      slug,
      title: slug,
      priceCents: EXPERIENCE_PRICING_CATALOG[slug].priceCents,
      statutoryFeeCents: EXPERIENCE_PRICING_CATALOG[slug].statutoryFeeCents,
      compulsoryFeesConfirmed: EXPERIENCE_PRICING_CATALOG[slug].compulsoryFeesConfirmed,
    }))
  );
  assert.equal(j1.indicativePackageTotalCents, 49600);
  assert.equal(j1.confirmedFeesTotalCents, 6700);

  const j2 = calculateJourneyPackageTotals(
    [
      "guided-victoria-falls-tour",
      "luxury-cruise",
      "full-day-chobe-trip",
      "25-min-helicopter-flight",
      "dinner-cruise",
      "game-drive-zambezi-np",
    ].map((slug) => ({
      slug,
      title: slug,
      priceCents: EXPERIENCE_PRICING_CATALOG[slug].priceCents,
      statutoryFeeCents: EXPERIENCE_PRICING_CATALOG[slug].statutoryFeeCents,
      compulsoryFeesConfirmed: EXPERIENCE_PRICING_CATALOG[slug].compulsoryFeesConfirmed,
    }))
  );
  assert.equal(j2.indicativePackageTotalCents, 92632);
  assert.equal(j2.confirmedFeesTotalCents, 4200);
});

test("Server payment gate blocks unapproved, unconfirmed-fee, expired-2027, and quote-only checkouts", () => {
  const dec2026 = new Date("2026-12-10T12:00:00.000Z");
  const baseEligible = {
    id: "exp-1",
    title: "12–13 min Helicopter Flight",
    priceCents: 17300,
    approvedSellingPriceCents: 17300,
    priceDisplayMode: "FIXED" as const,
    statutoryFeeCents: 3700,
    compulsoryFeesConfirmed: true,
    minAge: 0,
    maxAge: null,
    minGroupSize: 1,
    maxCapacity: 20,
    pricingModel: "PER_PERSON" as const,
    pricingApprovalStatus: "APPROVED" as const,
    verificationStatus: "VERIFIED" as const,
    bookingMode: "INSTANT" as const,
    rateValidFrom: "2026-12-04T00:00:00.000Z",
    rateValidTo: "2026-12-31T23:59:59.000Z",
  };

  assert.equal(
    evaluateAutomaticCheckoutEligibility(baseEligible, {
      travelDate: "2026-12-20",
      referenceNow: dec2026,
    }).eligible,
    true
  );

  // Unapproved fails
  assert.equal(
    evaluateAutomaticCheckoutEligibility(
      { ...baseEligible, pricingApprovalStatus: "PENDING_APPROVAL" },
      { travelDate: "2026-12-20", referenceNow: dec2026 }
    ).eligible,
    false
  );

  // Unconfirmed fees fail
  assert.equal(
    evaluateAutomaticCheckoutEligibility(
      { ...baseEligible, compulsoryFeesConfirmed: false },
      { travelDate: "2026-12-20", referenceNow: dec2026 }
    ).eligible,
    false
  );

  // 2027 travel date outside 2026 rate validity fails
  assert.equal(
    evaluateAutomaticCheckoutEligibility(baseEligible, {
      travelDate: "2027-06-15",
      referenceNow: dec2026,
    }).eligible,
    false
  );

  // Unknown child rate fails
  assert.equal(
    evaluateAutomaticCheckoutEligibility(baseEligible, {
      travelDate: "2026-12-20",
      referenceNow: dec2026,
      hasUnknownChildRates: true,
    }).eligible,
    false
  );

  // Public query layer must never select confidential supplierNetCents
  const publicSource = fs.readFileSync(
    path.join(process.cwd(), "lib", "data", "public.ts"),
    "utf8"
  );
  assert.equal(publicSource.includes("supplierNetCents: true"), false);
  assert.equal(publicSource.includes("pricingApprovalNotes: true"), false);
  assert.equal(formatUsdWithPrefix(32802), "US$328.02");
});

test("Gallery video catalog seeds all 12 verified MP4 files, accommodations include Outbound Holidays pricing, and site content CMS normalizer preserves defaults", () => {
  const videos = GALLERY_SEED_ITEMS.filter((i) => i.mediaType === "VIDEO");
  assert.equal(videos.length, 12);
  assert.equal(videos.some((v) => v.isFeatured), true);

  assert.equal(ACCOMMODATION_SEED_DATA.length, 12);
  for (const acc of ACCOMMODATION_SEED_DATA) {
    assert.equal(
      typeof acc.startingPriceCents === "number" && acc.startingPriceCents > 0,
      true,
      `Missing startingPriceCents for ${acc.slug}`
    );
    assert.equal(
      Boolean(acc.priceUnitLabel && acc.priceUnitLabel.trim().length > 0),
      true,
      `Missing priceUnitLabel for ${acc.slug}`
    );
    for (const rm of acc.rooms) {
      assert.equal(
        typeof rm.priceCents === "number" && rm.priceCents > 0,
        true,
        `Missing room priceCents for ${acc.slug}/${rm.slug}`
      );
    }
  }

  const normalized = normalizeSiteFrontendContent({
    brand: { email: "desk@roamingafricansafaris.co.zw" },
    home: {
      hero: { title: "Custom Safari Headline" },
    },
  });
  assert.equal(normalized.brand.email, "desk@roamingafricansafaris.co.zw");
  assert.equal(normalized.brand.displayName, DEFAULT_SITE_FRONTEND_CONTENT.brand.displayName);
  assert.equal(normalized.home.hero.title, "Custom Safari Headline");
  assert.equal(
    normalized.home.hero.primaryCtaLabel,
    DEFAULT_SITE_FRONTEND_CONTENT.home.hero.primaryCtaLabel
  );
  assert.equal(
    normalized.pages.about.heading,
    DEFAULT_SITE_FRONTEND_CONTENT.pages.about.heading
  );
});

test("validatePasswordStrength and Turnstile CMS auth actions enforce strong credentials", () => {
  assert.equal(validatePasswordStrength("short1").ok, false);
  assert.equal(validatePasswordStrength("abcdefgh").ok, false);
  assert.equal(validatePasswordStrength("12345678").ok, false);
  assert.equal(validatePasswordStrength("Safari2026!").ok, true);

  assert.equal(TURNSTILE_ACTIONS.ADMIN_LOGIN, "admin_login");
  assert.equal(TURNSTILE_ACTIONS.ADMIN_REGISTER, "admin_register");
  assert.equal(TURNSTILE_ACTIONS.ADMIN_FORGOT_PASSWORD, "admin_forgot_password");
});

test("Costing engine computes integer-cent profitability, floor margin guard, discount simulation, conflict checks, and safe CSV parsing", () => {
  const result = calculateCostingCore({
    title: "3-Night Victoria Falls Escape",
    residencyBand: "INTERNATIONAL",
    adultsCount: 2,
    childrenCount: 1,
    childAges: [8],
    nightsCount: 3,
    startDate: "2026-08-10",
    profitabilityMode: "TARGET_MARGIN",
    targetMarginBps: 2000,
    floorMarginBps: 1500,
    markupBps: 2500,
    fixedProfitCents: 0,
    commissionMode: "NONE",
    commissionBps: 0,
    commissionFixedCents: 0,
    paymentFeeBps: 300,
    contingencyBps: 500,
    roundingMode: "NONE",
    fxRates: DEFAULT_INTERNAL_FX_RATES,
    lineItems: [
      {
        id: "line-lodge",
        supplierName: "Zambezi Sands Lodge",
        itemType: "ACCOMMODATION",
        title: "Luxury River Suite",
        pricingBasis: "PER_PERSON_PER_NIGHT",
        currency: "USD",
        netRateCents: 20000,
        childUnder11Cents: 10000,
        nights: 3,
        dayNumber: 1,
        timeSlot: "FLEXIBLE",
        isVerified: true,
      },
      {
        id: "line-cruise",
        supplierName: "Zambezi Explorer",
        itemType: "ACTIVITY",
        title: "Sunset River Cruise",
        pricingBasis: "PER_PERSON",
        currency: "USD",
        netRateCents: 7500,
        childUnder11Cents: 3750,
        dayNumber: 2,
        timeSlot: "EVENING",
        isVerified: true,
      },
    ],
  });

  assert.equal(result.ok, true);
  assert.equal(result.lines.length, 2);
  assert.equal(result.supplierNetSubtotalCents > 0, true);
  assert.equal(result.totalSellingPriceCents > result.totalNetCostCents, true);
  assert.equal(result.marginBps >= 1500, true);

  // Manual below-cost price triggers negative-profit blocking issue
  const lowManualCheck = calculateCostingCore({
    title: "Low Manual Price Check",
    residencyBand: "INTERNATIONAL",
    adultsCount: 2,
    childrenCount: 0,
    childAges: [],
    nightsCount: 1,
    profitabilityMode: "MANUAL_PRICE",
    targetMarginBps: 2000,
    floorMarginBps: 1500,
    markupBps: 0,
    fixedProfitCents: 0,
    manualPriceCents: 5000,
    commissionMode: "NONE",
    commissionBps: 0,
    commissionFixedCents: 0,
    paymentFeeBps: 0,
    contingencyBps: 0,
    roundingMode: "NONE",
    fxRates: DEFAULT_INTERNAL_FX_RATES,
    lineItems: [
      {
        id: "line-1",
        supplierName: "Operator",
        itemType: "ACTIVITY",
        title: "Game Drive",
        pricingBasis: "PER_PERSON",
        currency: "USD",
        netRateCents: 10000,
        isVerified: true,
      },
    ],
  });
  assert.equal(lowManualCheck.blockingIssues.length > 0, true);

  // Downward rounding that dips below floorMarginBps auto-corrects upward
  const floorCheck = calculateCostingCore({
    title: "Floor Guard Check",
    residencyBand: "INTERNATIONAL",
    adultsCount: 2,
    childrenCount: 0,
    childAges: [],
    nightsCount: 1,
    profitabilityMode: "TARGET_MARGIN",
    targetMarginBps: 1500,
    floorMarginBps: 1500,
    markupBps: 0,
    fixedProfitCents: 0,
    commissionMode: "NONE",
    commissionBps: 0,
    commissionFixedCents: 0,
    paymentFeeBps: 0,
    contingencyBps: 0,
    roundingMode: "DOWN_5",
    fxRates: DEFAULT_INTERNAL_FX_RATES,
    lineItems: [
      {
        id: "line-2",
        supplierName: "Operator",
        itemType: "ACTIVITY",
        title: "Game Drive",
        pricingBasis: "PER_PERSON",
        currency: "USD",
        netRateCents: 10000,
        isVerified: true,
      },
    ],
  });
  assert.equal(floorCheck.floorBreachedAndCorrected, true);
  assert.equal(floorCheck.marginBps >= 1500, true);

  const sim = simulateCostingDiscount(result, {
    mode: "PERCENT",
    value: 50,
    paymentFeeBps: 300,
    floorMarginBps: 1500,
  });
  assert.equal(sim.breachesFloor, true);

  const conflicts = checkItineraryConflicts(
    [
      {
        id: "c1",
        supplierName: "Op A",
        itemType: "ACTIVITY",
        title: "Morning Walk",
        pricingBasis: "PER_PERSON",
        currency: "USD",
        netRateCents: 8000,
        dayNumber: 1,
        timeSlot: "MORNING",
      },
      {
        id: "c2",
        supplierName: "Op B",
        itemType: "ACTIVITY",
        title: "Helicopter Flight",
        pricingBasis: "PER_PERSON",
        currency: "USD",
        netRateCents: 18000,
        dayNumber: 1,
        timeSlot: "MORNING",
      },
    ],
    { startDate: "2026-08-10", nightsCount: 2 }
  );
  assert.equal(conflicts.length >= 1, true);

  // CSV formula-injection guard & CSV rate parsing
  assert.equal(sanitizeCsvCell("=CMD('calc')").startsWith(`"'=`), true);
  const parsedCsv = parseSupplierRateCsv(
    "supplier_name,title,item_type,pricing_basis,net_rate_usd,currency\nTest Lodge,Suite Night,ACCOMMODATION,PER_ROOM_PER_NIGHT,240,USD"
  );
  assert.equal(parsedCsv.length, 1);
  assert.equal(parsedCsv[0].netRateCents, 24000);
});

test("Shared libraries, SEO center, extended Site CMS defaults, and public query secrecy guards pass", () => {
  const libs = normalizeSharedLibraries({
    property_amenities: [{ id: "wifi", kind: "property_amenities", name: "Starlink Wi-Fi" }],
  });
  assert.equal(libs.property_amenities[0].name, "Starlink Wi-Fi");
  assert.equal(libs.room_amenities.length > 0, true);

  const depCount = countSharedLibraryDependencies("Starlink Wi-Fi", "property_amenities", [
    { amenities: ["Starlink Wi-Fi", "Pool"], rooms: [{ amenities: ["Balcony"] }] },
  ]);
  assert.equal(depCount, 1);

  // Removed routes (/specials, /search) stay absent from canonical SEO static routes
  assert.equal(CANONICAL_STATIC_ROUTES.some((r) => r.path === "/specials"), false);
  assert.equal(CANONICAL_STATIC_ROUTES.some((r) => r.path === "/search"), false);

  const seoScore = scorePublishedContentSeo({
    entityType: "EXPERIENCE",
    slug: "bird-watching-safari",
    title: "Bird Watching Safari Along the Zambezi Riverbed",
    seoTitle: "Bird Watching Safari in Victoria Falls & Zambezi",
    seoDescription:
      "Guided riverfront bird watching along the Zambezi riverbed in Victoria Falls, spotting endemic species in tranquil riparian woodland.",
    ogImage: "/images/Experiences/Bird%20Watching/riverbed.jpg",
    featuredImage: "/images/Experiences/Bird%20Watching/riverbed.jpg",
    bodyText: "word ".repeat(220),
    structuredCount: 3,
  });
  assert.equal(seoScore.score >= 85, true);
  assert.equal(seoScore.grade, "STRONG");

  const overrides = normalizeRouteSeoOverrides({
    journal: { path: "journal", seoTitle: "Safari Journal", noIndex: false },
  });
  assert.equal(overrides["/journal"].path, "/journal");
  assert.equal(overrides["/journal"].seoTitle, "Safari Journal");

  const sitemapCfg = normalizeSitemapConfig({
    excludedPaths: ["/admin", "private-draft"],
  });
  assert.equal(sitemapCfg.excludedPaths.includes("/private-draft"), true);

  const normalizedSite = normalizeSiteFrontendContent({
    homeVisibility: { whyUs: false },
    pages: { journal: { title: "Field Notes Hub" } },
  });
  assert.equal(normalizedSite.homeVisibility.whyUs, false);
  assert.equal(normalizedSite.homeVisibility.hero, true);
  assert.equal(normalizedSite.pages.journal.title, "Field Notes Hub");
  assert.equal(
    normalizedSite.pages.planMySafari.title,
    DEFAULT_SITE_FRONTEND_CONTENT.pages.planMySafari.title
  );
  assert.equal(
    Boolean(normalizedSite.design.brandOrange && normalizedSite.header.navItems.length > 0),
    true
  );

  // Public data layer must never expose internal costing/rate fields
  const publicSource = fs.readFileSync(
    path.join(process.cwd(), "lib", "data", "public.ts"),
    "utf8"
  );
  assert.equal(publicSource.includes("internalSupplierRateCents"), false);
  assert.equal(publicSource.includes("internalCostCents"), false);
  assert.equal(publicSource.includes("internalSnapshot"), false);
});

test("Roaming Africa branding icons, manifest, and Contact navigation defaults are present", () => {
  const faviconPath = path.join(process.cwd(), "app", "favicon.ico");
  assert.equal(fs.existsSync(faviconPath), true);
  const faviconSha256 = crypto
    .createHash("sha256")
    .update(fs.readFileSync(faviconPath))
    .digest("hex")
    .toUpperCase();
  assert.notEqual(
    faviconSha256,
    "C28FDD2A4F31E2DC64F653962286DA5C82A4CDFC518B242D32812C624E9A19A4"
  );

  for (const relPath of [
    ["app", "icon.png"],
    ["app", "apple-icon.png"],
    ["app", "manifest.ts"],
    ["public", "images", "logo", "icon-192.png"],
    ["public", "images", "logo", "icon-512.png"],
  ]) {
    assert.equal(fs.existsSync(path.join(process.cwd(), ...relPath)), true);
  }

  assert.equal(
    fs.existsSync(path.join(process.cwd(), "public", "vercel.svg")),
    false
  );
  assert.equal(
    DEFAULT_SITE_FRONTEND_CONTENT.header.navItems.some(
      (item) => item.href === "/contact"
    ),
    true
  );
});
