export type RouteSeoOverride = {
  path: string;
  seoTitle?: string;
  seoDescription?: string;
  focusKeyword?: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  noIndex?: boolean;
};

export const CANONICAL_STATIC_ROUTES: Array<{
  path: string;
  label: string;
  defaultTitle: string;
  defaultDescription: string;
}> = [
  {
    path: "/",
    label: "Homepage",
    defaultTitle: "Roaming Africa Safaris | Victoria Falls, Zambezi & Chobe",
    defaultDescription:
      "Victoria Falls holidays planned by local specialists. Discover accommodation, helicopter flights, Zambezi cruises, Chobe safaris, and tailor-made journeys.",
  },
  {
    path: "/destinations",
    label: "Destinations Directory",
    defaultTitle: "Safari Destinations in Victoria Falls, Zambezi & Chobe",
    defaultDescription:
      "Explore Victoria Falls, Zambezi National Park, and Chobe National Park with local travel intelligence and seasonal wildlife guides.",
  },
  {
    path: "/experiences",
    label: "Experiences Directory",
    defaultTitle: "Air, Land & Water Experiences in Victoria Falls",
    defaultDescription:
      "Browse scenic helicopter flights, Zambezi river cruises, white-water rafting, riverbed bird watching, and Chobe day trips.",
  },
  {
    path: "/accommodations",
    label: "Accommodations Directory",
    defaultTitle: "Victoria Falls Hotels, Lodges & Riverfront Stays",
    defaultDescription:
      "Compare handpicked Victoria Falls hotels, safari lodges, and boutique retreats with indicative USD room rates.",
  },
  {
    path: "/safaris",
    label: "Signature Safari Journeys",
    defaultTitle: "Tailor-Made Victoria Falls & Chobe Safari Packages",
    defaultDescription:
      "Multi-day Victoria Falls, Zambezi National Park, and Botswana Chobe itineraries crafted around your pace.",
  },
  {
    path: "/gallery",
    label: "Photography & Video Gallery",
    defaultTitle: "Safari & Victoria Falls Photography and Video Gallery",
    defaultDescription:
      "Explore field photography and videos from Victoria Falls, Zambezi National Park, Chobe, and our partner lodges.",
  },
  {
    path: "/journal",
    label: "Travel Journal",
    defaultTitle: "Victoria Falls Travel Journal & Planning Guides",
    defaultDescription:
      "Practical advice on seasons, park fees, Kazungula cross-border logistics, and preparing for Victoria Falls.",
  },
  {
    path: "/compass",
    label: "The Roaming Compass",
    defaultTitle: "The Roaming Compass — Personalised Experience Matcher",
    defaultDescription:
      "Match your travel style, family needs, and budget to curated Victoria Falls and Chobe experiences.",
  },
  {
    path: "/plan-my-safari",
    label: "Personalised Safari Planner",
    defaultTitle: "Plan My Safari — Custom Victoria Falls Quotation Request",
    defaultDescription:
      "Share your travel dates and wishlist to receive a personalised Safari Storybook quotation from Victoria Falls specialists.",
  },
  {
    path: "/about",
    label: "About Us",
    defaultTitle: "About Roaming Africa Safaris | Local Victoria Falls Team",
    defaultDescription:
      "Meet our locally based Victoria Falls travel specialists crafting authentic Zimbabwe and Botswana journeys.",
  },
  {
    path: "/contact",
    label: "Contact Us",
    defaultTitle: "Contact Our Victoria Falls Travel Specialists",
    defaultDescription:
      "Reach Roaming Africa Safaris in Victoria Falls by WhatsApp, phone, or direct enquiry form.",
  },
];

export type SitemapGroupKey =
  | "static"
  | "destinations"
  | "accommodations"
  | "experiences"
  | "journeys"
  | "articles";

export type SitemapConfig = {
  groups: Record<SitemapGroupKey, boolean>;
  excludedPaths: string[];
};

export const DEFAULT_SITEMAP_CONFIG: SitemapConfig = {
  groups: {
    static: true,
    destinations: true,
    accommodations: true,
    experiences: true,
    journeys: true,
    articles: true,
  },
  excludedPaths: [],
};

export function normalizeRoutePath(p: string): string {
  const trimmed = (p || "").trim();
  if (!trimmed || trimmed === "/") return "/";
  const withSlash = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
  return withSlash.replace(/\/+$/, "") || "/";
}

