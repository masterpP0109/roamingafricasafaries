import {
  PriceDisplayMode,
  PricingApprovalStatus,
  PricingModel,
  VerificationStatus,
} from "@prisma/client";

export type ResidencyTierKey = "ZIMBABWEAN" | "SADC" | "INTERNATIONAL";

export type ResidencyFeeOption = {
  tier: ResidencyTierKey;
  label: string;
  feeCents: number;
  confirmed: boolean;
  note: string;
};

export type ChildAgeBandSeed = {
  label: string;
  minAge: number;
  maxAge: number;
  percentOfAdult: number;
  fixedPriceCents: number | null;
  requiresConfirmation: boolean;
  note: string;
};

export type ExperienceVariantSeed = {
  name: string;
  description: string;
  durationLabel: string;
  priceCents: number;
  statutoryFeeCents?: number;
  minParticipants?: number;
  isDefault?: boolean;
  sortOrder: number;
};

export type SupplierCatalogEntry = {
  id: string;
  name: string;
  websiteUrl: string;
  verificationStatus: string;
  cancellationPolicy: string;
  internalNotes: string;
};

export type ExperiencePricingCatalogEntry = {
  slug: string;
  previousPriceCents: number | null;
  supplierId: string;
  operatorName: string;
  supplierProductCode: string;
  sourceUrl: string;
  priceCents: number | null;
  rackRateCents: number | null;
  approvedSellingPriceCents: number | null;
  priceDisplayMode: PriceDisplayMode;
  priceRangeMaxCents?: number | null;
  pricingModel: PricingModel;
  statutoryFeeCents: number;
  compulsoryFeesConfirmed: boolean;
  feeBreakdownNote: string;
  optionalChargesNote?: string | null;
  pricingNote: string;
  residencyPricing?: ResidencyFeeOption[] | null;
  promoPriceCents?: number | null;
  promoValidFrom?: string | null;
  promoValidTo?: string | null;
  promoLabel?: string | null;
  rateValidFrom: string;
  rateValidTo: string;
  pricingVerifiedAt: string;
  pricingApprovalStatus: PricingApprovalStatus;
  verificationStatus: VerificationStatus;
  minGroupSize?: number;
  minAge?: number;
  durationLabel?: string;
  durationHours?: number;
  destinationSlugOverride?: string;
  subtitleOverride?: string;
  shortDescriptionOverride?: string;
  overviewOverride?: string;
  practicalInfoOverride?: string;
  inclusionsOverride?: string[];
  exclusionsOverride?: string[];
  internalNotes: string;
  ageBands?: ChildAgeBandSeed[];
  variants?: ExperienceVariantSeed[];
  preserveFeaturedSort?: boolean;
};

export const PRICING_RESEARCH_BASELINE_ISO = "2026-12-04T00:00:00.000Z";
export const PRICING_VALIDITY_END_ISO = "2026-12-31T23:59:59.000Z";

export const SUPPLIER_SEED_CATALOG: SupplierCatalogEntry[] = [
  {
    id: "sup-wild-horizons",
    name: "Wild Horizons",
    websiteUrl: "https://wildhorizons.co.za/",
    verificationStatus: "PENDING_RATE_APPROVAL",
    cancellationPolicy:
      "Wild Horizons standard Victoria Falls & Chobe cancellation policy applies; verify exact product cutoff terms on booking.",
    internalNotes:
      "Official reference: https://wildhorizons.co.za/ and live date-specific Activitar booking engine https://wildhorizons.activitar.com/products (baseline 4 Dec 2026). Confirm confidential agent net rates and 2027 rate sheets before enabling instant payment.",
  },
  {
    id: "sup-shearwater",
    name: "Shearwater Victoria Falls",
    websiteUrl: "https://www.shearwatervictoriafalls.com/",
    verificationStatus: "PENDING_RATE_APPROVAL",
    cancellationPolicy:
      "Shearwater standard activity and bridge cancellation rules apply; confirm medical/weight/age restrictions per product.",
    internalNotes:
      "Official reference: https://www.shearwatervictoriafalls.com/ (baseline 4 Dec 2026). Confirm 2027 contract net rates, helicopter fuel levies/park charges, and promotional rate end dates.",
  },
  {
    id: "sup-pure-africa",
    name: "Pure Africa",
    websiteUrl: "https://pure.africa/",
    verificationStatus: "PENDING_RATE_APPROVAL",
    cancellationPolicy:
      "Pure Africa river cruise cancellation terms apply; Zambezi River National Parks fees payable per operator rules.",
    internalNotes:
      "Official reference: https://pure.africa/ (baseline 4 Dec 2026). Published Luxury Deck, Signature Deck, and Dinner Cruise starting rates exclude US$12 National Parks fee (payable before cruise).",
  },
  {
    id: "sup-vf-safari-collection",
    name: "Victoria Falls Safari Collection",
    websiteUrl: "https://victoria-falls-safari-collection.com/",
    verificationStatus: "PENDING_RATE_APPROVAL",
    cancellationPolicy: "Standard dining reservation cancellation terms apply.",
    internalNotes:
      "Official reference: https://victoria-falls-safari-collection.com/ (baseline 4 Dec 2026). Boma Dinner US$60 is dinner-only (transfers excluded); transfer-inclusive rate must be quoted separately.",
  },
  {
    id: "sup-simunye",
    name: "Victoria Falls Theatre Company (Simunye)",
    websiteUrl: "https://simunye.live/",
    verificationStatus: "PENDING_RATE_APPROVAL",
    cancellationPolicy: "Evening theatre ticket terms apply; confirm transfer cutoff.",
    internalNotes:
      "Official reference: https://simunye.live/ (baseline 4 Dec 2026). Confirm 2027 seat allocation, child pricing, and optional return transfer surcharges.",
  },
  {
    id: "sup-chikara",
    name: "Chikara Quads & Adventures",
    websiteUrl: "https://chikaraadventures.com/",
    verificationStatus: "AWAITING_DIRECT_RATE",
    cancellationPolicy: "Confirm rider indemnity and weather rescheduling rules with operator.",
    internalNotes:
      "Official reference: https://chikaraadventures.com/ (baseline 4 Dec 2026). Direct rate still required for Roaming Africa's 1.5–2 hour itinerary (do not substitute 1-hour US$70 third-party rate).",
  },
  {
    id: "sup-joes-fishing",
    name: "Joe's Original Fishing Safaris",
    websiteUrl: "https://wearevictoriafalls.com/",
    verificationStatus: "PENDING_RATE_APPROVAL",
    cancellationPolicy: "Minimum 2 guests per boat; confirm charter deposit and river permit fees.",
    internalNotes:
      "Baseline 4 Dec 2026: 3h US$150 pp, half-day US$200 pp, full-day US$300 pp (min 2 guests per boat). Confirm exact durations, tackle inclusions, and Zambezi NP fishing/river fees.",
  },
  {
    id: "sup-elephant-cheetah",
    name: "Elephant & Cheetah Experience",
    websiteUrl: "https://www.zimparks.org.zw/",
    verificationStatus: "WELFARE_AND_RATE_REVIEW_REQUIRED",
    cancellationPolicy: "Strict safety, age, and wildlife handler terms apply.",
    internalNotes:
      "CRITICAL COMPLIANCE REVIEW: Verify current operator credentials, ethical animal welfare arrangements, and participation conditions before approving Lion Walk / Cheetah Walk for publication or payment.",
  },
  {
    id: "sup-journey-beyond",
    name: "Journey Beyond Nature Safaris",
    websiteUrl: "https://www.zimparks.org.zw/",
    verificationStatus: "ALTERNATIVE_APPROVAL_REQUIRED",
    cancellationPolicy: "Cross-border Zambia entry/visa rules apply; visa fees excluded.",
    internalNotes:
      "Alternative supplier option operating in Mosi-oa-Tunya National Park, Zambia (US$140 + US$10 park fee). Do NOT auto-substitute for Zambezi NP product without management approval.",
  },
  {
    id: "sup-chongwen",
    name: "Chongwen Safaris",
    websiteUrl: "https://www.zimparks.org.zw/",
    verificationStatus: "ALTERNATIVE_APPROVAL_REQUIRED",
    cancellationPolicy: "Minimum 2 travellers for quoted private birding tiers.",
    internalNotes:
      "Alternative birding supplier benchmark (US$230 for 2 pax / 3h; US$300 for 2 pax / 5h). Afro Dawn Safaris also benchmarks US$75 half-day / US$140 full-day. Requires management approval before replacing original Zambezi NP product.",
  },
  {
    id: "sup-zimparks",
    name: "Zimbabwe Parks & Wildlife Management Authority (ZimParks)",
    websiteUrl: "https://www.zimparks.org.zw/",
    verificationStatus: "STATUTORY_TARIFF_BENCHMARK",
    cancellationPolicy: "Statutory conservation & park entry tariffs set by ZimParks.",
    internalNotes:
      "Official reference: https://www.zimparks.org.zw/. Verify latest 2026/2027 Rainforest and Zambezi National Park tariffs (Zimbabwean, SADC, International) before enabling automated checkout.",
  },
];

