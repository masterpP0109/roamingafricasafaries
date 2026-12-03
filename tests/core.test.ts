import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {
  calculatePercentageCents,
  computeDepositAndBalance,
  computeRemainingBalance,
  formatUsd,
} from "../lib/money";
import {
  assertValidBookingTransition,
  assertValidPaymentRequestTransition,
  assertValidPaymentTransition,
  StateTransitionError,
} from "../lib/state-machines";
import {
  calculateExperiencePrice,
  detectBasketConflicts,
  PricingValidationError,
  resolveEffectiveDepositPercent,
} from "../lib/pricing";
import { recommendFromCompass } from "../lib/recommendations";
import { hashToken, timingSafeTokenMatch } from "../lib/auth";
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

test("Every local media path referenced across catalogs exists on disk with a safe image extension", () => {
  const allowedExt = new Set([".jpg", ".jpeg", ".png", ".webp", ".avif"]);
  const urls = new Set<string>();

  for (const exp of Object.values(EXPERIENCE_MEDIA_MAP)) {
    urls.add(exp.featuredImage);
    for (const g of exp.galleryImages) urls.add(g);
  }
  for (const extra of EXTRA_EXPERIENCES_SEED) {
    urls.add(extra.featuredImage);
    for (const g of extra.galleryImages) urls.add(g);
  }
  for (const acc of ACCOMMODATION_SEED_DATA) {
    urls.add(acc.featuredImage);
    for (const g of acc.galleryImages) urls.add(g);
    for (const rm of acc.rooms) {
      urls.add(rm.featuredImage);
      for (const g of rm.galleryImages) urls.add(g);
    }
  }
  for (const item of GALLERY_SEED_ITEMS) {
    urls.add(item.url);
  }

  for (const url of urls) {
    assert.equal(url.startsWith("/images/"), true, `Expected /images/ prefix: ${url}`);
    assert.equal(/[&+#]/.test(url), false, `URL-unsafe character (&, +, #) in path: ${url}`);
    const ext = path.extname(url).toLowerCase();
    assert.equal(allowedExt.has(ext), true, `Disallowed extension for ${url}`);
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