export function normalizeRouteSeoOverrides(
  raw: unknown
): Record<string, RouteSeoOverride> {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  const result: Record<string, RouteSeoOverride> = {};
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    if (!v || typeof v !== "object" || Array.isArray(v)) continue;
    const obj = v as Record<string, unknown>;
    const normalizedPath = normalizeRoutePath(
      typeof obj.path === "string" ? obj.path : k
    );
    result[normalizedPath] = {
      path: normalizedPath,
      ...(typeof obj.seoTitle === "string" && obj.seoTitle.trim()
        ? { seoTitle: obj.seoTitle.trim() }
        : {}),
      ...(typeof obj.seoDescription === "string" && obj.seoDescription.trim()
        ? { seoDescription: obj.seoDescription.trim() }
        : {}),
      ...(typeof obj.focusKeyword === "string" && obj.focusKeyword.trim()
        ? { focusKeyword: obj.focusKeyword.trim() }
        : {}),
      ...(typeof obj.ogTitle === "string" && obj.ogTitle.trim()
        ? { ogTitle: obj.ogTitle.trim() }
        : {}),
      ...(typeof obj.ogDescription === "string" && obj.ogDescription.trim()
        ? { ogDescription: obj.ogDescription.trim() }
        : {}),
      ...(typeof obj.ogImage === "string" && obj.ogImage.trim()
        ? { ogImage: obj.ogImage.trim() }
        : {}),
      noIndex: Boolean(obj.noIndex),
    };
  }
  return result;
}

export function normalizeSitemapConfig(raw: unknown): SitemapConfig {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return DEFAULT_SITEMAP_CONFIG;
  }
  const obj = raw as Record<string, unknown>;
  const rawGroups =
    obj.groups && typeof obj.groups === "object" && !Array.isArray(obj.groups)
      ? (obj.groups as Record<string, unknown>)
      : {};
  const excluded = Array.isArray(obj.excludedPaths)
    ? obj.excludedPaths
        .filter((x): x is string => typeof x === "string" && x.trim().length > 0)
        .map(normalizeRoutePath)
    : [];

  return {
    groups: {
      static: typeof rawGroups.static === "boolean" ? rawGroups.static : true,
      destinations:
        typeof rawGroups.destinations === "boolean" ? rawGroups.destinations : true,
      accommodations:
        typeof rawGroups.accommodations === "boolean" ? rawGroups.accommodations : true,
      experiences:
        typeof rawGroups.experiences === "boolean" ? rawGroups.experiences : true,
      journeys: typeof rawGroups.journeys === "boolean" ? rawGroups.journeys : true,
      articles: typeof rawGroups.articles === "boolean" ? rawGroups.articles : true,
    },
    excludedPaths: Array.from(new Set(excluded)),
  };
}

export type SeoAuditItemInput = {
  entityType: "EXPERIENCE" | "ACCOMMODATION" | "JOURNEY" | "DESTINATION" | "ARTICLE";
  slug: string;
  title: string;
  seoTitle?: string | null;
  seoDescription?: string | null;
  ogImage?: string | null;
  featuredImage?: string | null;
  bodyText: string;
  structuredCount: number;
};

export type SeoAuditResult = {
  entityType: SeoAuditItemInput["entityType"];
  slug: string;
  title: string;
  score: number;
  grade: "STRONG" | "FAIR" | "NEEDS_WORK";
  wordCount: number;
  findings: string[];
};