export const EXPERIENCE_PRICING_CATALOG: Record<string, ExperiencePricingCatalogEntry> = {
  "bird-watching": {
    slug: "bird-watching",
    previousPriceCents: 12500,
    supplierId: "sup-chongwen",
    operatorName: "Chongwen Safaris (Alternative Itinerary — Pending Approval)",
    supplierProductCode: "CHONGWEN-BIRD-ALT",
    sourceUrl: "https://www.zimparks.org.zw/",
    priceCents: 11500,
    rackRateCents: 11500,
    approvedSellingPriceCents: null,
    priceDisplayMode: "RANGE",
    priceRangeMaxCents: 15000,
    pricingModel: "PER_PERSON",
    statutoryFeeCents: 0,
    compulsoryFeesConfirmed: false,
    feeBreakdownNote:
      "Researched benchmark US$115–$150 per person based on 2 guests (alternative Chongwen Safaris itinerary); statutory park fees & final itinerary TBC",
    optionalChargesNote:
      "5-hour extended private birding itinerary benchmark: US$300 for 2 guests (US$150 pp)",
    pricingNote:
      "US$115–$150 per person (benchmark based on 2 guests with alternative supplier Chongwen Safaris). Final itinerary and statutory park fees require confirmation.",
    rateValidFrom: PRICING_RESEARCH_BASELINE_ISO,
    rateValidTo: PRICING_VALIDITY_END_ISO,
    pricingVerifiedAt: PRICING_RESEARCH_BASELINE_ISO,
    pricingApprovalStatus: "PENDING_APPROVAL",
    verificationStatus: "NEEDS_OPERATOR_CONFIRMATION",
    minGroupSize: 2,
    durationLabel: "3 hours (min. 2 guests) · 5-hour extended option available",
    durationHours: 3,
    subtitleOverride:
      "Peaceful guided bird watching along the Zambezi riverbed and scenic riverbanks",
    shortDescriptionOverride:
      "Discover diverse bird species in their natural habitat along the peaceful Zambezi riverbed, surrounded by tranquil wilderness and scenic river views.",
    overviewOverride:
      "Unwind along the tranquil Zambezi riverbed on a guided bird watching excursion designed for nature lovers and avid birders alike. Accompanied by a specialist local guide, you will discover a rich variety of resident and migratory bird species thriving in their natural riverine habitat—from African Fish Eagles and vivid bee-eaters to waterbirds gliding across calm shallows—while enjoying peaceful surroundings and sweeping, scenic river views.",
    preserveFeaturedSort: true,
    internalNotes:
      "Alternative supplier benchmarks as of 4 Dec 2026: Chongwen Safaris quotes US$230 for 2 people (3h = US$115 pp) and US$300 for 2 people (5h = US$150 pp) along the Zambezi River and surrounding habitats. Afro Dawn Safaris also advertises US$75 half-day / US$140 full-day (unconfirmed for travel date). Do NOT automatically substitute this for the Zambezi NP itinerary without management approval.",
  },
  "12-13-min-helicopter-flight": {
    slug: "12-13-min-helicopter-flight",
    previousPriceCents: 21000,
    supplierId: "sup-shearwater",
    operatorName: "Shearwater",
    supplierProductCode: "SW-HELI-12",
    sourceUrl: "https://www.shearwatervictoriafalls.com/",
    priceCents: 17300,
    rackRateCents: 17300,
    approvedSellingPriceCents: null,
    priceDisplayMode: "FIXED",
    pricingModel: "PER_PERSON",
    statutoryFeeCents: 3700,
    compulsoryFeesConfirmed: true,
    feeBreakdownNote:
      "Includes US$37.00 government aviation & fuel fees (base flight US$173.00 + compulsory charges US$37.00 = US$210.00 per adult)",
    optionalChargesNote: "Optional in-flight video/photo media package available at helipad",
    pricingNote:
      "Published Shearwater benchmark: US$173 base flight + US$37 government & fuel fees = US$210 per adult. Children under 3 fly free on an adult's lap (subject to operator terms).",
    rateValidFrom: PRICING_RESEARCH_BASELINE_ISO,
    rateValidTo: PRICING_VALIDITY_END_ISO,
    pricingVerifiedAt: PRICING_RESEARCH_BASELINE_ISO,
    pricingApprovalStatus: "PENDING_APPROVAL",
    verificationStatus: "VERIFIED",
    durationLabel: "12–13 minutes airborne (~1 hr total door-to-door excursion)",
    durationHours: 1,
    exclusionsOverride: [
      "Optional in-flight video/photo package",
      "Personal travel insurance & gratuities",
    ],
    practicalInfoOverride:
      "Flight time is 12–13 minutes airborne; allow ~1 hour total excursion door-to-door including Victoria Falls hotel transfers and helipad safety briefing. Children under 3 fly free on an adult's lap subject to operator terms (seat weight limits apply).",
    ageBands: [
      {
        label: "Infant under 3 (lap seat)",
        minAge: 0,
        maxAge: 2,
        percentOfAdult: 0,
        fixedPriceCents: 0,
        requiresConfirmation: true,
        note: "Children under 3 fly free on an adult's lap, subject to Shearwater operator terms.",
      },
    ],
    internalNotes:
      "Verified 4 Dec 2026: Base rate US$173 + US$37 government/fuel charges = US$210 total adult benchmark. Reconfirm 2027 levies and contracted agency net rate before enabling instant payment.",
  },
  "25-min-helicopter-flight": {
    slug: "25-min-helicopter-flight",
    previousPriceCents: 37000,
    supplierId: "sup-wild-horizons",
    operatorName: "Wild Horizons",
    supplierProductCode: "WH-HELI-25",
    sourceUrl: "https://wildhorizons.activitar.com/products",
    priceCents: 32802,
    rackRateCents: 32802,
    approvedSellingPriceCents: null,
    priceDisplayMode: "FIXED",
    pricingModel: "PER_PERSON",
    statutoryFeeCents: 0,
    compulsoryFeesConfirmed: false,
    feeBreakdownNote:
      "Base flight US$328.02 per adult; compulsory fuel levy, government aviation fees & National Parks charges TBC",
    optionalChargesNote: "Optional media USB / private helicopter charter upgrade on request",
    pricingNote:
      "Published Wild Horizons base rate US$328.02 per adult. Compulsory fuel levies and government aviation/parks fees must be confirmed before booking.",
    rateValidFrom: PRICING_RESEARCH_BASELINE_ISO,
    rateValidTo: PRICING_VALIDITY_END_ISO,
    pricingVerifiedAt: PRICING_RESEARCH_BASELINE_ISO,
    pricingApprovalStatus: "PENDING_APPROVAL",
    verificationStatus: "NEEDS_OPERATOR_CONFIRMATION",
    durationLabel: "25 minutes airborne (~1.5 hrs total door-to-door excursion)",
    durationHours: 1.5,
    practicalInfoOverride:
      "Airborne duration is 25 minutes; allow ~1.5 hours total excursion door-to-door with return transfers and pre-flight briefing. Additional aviation/fuel levies and National Parks fees are confirmed on quotation.",
    internalNotes:
      "Baseline 4 Dec 2026: Wild Horizons base rate US$328.02 excluding compulsory fuel/government/park fees (previous website display was US$370). Confirm statutory fees before activating auto-checkout.",
  },
  "batoka-flying-fox": {
    slug: "batoka-flying-fox",
    previousPriceCents: null,
    supplierId: "sup-wild-horizons",
    operatorName: "Wild Horizons",
    supplierProductCode: "WH-FLYING-FOX",
    sourceUrl: "https://wildhorizons.activitar.com/products",
    priceCents: 6815,
    rackRateCents: 6815,
    approvedSellingPriceCents: null,
    priceDisplayMode: "FIXED",
    pricingModel: "PER_PERSON",
    statutoryFeeCents: 0,
    compulsoryFeesConfirmed: false,
    feeBreakdownNote:
      "Base activity US$68.15 per adult; compulsory conservation/park fees TBC with operator",
    optionalChargesNote: "Action photography & Lookout Cafe refreshments available on site",
    pricingNote:
      "Published Wild Horizons benchmark US$68.15 per adult (additional compulsory fees to be confirmed).",
    rateValidFrom: PRICING_RESEARCH_BASELINE_ISO,
    rateValidTo: PRICING_VALIDITY_END_ISO,
    pricingVerifiedAt: PRICING_RESEARCH_BASELINE_ISO,
    pricingApprovalStatus: "PENDING_APPROVAL",
    verificationStatus: "NEEDS_OPERATOR_CONFIRMATION",
    internalNotes:
      "Baseline 4 Dec 2026: Wild Horizons published rate US$68.15. Confirm whether any additional highwire/park levies apply and record net agent rate.",
  },
  "white-water-rafting": {
    slug: "white-water-rafting",
    previousPriceCents: 21000,
    supplierId: "sup-wild-horizons",
    operatorName: "Wild Horizons",
    supplierProductCode: "WH-RAFTING-FULL",
    sourceUrl: "https://wildhorizons.activitar.com/products",
    priceCents: 17325,
    rackRateCents: 17325,
    approvedSellingPriceCents: null,
    priceDisplayMode: "FIXED",
    pricingModel: "PER_PERSON",
    statutoryFeeCents: 0,
    compulsoryFeesConfirmed: false,
    feeBreakdownNote:
      "Base activity US$173.25 per adult; compulsory Zambezi River / National Parks usage fee TBC",
    optionalChargesNote: "Action photography / video package optional",
    pricingNote:
      "Published Wild Horizons base rate US$173.25 per adult; National Parks river usage fees confirmed prior to booking.",
    rateValidFrom: PRICING_RESEARCH_BASELINE_ISO,
    rateValidTo: PRICING_VALIDITY_END_ISO,
    pricingVerifiedAt: PRICING_RESEARCH_BASELINE_ISO,
    pricingApprovalStatus: "PENDING_APPROVAL",
    verificationStatus: "NEEDS_OPERATOR_CONFIRMATION",
    minAge: 15,
    internalNotes:
      "Baseline 4 Dec 2026: Wild Horizons published base rate US$173.25 (previous US$210). Confirm compulsory river usage fee and seasonal water-level operating dates.",
  },
  jetboat: {
    slug: "jetboat",
    previousPriceCents: 17000,
    supplierId: "sup-shearwater",
    operatorName: "Shearwater",
    supplierProductCode: "SW-JETBOAT",
    sourceUrl: "https://www.shearwatervictoriafalls.com/",
    priceCents: 14100,
    rackRateCents: 14100,
    approvedSellingPriceCents: null,
    priceDisplayMode: "FIXED",
    pricingModel: "PER_PERSON",
    statutoryFeeCents: 0,
    compulsoryFeesConfirmed: false,
    feeBreakdownNote:
      "Standard base rate US$141.00 per adult (advertised Dec 2026 promo US$123.00 shown separately); compulsory river/park fees TBC",
    optionalChargesNote: "Personal photography package optional",
    pricingNote:
      "Shearwater standard rate US$141 per adult (current advertised promotional rate US$123 valid Dec 2026 only). Additional National Parks fees to be confirmed.",
    promoPriceCents: 12300,
    promoValidFrom: PRICING_RESEARCH_BASELINE_ISO,
    promoValidTo: PRICING_VALIDITY_END_ISO,
    promoLabel: "Shearwater seasonal promo (expires 31 Dec 2026; normal rate US$141)",
    rateValidFrom: PRICING_RESEARCH_BASELINE_ISO,
    rateValidTo: PRICING_VALIDITY_END_ISO,
    pricingVerifiedAt: PRICING_RESEARCH_BASELINE_ISO,
    pricingApprovalStatus: "PENDING_APPROVAL",
    verificationStatus: "NEEDS_OPERATOR_CONFIRMATION",
    minAge: 10,
    practicalInfoOverride:
      "Shearwater specifies a minimum age of 10 years, strictly subject to the guest fitting the required life jacket safely. Guests must be comfortable navigating steep Batoka Gorge access.",
    internalNotes:
      "Baseline 4 Dec 2026: Normal rack rate US$141.00; Shearwater currently advertises US$123.00 promo (do NOT treat US$123 as permanent rack rate). Minimum age corrected from 12 to 10 (subject to life jacket fit). Confirm additional river/park fees.",
  },
  "sunset-cruise": {
    slug: "sunset-cruise",
    previousPriceCents: 7000,
    supplierId: "sup-pure-africa",
    operatorName: "Pure Africa – Luxury Deck",
    supplierProductCode: "PA-CRUISE-LUX-DECK",
    sourceUrl: "https://pure.africa/",
    priceCents: 6900,
    rackRateCents: 6900,
    approvedSellingPriceCents: null,
    priceDisplayMode: "FROM",
    pricingModel: "PER_PERSON",
    statutoryFeeCents: 1200,
    compulsoryFeesConfirmed: true,
    feeBreakdownNote:
      "Base cruise from US$69.00 + confirmed US$12.00 National Parks river fee = from US$81.00 per adult",
    optionalChargesNote:
      "National Parks river fee (US$12) may be payable in cash before boarding if not settled in advance; child rates subject to park & infant policy confirmation",
    pricingNote:
      "Pure Africa Luxury Deck starting rate: US$69 base cruise + US$12 National Parks fee = from US$81 per adult. Eligible children under 12: from US$35 (excluding applicable park fees).",
    rateValidFrom: PRICING_RESEARCH_BASELINE_ISO,
    rateValidTo: PRICING_VALIDITY_END_ISO,
    pricingVerifiedAt: PRICING_RESEARCH_BASELINE_ISO,
    pricingApprovalStatus: "PENDING_APPROVAL",
    verificationStatus: "VERIFIED",
    ageBands: [
      {
        label: "Child under 12 (Pure Africa benchmark)",
        minAge: 0,
        maxAge: 11,
        percentOfAdult: 51,
        fixedPriceCents: 3500,
        requiresConfirmation: true,
        note: "From US$35 for eligible children under 12 (excludes applicable park fees & infant policy; confirm with Pure Africa).",
      },
    ],
    internalNotes:
      "Baseline 4 Dec 2026: Pure Africa Luxury Deck US$69 + US$12 confirmed park fee = US$81 total. Child rate from US$35 under 12 requires supplier confirmation on child/infant park fee thresholds.",
  },
  "luxury-cruise": {
    slug: "luxury-cruise",
    previousPriceCents: 12000,
    supplierId: "sup-pure-africa",
    operatorName: "Pure Africa – Signature Deck",
    supplierProductCode: "PA-CRUISE-SIG-DECK",
    sourceUrl: "https://pure.africa/",
    priceCents: 11000,
    rackRateCents: 11000,
    approvedSellingPriceCents: null,
    priceDisplayMode: "FROM",
    pricingModel: "PER_PERSON",
    statutoryFeeCents: 1200,
    compulsoryFeesConfirmed: true,
    feeBreakdownNote:
      "Base Signature Deck cruise from US$110.00 + confirmed US$12.00 National Parks river fee = from US$122.00 per adult",
    optionalChargesNote:
      "Child rate from US$55 for eligible children under 12 excludes applicable park fees (confirm infant/child terms)",
    pricingNote:
      "Pure Africa Signature Deck starting rate: US$110 base cruise + US$12 National Parks fee = from US$122 per adult. Eligible children under 12: from US$55 (excluding applicable park fees).",
    rateValidFrom: PRICING_RESEARCH_BASELINE_ISO,
    rateValidTo: PRICING_VALIDITY_END_ISO,
    pricingVerifiedAt: PRICING_RESEARCH_BASELINE_ISO,
    pricingApprovalStatus: "PENDING_APPROVAL",
    verificationStatus: "VERIFIED",
    ageBands: [
      {
        label: "Child under 12 (Pure Africa Signature Deck)",
        minAge: 0,
        maxAge: 11,
        percentOfAdult: 50,
        fixedPriceCents: 5500,
        requiresConfirmation: true,
        note: "From US$55 for eligible children under 12 (excludes applicable park fees; confirm with Pure Africa).",
      },
    ],
    internalNotes:
      "Baseline 4 Dec 2026: Pure Africa Signature Deck US$110 + US$12 confirmed park fee = US$122 total. Child rate from US$55 requires supplier confirmation.",
  },
  "dinner-cruise": {
    slug: "dinner-cruise",
    previousPriceCents: 13500,
    supplierId: "sup-pure-africa",
    operatorName: "Pure Africa",
    supplierProductCode: "PA-DINNER-CRUISE",
    sourceUrl: "https://pure.africa/",
    priceCents: 11000,
    rackRateCents: 11000,
    approvedSellingPriceCents: null,
    priceDisplayMode: "FROM",
    pricingModel: "PER_PERSON",
    statutoryFeeCents: 1200,
    compulsoryFeesConfirmed: true,
    feeBreakdownNote:
      "Onboard Dinner Cruise from US$110.00 + confirmed US$12.00 National Parks river fee = from US$122.00 per adult (distinct from sunset cruise + waterfront dinner combination)",
    optionalChargesNote: "Specialty cellar wines or private deck upgrades priced separately",
    pricingNote:
      "Pure Africa onboard Dinner Cruise starting rate: US$110 base + US$12 National Parks fee = from US$122 per adult.",
    rateValidFrom: PRICING_RESEARCH_BASELINE_ISO,
    rateValidTo: PRICING_VALIDITY_END_ISO,
    pricingVerifiedAt: PRICING_RESEARCH_BASELINE_ISO,
    pricingApprovalStatus: "PENDING_APPROVAL",
    verificationStatus: "VERIFIED",
    overviewOverride:
      "Combine golden-hour Zambezi wildlife cruising with freshly prepared onboard evening dining. Distinct from waterfront dinner combinations, Pure Africa's Dinner Cruise serves your multi-course meal aboard the vessel beneath starlit Zambezi skies.",
    internalNotes:
      "Baseline 4 Dec 2026: Pure Africa onboard Dinner Cruise US$110 + US$12 confirmed park fee = US$122 total. Do not confuse with sunset cruise + waterfront dinner packages.",
  },
  "zambezi-tiger-fishing": {
    slug: "zambezi-tiger-fishing",
    previousPriceCents: null,
    supplierId: "sup-joes-fishing",
    operatorName: "Joe's Original Fishing Safaris",
    supplierProductCode: "JOES-TIGER-CHARTERS",
    sourceUrl: "https://wearevictoriafalls.com/",
    priceCents: 15000,
    rackRateCents: 15000,
    approvedSellingPriceCents: null,
    priceDisplayMode: "FROM",
    pricingModel: "PER_PERSON",
    statutoryFeeCents: 0,
    compulsoryFeesConfirmed: false,
    feeBreakdownNote:
      "Charter options: 3-hour US$150 pp · Half-day US$200 pp · Full-day US$300 pp (minimum 2 guests per boat); National Parks river & fishing licence fees TBC",
    optionalChargesNote:
      "Private single-angler sole-use surcharge and lost tackle replacements confirmed on enquiry",
    pricingNote:
      "From US$150 per person (3-hour excursion), US$200 half-day, or US$300 full-day with Joe's Original Fishing Safaris. Minimum 2 guests per boat; park/licence fees & inclusions TBC.",
    rateValidFrom: PRICING_RESEARCH_BASELINE_ISO,
    rateValidTo: PRICING_VALIDITY_END_ISO,
    pricingVerifiedAt: PRICING_RESEARCH_BASELINE_ISO,
    pricingApprovalStatus: "PENDING_APPROVAL",
    verificationStatus: "NEEDS_OPERATOR_CONFIRMATION",
    minGroupSize: 2,
    durationLabel: "3-hour, Half-day (~4–5 hrs), or Full-day (~8 hrs) · min. 2 guests",
    durationHours: 3,
    practicalInfoOverride:
      "Minimum two guests per boat applies across all charter durations (3-hour US$150 pp, half-day US$200 pp, full-day US$300 pp). Final departure schedules, tackle inclusions, and Zambezi National Park river/angling licence fees are confirmed with the operator prior to booking.",
    variants: [
      {
        name: "3-Hour Excursion",
        description: "Focused 3-hour upper Zambezi tiger fishing charter (minimum 2 guests per boat).",
        durationLabel: "3 hours",
        priceCents: 15000,
        statutoryFeeCents: 0,
        minParticipants: 2,
        isDefault: true,
        sortOrder: 1,
      },
      {
        name: "Half-Day Excursion",
        description: "Half-day upper Zambezi tiger fishing charter (minimum 2 guests per boat; schedule confirmed by operator).",
        durationLabel: "Half day (~4–5 hours)",
        priceCents: 20000,
        statutoryFeeCents: 0,
        minParticipants: 2,
        isDefault: false,
        sortOrder: 2,
      },
      {
        name: "Full-Day Excursion",
        description: "Full-day upper Zambezi tiger fishing charter (minimum 2 guests per boat; schedule confirmed by operator).",
        durationLabel: "Full day (~8 hours)",
        priceCents: 30000,
        statutoryFeeCents: 0,
        minParticipants: 2,
        isDefault: false,
        sortOrder: 3,
      },
    ],
    internalNotes:
      "Baseline 4 Dec 2026: Joe's Original Fishing Safaris offers 3h (US$150 pp), half-day (US$200 pp), full-day (US$300 pp) with minimum 2 guests/boat. Confirm exact published half/full-day hours, bait/tackle inclusions, and park/licence fees.",
  },
  "full-day-chobe-trip": {
    slug: "full-day-chobe-trip",
    previousPriceCents: 21000,
    supplierId: "sup-wild-horizons",
    operatorName: "Wild Horizons",
    supplierProductCode: "WH-CHOBE-DAY",
    sourceUrl: "https://wildhorizons.co.za/",
    priceCents: 20930,
    rackRateCents: 20930,
    approvedSellingPriceCents: null,
    priceDisplayMode: "FIXED",
    pricingModel: "PER_PERSON",
    statutoryFeeCents: 0,
    compulsoryFeesConfirmed: false,
    feeBreakdownNote:
      "Published rate US$209.30 per adult; confirm return transfers, lunch, Chobe River boat cruise, 4x4 game drive & Chobe park fees (passport/visa fees excluded)",
    optionalChargesNote:
      "Zimbabwe re-entry / Botswana immigration visa fees and optional gratuities are excluded",
    pricingNote:
      "Published Wild Horizons rate US$209.30 per adult. Confirm exact inclusions (transfers, lunch, boat cruise, 4x4 drive, Chobe park fees) for selected travel dates; visa costs excluded.",
    rateValidFrom: PRICING_RESEARCH_BASELINE_ISO,
    rateValidTo: PRICING_VALIDITY_END_ISO,
    pricingVerifiedAt: PRICING_RESEARCH_BASELINE_ISO,
    pricingApprovalStatus: "PENDING_APPROVAL",
    verificationStatus: "NEEDS_OPERATOR_CONFIRMATION",
    internalNotes:
      "Baseline 4 Dec 2026: Wild Horizons published US$209.30 (previous US$210). Confirm that Chobe NP fees, Kasane transfers, lunch, morning cruise, and afternoon 4x4 drive are all included on selected date.",
  },
  "cheetah-walk": {
    slug: "cheetah-walk",
    previousPriceCents: 20000,
    supplierId: "sup-elephant-cheetah",
    operatorName: "Elephant & Cheetah Experience (Welfare Review Required)",
    supplierProductCode: "ECE-CHEETAH-WALK",
    sourceUrl: "https://www.zimparks.org.zw/",
    priceCents: 17000,
    rackRateCents: 17000,
    approvedSellingPriceCents: null,
    priceDisplayMode: "FIXED",
    pricingModel: "PER_PERSON",
    statutoryFeeCents: 0,
    compulsoryFeesConfirmed: false,
    feeBreakdownNote:
      "Researched base rate US$170.00 per adult (children aged 5–11 benchmark US$85.00); additional conservation fees & operator welfare credentials to be verified before approval",
    optionalChargesNote: "Conservation surcharges and optional sanctuary photo packages TBC",
    pricingNote:
      "Benchmark rate US$170 per adult (children 5–11 benchmark US$85 pending supplier confirmation). Subject to operator credential, welfare, and participation verification.",
    rateValidFrom: PRICING_RESEARCH_BASELINE_ISO,
    rateValidTo: PRICING_VALIDITY_END_ISO,
    pricingVerifiedAt: PRICING_RESEARCH_BASELINE_ISO,
    pricingApprovalStatus: "PENDING_APPROVAL",
    verificationStatus: "NEEDS_OPERATOR_CONFIRMATION",
    minAge: 5,
    practicalInfoOverride:
      "Operator publishes eligibility for children aged 5–11 at US$85 pending confirmation. Minimum age, height, and wildlife interaction participation protocols are strictly reconfirmed prior to booking.",
    ageBands: [
      {
        label: "Eligible child aged 5–11",
        minAge: 5,
        maxAge: 11,
        percentOfAdult: 50,
        fixedPriceCents: 8500,
        requiresConfirmation: true,
        note: "US$85 for eligible children aged 5–11 per Zimbabwe operator publication (requires final supplier confirmation).",
      },
    ],
    internalNotes:
      "Baseline 4 Dec 2026: Adult US$170 (previous US$200), child 5–11 US$85. MANDATORY BEFORE APPROVAL: Verify current operator credentials, animal welfare arrangements, and participation conditions.",
  },
  "lion-walk": {
    slug: "lion-walk",
    previousPriceCents: 20000,
    supplierId: "sup-elephant-cheetah",
    operatorName: "Elephant & Cheetah Experience (Welfare Review Required)",
    supplierProductCode: "ECE-LION-WALK",
    sourceUrl: "https://www.zimparks.org.zw/",
    priceCents: 17000,
    rackRateCents: 17000,
    approvedSellingPriceCents: null,
    priceDisplayMode: "FIXED",
    pricingModel: "PER_PERSON",
    statutoryFeeCents: 0,
    compulsoryFeesConfirmed: false,
    feeBreakdownNote:
      "Published rate US$170.00 per adult (minimum age 15; park fees & local return transfers included per published product — reconfirm with operator & complete welfare verification)",
    optionalChargesNote: "Optional sanctuary photo/video media package TBC",
    pricingNote:
      "Benchmark rate US$170 per adult (park fees and return transfers included per published product; reconfirm). Minimum age 15. Subject to operator credential and welfare verification.",
    rateValidFrom: PRICING_RESEARCH_BASELINE_ISO,
    rateValidTo: PRICING_VALIDITY_END_ISO,
    pricingVerifiedAt: PRICING_RESEARCH_BASELINE_ISO,
    pricingApprovalStatus: "PENDING_APPROVAL",
    verificationStatus: "NEEDS_OPERATOR_CONFIRMATION",
    minAge: 15,
    internalNotes:
      "Baseline 4 Dec 2026: Adult US$170 (previous US$200), min age 15, park fees & return transfers published as included — reconfirm directly. MANDATORY BEFORE APPROVAL: Verify current operator credentials, animal welfare arrangements, and participation conditions.",
  },
  "elephant-encounter": {
    slug: "elephant-encounter",
    previousPriceCents: 21000,
    supplierId: "sup-shearwater",
    operatorName: "Shearwater / EleCREW",
    supplierProductCode: "SW-ELECREW",
    sourceUrl: "https://www.shearwatervictoriafalls.com/",
    priceCents: 14800,
    rackRateCents: 14800,
    approvedSellingPriceCents: null,
    priceDisplayMode: "FIXED",
    pricingModel: "PER_PERSON",
    statutoryFeeCents: 0,
    compulsoryFeesConfirmed: false,
    feeBreakdownNote:
      "Researched base rate US$148.00 per adult; additional conservation/park fees TBC with Shearwater / EleCREW",
    optionalChargesNote: "Optional sanctuary contribution & photo prints excluded",
    pricingNote:
      "Published benchmark US$148 per adult (Shearwater / EleCREW). Additional conservation or park fees to be confirmed prior to booking.",
    rateValidFrom: PRICING_RESEARCH_BASELINE_ISO,
    rateValidTo: PRICING_VALIDITY_END_ISO,
    pricingVerifiedAt: PRICING_RESEARCH_BASELINE_ISO,
    pricingApprovalStatus: "PENDING_APPROVAL",
    verificationStatus: "NEEDS_OPERATOR_CONFIRMATION",
    internalNotes:
      "Baseline 4 Dec 2026: Shearwater / EleCREW US$148 (previous US$210). Confirm additional fees, child policy, and contracted net rate.",
  },
  "game-drive-zambezi-np": {
    slug: "game-drive-zambezi-np",
    previousPriceCents: 10500,
    supplierId: "sup-shearwater",
    operatorName: "Shearwater",
    supplierProductCode: "SW-ZNP-DRIVE",
    sourceUrl: "https://www.shearwatervictoriafalls.com/",
    priceCents: 9500,
    rackRateCents: 9500,
    approvedSellingPriceCents: null,
    priceDisplayMode: "FIXED",
    pricingModel: "PER_PERSON",
    statutoryFeeCents: 1800,
    compulsoryFeesConfirmed: true,
    feeBreakdownNote:
      "Base drive US$95.00 + confirmed US$18.00 Zambezi National Park fee = US$113.00 per adult (confirm residency-based park fee variations)",
    optionalChargesNote: "SADC/Zimbabwean residency park fee differences confirmed on enquiry",
    pricingNote:
      "Shearwater published total: US$95 game drive + US$18 Zambezi National Park conservation fee = US$113 per adult (confirm residency-based variations prior to checkout).",
    rateValidFrom: PRICING_RESEARCH_BASELINE_ISO,
    rateValidTo: PRICING_VALIDITY_END_ISO,
    pricingVerifiedAt: PRICING_RESEARCH_BASELINE_ISO,
    pricingApprovalStatus: "PENDING_APPROVAL",
    verificationStatus: "VERIFIED",
    internalNotes:
      "Baseline 4 Dec 2026: Shearwater US$95 base + US$18 Zambezi NP fee = US$113 total (previous US$105 excl. fee). Confirm residency-based ZimParks fee variations before activating instant payment.",
  },
  "guided-victoria-falls-tour": {
    slug: "guided-victoria-falls-tour",
    previousPriceCents: 7000,
    supplierId: "sup-shearwater",
    operatorName: "Shearwater",
    supplierProductCode: "SW-FALLS-TOUR",
    sourceUrl: "https://www.shearwatervictoriafalls.com/",
    priceCents: 3200,
    rackRateCents: 3200,
    approvedSellingPriceCents: null,
    priceDisplayMode: "FIXED",
    pricingModel: "PER_PERSON",
    statutoryFeeCents: 0,
    compulsoryFeesConfirmed: false,
    feeBreakdownNote:
      "Guided tour US$32.00 per adult + separate residency-based Victoria Falls Rainforest entrance fee (2026 ZimParks benchmarks: Zimbabwean US$7 → US$39 · SADC US$35 → US$67 · International US$58 → US$90)",
    optionalChargesNote:
      "Confirm latest ZimParks tariffs and child entrance fee / residency documentation rules before payment",
    pricingNote:
      "Guided tour US$32 per adult (stored separately from Victoria Falls Rainforest entry fees: Zim US$7 → US$39, SADC US$35 → US$67, International US$58 → US$90; confirm ZimParks tariffs).",
    residencyPricing: [
      {
        tier: "ZIMBABWEAN",
        label: "Zimbabwean Resident",
        feeCents: 700,
        confirmed: false,
        note: "2026 benchmark: US$7 entrance + US$32 guided tour = US$39 (confirm latest ZimParks tariff & ID requirement)",
      },
      {
        tier: "SADC",
        label: "SADC Resident",
        feeCents: 3500,
        confirmed: false,
        note: "2026 benchmark: US$35 entrance + US$32 guided tour = US$67 (confirm latest ZimParks tariff & residency proof)",
      },
      {
        tier: "INTERNATIONAL",
        label: "International Visitor",
        feeCents: 5800,
        confirmed: false,
        note: "2026 benchmark: US$58 entrance + US$32 guided tour = US$90 (confirm latest ZimParks tariff before checkout)",
      },
    ],
    rateValidFrom: PRICING_RESEARCH_BASELINE_ISO,
    rateValidTo: PRICING_VALIDITY_END_ISO,
    pricingVerifiedAt: PRICING_RESEARCH_BASELINE_ISO,
    pricingApprovalStatus: "PENDING_APPROVAL",
    verificationStatus: "NEEDS_OPERATOR_CONFIRMATION",
    exclusionsOverride: [
      "Victoria Falls Rainforest National Park entrance fee (charged separately by residency: 2026 benchmarks Zim US$7 / SADC US$35 / International US$58 — confirm latest ZimParks rates)",
    ],
    internalNotes:
      "Baseline 4 Dec 2026: Guided tour base separated at US$32.00 (previous bundled website price US$70). Rainforest entry tariffs must be reconfirmed against https://www.zimparks.org.zw/ before enabling automated checkout; never invent child entrance fees or residency discounts.",
  },
  "gorge-swing": {
    slug: "gorge-swing",
    previousPriceCents: 16000,
    supplierId: "sup-wild-horizons",
    operatorName: "Wild Horizons",
    supplierProductCode: "WH-GORGE-SWING",
    sourceUrl: "https://wildhorizons.activitar.com/products",
    priceCents: 13398,
    rackRateCents: 13398,
    approvedSellingPriceCents: null,
    priceDisplayMode: "FIXED",
    pricingModel: "PER_PERSON",
    statutoryFeeCents: 0,
    compulsoryFeesConfirmed: false,
    feeBreakdownNote:
      "Published Wild Horizons base rate US$133.98 per adult; additional park/access fees TBC",
    optionalChargesNote: "Action video/photo package & tandem jump options quoted separately",
    pricingNote:
      "Published Wild Horizons rate US$133.98 per adult (minimum age 6 subject to operator participation requirements; additional fees TBC).",
    rateValidFrom: PRICING_RESEARCH_BASELINE_ISO,
    rateValidTo: PRICING_VALIDITY_END_ISO,
    pricingVerifiedAt: PRICING_RESEARCH_BASELINE_ISO,
    pricingApprovalStatus: "PENDING_APPROVAL",
    verificationStatus: "NEEDS_OPERATOR_CONFIRMATION",
    minAge: 6,
    practicalInfoOverride:
      "Wild Horizons specifies a minimum age of 6 years, strictly subject to operator participation, harness fit, and weight requirements (closed shoes required).",
    internalNotes:
      "Baseline 4 Dec 2026: Wild Horizons published US$133.98 (previous US$160). Minimum age updated from 10 to 6 per Wild Horizons participation rules. Confirm additional fees.",
  },
  zipline: {
    slug: "zipline",
    previousPriceCents: 12000,
    supplierId: "sup-wild-horizons",
    operatorName: "Wild Horizons",
    supplierProductCode: "WH-ZIPLINE",
    sourceUrl: "https://wildhorizons.activitar.com/products",
    priceCents: 10742,
    rackRateCents: 10742,
    approvedSellingPriceCents: null,
    priceDisplayMode: "FIXED",
    pricingModel: "PER_PERSON",
    statutoryFeeCents: 0,
    compulsoryFeesConfirmed: false,
    feeBreakdownNote:
      "Published Wild Horizons base rate US$107.42 per adult; additional compulsory fees TBC",
    optionalChargesNote: "Action photo/video keepsake & multi-activity highwire passes optional",
    pricingNote:
      "Published Wild Horizons rate US$107.42 per adult (additional fees to be confirmed).",
    rateValidFrom: PRICING_RESEARCH_BASELINE_ISO,
    rateValidTo: PRICING_VALIDITY_END_ISO,
    pricingVerifiedAt: PRICING_RESEARCH_BASELINE_ISO,
    pricingApprovalStatus: "PENDING_APPROVAL",
    verificationStatus: "NEEDS_OPERATOR_CONFIRMATION",
    internalNotes:
      "Baseline 4 Dec 2026: Wild Horizons published US$107.42 (previous US$120). Confirm whether highwire park/conservation fees apply separately.",
  },
  "boma-dinner": {
    slug: "boma-dinner",
    previousPriceCents: 8000,
    supplierId: "sup-vf-safari-collection",
    operatorName: "Victoria Falls Safari Collection",
    supplierProductCode: "VFSC-BOMA-DINNER",
    sourceUrl: "https://victoria-falls-safari-collection.com/",
    priceCents: 6000,
    rackRateCents: 6000,
    approvedSellingPriceCents: null,
    priceDisplayMode: "FIXED",
    pricingModel: "PER_PERSON",
    statutoryFeeCents: 0,
    compulsoryFeesConfirmed: false,
    feeBreakdownNote:
      "Dinner-only published rate US$60.00 per adult (Victoria Falls hotel transfers excluded)",
    optionalChargesNote:
      "Return Victoria Falls transfers quoted separately (transfer-inclusive benchmark approx. US$80.00 per adult via Palm Hospitality Group)",
    pricingNote:
      "US$60 per adult dinner-only rate (Victoria Falls Safari Collection; transfers excluded). Return hotel transfers can be added at quotation (transfer-inclusive benchmark approx. US$80).",
    rateValidFrom: PRICING_RESEARCH_BASELINE_ISO,
    rateValidTo: PRICING_VALIDITY_END_ISO,
    pricingVerifiedAt: PRICING_RESEARCH_BASELINE_ISO,
    pricingApprovalStatus: "PENDING_APPROVAL",
    verificationStatus: "NEEDS_OPERATOR_CONFIRMATION",
    inclusionsOverride: [
      "Four-course traditional Zimbabwean dinner & welcome drink at The Boma",
      "Interactive communal drumming & live cultural entertainment",
    ],
    exclusionsOverride: [
      "Return Victoria Falls hotel transfers (available as an optional add-on; transfer-inclusive benchmark approx. US$80 per adult)",
      "Bar beverages & personal gratuities",
    ],
    practicalInfoOverride:
      "The US$60.00 rate covers dinner and entertainment only (transfers excluded). Let our team know if you require return Victoria Falls hotel transfers (benchmarked around US$80 total with transfers). Vegetarian and dietary options available with 24h notice.",
    internalNotes:
      "Baseline 4 Dec 2026: Victoria Falls Safari Collection dinner-only rate US$60 (transfers excluded). Distinguish clearly from US$80 transfer-inclusive rate.",
  },
  "bungee-jump": {
    slug: "bungee-jump",
    previousPriceCents: null,
    supplierId: "sup-shearwater",
    operatorName: "Shearwater",
    supplierProductCode: "SW-BRIDGE-BUNGEE",
    sourceUrl: "https://www.shearwatervictoriafalls.com/",
    priceCents: 19400,
    rackRateCents: 19400,
    approvedSellingPriceCents: null,
    priceDisplayMode: "FIXED",
    pricingModel: "PER_PERSON",
    statutoryFeeCents: 0,
    compulsoryFeesConfirmed: false,
    feeBreakdownNote:
      "Published Shearwater base rate US$194.00 per adult; confirm additional fees & optional hotel transfers",
    optionalChargesNote:
      "Return Victoria Falls transfers (min. 2 pax) and action photo/video package optional",
    pricingNote:
      "Published Shearwater benchmark US$194 per adult (additional fees and optional transfers confirmed on quotation).",
    rateValidFrom: PRICING_RESEARCH_BASELINE_ISO,
    rateValidTo: PRICING_VALIDITY_END_ISO,
    pricingVerifiedAt: PRICING_RESEARCH_BASELINE_ISO,
    pricingApprovalStatus: "PENDING_APPROVAL",
    verificationStatus: "NEEDS_OPERATOR_CONFIRMATION",
    internalNotes:
      "Baseline 4 Dec 2026: Shearwater published US$194.00 (replaced older 2024 US$168 fact-sheet note; previously 'On request'). Confirm bridge access/admin fees & net rate.",
  },
  "simunye-theatre-show": {
    slug: "simunye-theatre-show",
    previousPriceCents: null,
    supplierId: "sup-simunye",
    operatorName: "Victoria Falls Theatre Company",
    supplierProductCode: "SIMUNYE-TICKET",
    sourceUrl: "https://simunye.live/",
    priceCents: 5800,
    rackRateCents: 5800,
    approvedSellingPriceCents: null,
    priceDisplayMode: "FIXED",
    pricingModel: "PER_PERSON",
    statutoryFeeCents: 0,
    compulsoryFeesConfirmed: false,
    feeBreakdownNote:
      "Published show ticket US$58.00 per adult; optional transfers & child pricing to be confirmed",
    optionalChargesNote: "Return Victoria Falls transfers & pre-show dinner priced separately",
    pricingNote:
      "Published Simunye ticket rate US$58 per adult (Victoria Falls Theatre Company; transfers and child rates confirmed on enquiry).",
    rateValidFrom: PRICING_RESEARCH_BASELINE_ISO,
    rateValidTo: PRICING_VALIDITY_END_ISO,
    pricingVerifiedAt: PRICING_RESEARCH_BASELINE_ISO,
    pricingApprovalStatus: "PENDING_APPROVAL",
    verificationStatus: "NEEDS_OPERATOR_CONFIRMATION",
    internalNotes:
      "Baseline 4 Dec 2026: Victoria Falls Theatre Company (https://simunye.live/) US$58.00 (replaced 2024 US$50 note; previously 'On request'). Confirm child age tiers & net rate.",
  },
  "rainforest-canopy-tour": {
    slug: "rainforest-canopy-tour",
    previousPriceCents: null,
    supplierId: "sup-wild-horizons",
    operatorName: "Wild Horizons",
    supplierProductCode: "WH-CANOPY-TOUR",
    sourceUrl: "https://wildhorizons.activitar.com/products",
    priceCents: 8085,
    rackRateCents: 8085,
    approvedSellingPriceCents: null,
    priceDisplayMode: "FIXED",
    pricingModel: "PER_PERSON",
    statutoryFeeCents: 0,
    compulsoryFeesConfirmed: false,
    feeBreakdownNote:
      "Published Wild Horizons base rate US$80.85 per adult; compulsory park/conservation fees TBC",
    optionalChargesNote: "Photography package optional",
    pricingNote:
      "Published Wild Horizons rate US$80.85 per adult (additional fees to be confirmed prior to booking).",
    rateValidFrom: PRICING_RESEARCH_BASELINE_ISO,
    rateValidTo: PRICING_VALIDITY_END_ISO,
    pricingVerifiedAt: PRICING_RESEARCH_BASELINE_ISO,
    pricingApprovalStatus: "PENDING_APPROVAL",
    verificationStatus: "NEEDS_OPERATOR_CONFIRMATION",
    internalNotes:
      "Baseline 4 Dec 2026: Wild Horizons published US$80.85 (previously 'On request'). Confirm park fees & contracted net rate.",
  },
  "cultural-village-tour": {
    slug: "cultural-village-tour",
    previousPriceCents: null,
    supplierId: "sup-shearwater",
    operatorName: "Shearwater",
    supplierProductCode: "SW-CULTURAL-VILLAGE",
    sourceUrl: "https://www.shearwatervictoriafalls.com/",
    priceCents: 7400,
    rackRateCents: 7400,
    approvedSellingPriceCents: null,
    priceDisplayMode: "FIXED",
    pricingModel: "PER_PERSON",
    statutoryFeeCents: 0,
    compulsoryFeesConfirmed: false,
    feeBreakdownNote:
      "Published Shearwater base rate US$74.00 per adult; additional community/park fees TBC",
    optionalChargesNote: "Optional local craft purchases & personal gratuities excluded",
    pricingNote:
      "Published Shearwater rate US$74 per adult (additional community or conservation fees confirmed on enquiry).",
    rateValidFrom: PRICING_RESEARCH_BASELINE_ISO,
    rateValidTo: PRICING_VALIDITY_END_ISO,
    pricingVerifiedAt: PRICING_RESEARCH_BASELINE_ISO,
    pricingApprovalStatus: "PENDING_APPROVAL",
    verificationStatus: "NEEDS_OPERATOR_CONFIRMATION",
    internalNotes:
      "Baseline 4 Dec 2026: Shearwater published US$74.00 (previously 'On request'). Confirm village levy split & contracted net rate.",
  },
  "rhino-tracking-safari": {
    slug: "rhino-tracking-safari",
    previousPriceCents: null,
    supplierId: "sup-journey-beyond",
    operatorName: "Journey Beyond Nature Safaris (Zambia Option — Pending Approval)",
    supplierProductCode: "JBNS-RHINO-MOSI",
    sourceUrl: "https://www.zimparks.org.zw/",
    priceCents: 14000,
    rackRateCents: 14000,
    approvedSellingPriceCents: null,
    priceDisplayMode: "FIXED",
    pricingModel: "PER_PERSON",
    statutoryFeeCents: 1000,
    compulsoryFeesConfirmed: false,
    feeBreakdownNote:
      "Alternative Zambia supplier option: US$140.00 activity + US$10.00 Mosi-oa-Tunya National Park fee = US$150.00 per adult (visa costs excluded; pending management approval)",
    optionalChargesNote:
      "Cross-border Zambia visa / KAZA UNIVISA fees (if applicable) are excluded and payable at border",
    pricingNote:
      "Researched alternative option (Journey Beyond Nature Safaris, Mosi-oa-Tunya NP, Zambia): US$140 + US$10 park fee = US$150 per adult (visa costs excluded). Pending management approval.",
    rateValidFrom: PRICING_RESEARCH_BASELINE_ISO,
    rateValidTo: PRICING_VALIDITY_END_ISO,
    pricingVerifiedAt: PRICING_RESEARCH_BASELINE_ISO,
    pricingApprovalStatus: "PENDING_APPROVAL",
    verificationStatus: "NEEDS_OPERATOR_CONFIRMATION",
    destinationSlugOverride: "victoria-falls",
    subtitleOverride:
      "Guided white rhino tracking departing Victoria Falls (Mosi-oa-Tunya NP, Zambia option)",
    shortDescriptionOverride:
      "Observe southern white rhino on foot alongside conservation rangers; researched US$140 option operates in Mosi-oa-Tunya National Park, Zambia (visa excluded).",
    overviewOverride:
      "Track southern white rhinoceros on foot accompanied by experienced conservation rangers. Please note: the current researched supplier benchmark (Journey Beyond Nature Safaris) departs from Victoria Falls into Mosi-oa-Tunya National Park, Zambia—it does not take place in Zambezi National Park. Confirm cross-border passport/visa requirements or request a Zimbabwe private-reserve quotation.",
    exclusionsOverride: [
      "Mosi-oa-Tunya National Park entrance fee (US$10 per adult benchmark)",
      "Zambia / KAZA UNIVISA or Zimbabwe re-entry visa fees (where applicable)",
    ],
    practicalInfoOverride:
      "The researched US$140 (+ US$10 park fee) Journey Beyond Nature Safaris option operates in Mosi-oa-Tunya National Park, Zambia (departing Victoria Falls) and requires an original passport; visa costs are excluded. Not to be confused with Zambezi National Park.",
    internalNotes:
      "IMPORTANT: Do NOT advertise this US$140 option as a Zambezi National Park experience—it operates in Mosi-oa-Tunya National Park, Zambia (Journey Beyond Nature Safaris, +US$10 park fee, visa excluded). Management approval required before substituting for Zimbabwe reserve product.",
  },
  "quad-biking-adventure": {
    slug: "quad-biking-adventure",
    previousPriceCents: null,
    supplierId: "sup-chikara",
    operatorName: "Chikara Quads & Adventures",
    supplierProductCode: "CHIKARA-QUAD-1.5-2H",
    sourceUrl: "https://chikaraadventures.com/",
    priceCents: null,
    rackRateCents: null,
    approvedSellingPriceCents: null,
    priceDisplayMode: "ON_REQUEST",
    pricingModel: "PER_PERSON",
    statutoryFeeCents: 0,
    compulsoryFeesConfirmed: false,
    feeBreakdownNote:
      "Direct Chikara Quads & Adventures rate required for the 1.5–2 hour itinerary",
    optionalChargesNote: "Third-party 1-hour benchmark exists separately and is not applied",
    pricingNote:
      "Price on request — obtaining Chikara Quads & Adventures direct retail pricing for our 1.5–2 hour guided trail.",
    rateValidFrom: PRICING_RESEARCH_BASELINE_ISO,
    rateValidTo: PRICING_VALIDITY_END_ISO,
    pricingVerifiedAt: PRICING_RESEARCH_BASELINE_ISO,
    pricingApprovalStatus: "PENDING_APPROVAL",
    verificationStatus: "NEEDS_OPERATOR_CONFIRMATION",
    durationLabel: "1.5–2 hours (confirm availability vs Chikara 1-hour trail)",
    durationHours: 2,
    internalNotes:
      "Baseline 4 Dec 2026: Chikara Quads & Adventures (https://chikaraadventures.com/) advertises a 1-hour adventure (Victoria Falls Backpackers publishes US$70 for 1 hour). Do NOT use the 1-hour rate for this 1.5–2 hour product without changing product details. Obtain Chikara direct rate first.",
  },
  "victoria-falls-craft-markets": {
    slug: "victoria-falls-craft-markets",
    previousPriceCents: null,
    supplierId: "sup-wild-horizons",
    operatorName: "Wild Horizons",
    supplierProductCode: "WH-ART-CRAFT-2.5H",
    sourceUrl: "https://wildhorizons.co.za/",
    priceCents: null,
    rackRateCents: null,
    approvedSellingPriceCents: null,
    priceDisplayMode: "ON_REQUEST",
    pricingModel: "PER_PERSON",
    statutoryFeeCents: 0,
    compulsoryFeesConfirmed: false,
    feeBreakdownNote:
      "Official retail rate requested from Wild Horizons for the ~2.5-hour tour including Victoria Falls town transfers",
    optionalChargesNote: "Personal art, stone carving & market purchases excluded",
    pricingNote:
      "Price on request — Wild Horizons publishes an approx. 2.5-hour itinerary including Victoria Falls town transfers; official retail rate pending confirmation.",
    rateValidFrom: PRICING_RESEARCH_BASELINE_ISO,
    rateValidTo: PRICING_VALIDITY_END_ISO,
    pricingVerifiedAt: PRICING_RESEARCH_BASELINE_ISO,
    pricingApprovalStatus: "PENDING_APPROVAL",
    verificationStatus: "NEEDS_OPERATOR_CONFIRMATION",
    durationLabel: "~2.5 hours (incl. Victoria Falls town transfers)",
    durationHours: 2.5,
    inclusionsOverride: [
      "Local guide through Victoria Falls galleries and craft markets",
      "Return Victoria Falls town hotel transfers (per Wild Horizons ~2.5h itinerary)",
    ],
    internalNotes:
      "Baseline 4 Dec 2026: Wild Horizons offers an approx. 2.5-hour tour including local Victoria Falls town transfers; official retail price must still be requested directly before enabling pricing.",
  },
};

export const EXPERIENCE_CATALOG_LIST = Object.values(EXPERIENCE_PRICING_CATALOG);