export function scorePublishedContentSeo(item: SeoAuditItemInput): SeoAuditResult {
  let score = 0;
  const findings: string[] = [];

  // 1. Title & SEO Title length (25 pts)
  const effectiveTitle = (item.seoTitle || item.title || "").trim();
  if (effectiveTitle.length >= 25 && effectiveTitle.length <= 65) {
    score += 25;
  } else if (effectiveTitle.length >= 12) {
    score += 15;
    findings.push(
      `SEO title is ${effectiveTitle.length} chars (recommended 25–65 chars).`
    );
  } else {
    findings.push("Title/SEO title is too short.");
  }

  // 2. Meta description presence & length (25 pts)
  const desc = (item.seoDescription || "").trim();
  if (desc.length >= 110 && desc.length <= 165) {
    score += 25;
  } else if (desc.length >= 50) {
    score += 15;
    findings.push(
      `Meta description is ${desc.length} chars (recommended 110–165 chars).`
    );
  } else {
    findings.push("Missing or thin custom meta description (< 50 chars).");
  }

  // 3. Content depth / word count >= 120 words (20 pts)
  const words = (item.bodyText || "")
    .trim()
    .split(/\s+/)
    .filter((w) => w.length > 0).length;
  if (words >= 120) {
    score += 20;
  } else if (words >= 60) {
    score += 10;
    findings.push(`Thin editorial copy (${words} words; aim for 120+ words).`);
  } else {
    findings.push(`Very thin copy (${words} words; aim for 120+ words).`);
  }

  // 4. Visual media & social OG image (15 pts)
  if (item.featuredImage && item.ogImage) {
    score += 15;
  } else if (item.featuredImage) {
    score += 10;
    findings.push("Custom OG image unset (falling back to global OG/featured image).");
  } else {
    findings.push("Missing featured image.");
  }

  // 5. Structured richness (highlights, amenities, FAQs, itinerary) (15 pts)
  if (item.structuredCount >= 3) {
    score += 15;
  } else if (item.structuredCount >= 1) {
    score += 8;
    findings.push("Add more highlights, amenities, or FAQs for richer SERP snippets.");
  } else {
    findings.push("No structured highlights/amenities/FAQs detected.");
  }

  const grade: SeoAuditResult["grade"] =
    score >= 80 ? "STRONG" : score >= 55 ? "FAIR" : "NEEDS_WORK";

  return {
    entityType: item.entityType,
    slug: item.slug,
    title: item.title,
    score,
    grade,
    wordCount: words,
    findings,
  };
}

/**
 * Fixes the Outbound audit bug: cleanly formats array @type ["TravelAgency", "LocalBusiness"],
 * WebSite SearchAction, and BreadcrumbList item labels (`name` per Schema.org).
 */
export function buildLiveSchemaSamples(baseUrl: string, siteName: string) {
  const cleanOrigin = baseUrl.replace(/\/+$/, "");
  return [
    {
      template: "Organization / TravelAgency + LocalBusiness (Site-Wide)",
      testUrl: `${cleanOrigin}/`,
      schema: {
        "@context": "https://schema.org",
        "@type": ["TravelAgency", "LocalBusiness"],
        name: siteName,
        url: cleanOrigin,
        address: {
          "@type": "PostalAddress",
          addressLocality: "Victoria Falls",
          addressCountry: "ZW",
        },
        areaServed: ["Victoria Falls", "Zambezi National Park", "Chobe National Park"],
      },
    },
    {
      template: "WebSite (Homepage)",
      testUrl: `${cleanOrigin}/`,
      schema: {
        "@context": "https://schema.org",
        "@type": "WebSite",
        name: siteName,
        url: cleanOrigin,
      },
    },
    {
      template: "TouristTrip + BreadcrumbList (Experience Detail)",
      testUrl: `${cleanOrigin}/experiences/bird-watching`,
      schema: {
        "@context": "https://schema.org",
        "@graph": [
          {
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Home", item: cleanOrigin },
              { "@type": "ListItem", position: 2, name: "Experiences", item: `${cleanOrigin}/experiences` },
              { "@type": "ListItem", position: 3, name: "Bird Watching", item: `${cleanOrigin}/experiences/bird-watching` },
            ],
          },
          {
            "@type": "TouristTrip",
            name: "Bird Watching",
            touristType: "LAND",
            url: `${cleanOrigin}/experiences/bird-watching`,
          },
        ],
      },
    },
    {
      template: "LodgingBusiness (Accommodation Detail)",
      testUrl: `${cleanOrigin}/accommodations/the-victoria-falls-hotel`,
      schema: {
        "@context": "https://schema.org",
        "@type": "LodgingBusiness",
        name: "The Victoria Falls Hotel",
        url: `${cleanOrigin}/accommodations/the-victoria-falls-hotel`,
        address: {
          "@type": "PostalAddress",
          addressLocality: "Victoria Falls",
          addressCountry: "ZW",
        },
      },
    },
    {
      template: "BlogPosting / Travel Guide Article",
      testUrl: `${cleanOrigin}/journal/when-to-visit-victoria-falls`,
      schema: {
        "@context": "https://schema.org",
        "@type": "BlogPosting",
        headline: "When to Visit Victoria Falls: High Water vs Low Water Seasons",
        url: `${cleanOrigin}/journal/when-to-visit-victoria-falls`,
      },
    },
  ];
}
