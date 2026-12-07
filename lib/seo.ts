import type { Metadata } from "next";
import { cacheLife, cacheTag } from "next/cache";
import { BRAND, getAppUrl, getAppUrlObject } from "@/lib/brand";
import { db } from "@/lib/db";

import {
  normalizeRoutePath,
  normalizeRouteSeoOverrides,
  normalizeSitemapConfig,
  type RouteSeoOverride,
  type SitemapConfig,
} from "@/lib/seo-center";

export const DEFAULT_OG_IMAGE_PATH = "/images/og-roaming-africa-v1.jpg";
export const DEFAULT_OG_VERSION = "20261202";

export interface GlobalSeoSocialConfig {
  siteName: string;
  defaultSeoTitle: string;
  defaultSeoDescription: string;
  defaultOgTitle: string;
  defaultOgDescription: string;
  defaultOgImage: string;
  ogAssetVersion: string;
}

export const FALLBACK_SEO_SOCIAL_CONFIG: GlobalSeoSocialConfig = {
  siteName: BRAND.displayName,
  defaultSeoTitle: `${BRAND.displayName} | Victoria Falls, Zambezi & Chobe`,
  defaultSeoDescription:
    "Victoria Falls holidays planned by local specialists. Discover accommodation, helicopter flights, Zambezi cruises, Chobe safaris, and tailor-made journeys.",
  defaultOgTitle: "Victoria Falls Safaris – Local Travel Experts | Roaming Africa",
  defaultOgDescription:
    "Plan your Victoria Falls safari with trusted local specialists. Bespoke accommodation, activities & river adventures.",
  defaultOgImage: DEFAULT_OG_IMAGE_PATH,
  ogAssetVersion: DEFAULT_OG_VERSION,
};

export async function getGlobalSeoSocialConfig(): Promise<GlobalSeoSocialConfig> {
  "use cache";
  cacheLife("hours");
  cacheTag("seo-settings");

  try {
    const setting = await db.siteSetting.findUnique({
      where: { key: "seo_social_settings" },
    });
    if (!setting || typeof setting.value !== "object" || setting.value === null) {
      return FALLBACK_SEO_SOCIAL_CONFIG;
    }
    const raw = setting.value as Record<string, unknown>;
    return {
      siteName:
        typeof raw.siteName === "string" && raw.siteName.trim()
          ? raw.siteName.trim()
          : FALLBACK_SEO_SOCIAL_CONFIG.siteName,
      defaultSeoTitle:
        typeof raw.defaultSeoTitle === "string" && raw.defaultSeoTitle.trim()
          ? raw.defaultSeoTitle.trim()
          : FALLBACK_SEO_SOCIAL_CONFIG.defaultSeoTitle,
      defaultSeoDescription:
        typeof raw.defaultSeoDescription === "string" && raw.defaultSeoDescription.trim()
          ? raw.defaultSeoDescription.trim()
          : FALLBACK_SEO_SOCIAL_CONFIG.defaultSeoDescription,
      defaultOgTitle:
        typeof raw.defaultOgTitle === "string" && raw.defaultOgTitle.trim()
          ? raw.defaultOgTitle.trim()
          : FALLBACK_SEO_SOCIAL_CONFIG.defaultOgTitle,
      defaultOgDescription:
        typeof raw.defaultOgDescription === "string" && raw.defaultOgDescription.trim()
          ? raw.defaultOgDescription.trim()
          : FALLBACK_SEO_SOCIAL_CONFIG.defaultOgDescription,
      defaultOgImage:
        typeof raw.defaultOgImage === "string" && raw.defaultOgImage.trim()
          ? raw.defaultOgImage.trim()
          : FALLBACK_SEO_SOCIAL_CONFIG.defaultOgImage,
      ogAssetVersion:
        typeof raw.ogAssetVersion === "string" && raw.ogAssetVersion.trim()
          ? raw.ogAssetVersion.trim()
          : FALLBACK_SEO_SOCIAL_CONFIG.ogAssetVersion,
    };
  } catch {
    return FALLBACK_SEO_SOCIAL_CONFIG;
  }
}

export async function getRouteSeoOverrides(): Promise<Record<string, RouteSeoOverride>> {
  "use cache";
  cacheLife("hours");
  cacheTag("seo-settings");

  try {
    const setting = await db.siteSetting.findUnique({
      where: { key: "route_seo_overrides" },
      select: { value: true },
    });
    return normalizeRouteSeoOverrides(setting?.value);
  } catch {
    return {};
  }
}

export async function getSitemapConfig(): Promise<SitemapConfig> {
  "use cache";
  cacheLife("hours");
  cacheTag("seo-settings");

  try {
    const setting = await db.siteSetting.findUnique({
      where: { key: "seo_sitemap_config" },
      select: { value: true },
    });
    return normalizeSitemapConfig(setting?.value);
  } catch {
    return normalizeSitemapConfig(null);
  }
}

export function truncateForSocial(text: string, maxLength = 155): string {
  const normalized = text.replace(/\s+/g, " ").trim();
  if (normalized.length <= maxLength) return normalized;
  return `${normalized.slice(0, maxLength - 1).trimEnd()}…`;
}

export function buildVersionedSocialImageUrl(
  imagePath: string | null | undefined,
  version: string = DEFAULT_OG_VERSION
): {
  url: string;
  width: number;
  height: number;
  type?: string;
} {
  const baseOrigin = getAppUrl();
  const chosen = imagePath?.trim() || DEFAULT_OG_IMAGE_PATH;
  const separator = chosen.includes("?") ? "&" : "?";
  const versioned = chosen.includes("v=") ? chosen : `${chosen}${separator}v=${encodeURIComponent(version)}`;
  const absolute = /^https?:\/\//i.test(versioned)
    ? versioned
    : new URL(versioned.startsWith("/") ? versioned : `/${versioned}`, baseOrigin).toString();

  const lower = chosen.toLowerCase();
  const type =
    lower.endsWith(".jpg") || lower.endsWith(".jpeg")
      ? "image/jpeg"
      : lower.endsWith(".png")
        ? "image/png"
        : lower.endsWith(".webp")
          ? "image/webp"
          : undefined;

  return {
    url: absolute,
    width: 1200,
    height: 630,
    ...(type ? { type } : {}),
  };
}

export async function buildPageMetadata(input: {
  path: string;
  seoTitle?: string | null;
  seoDescription?: string | null;
  ogTitle?: string | null;
  ogDescription?: string | null;
  ogImage?: string | null;
  fallbackTitle: string;
  fallbackDescription: string;
  noIndex?: boolean;
}): Promise<Metadata> {
  const [globalCfg, routeOverrides] = await Promise.all([
    getGlobalSeoSocialConfig(),
    getRouteSeoOverrides(),
  ]);
  const routeKey = normalizeRoutePath(input.path || "/");
  const routeOverride = routeOverrides[routeKey];
  const baseOrigin = getAppUrl();
  const canonicalUrl = new URL(input.path || "/", baseOrigin).toString();

  const title =
    routeOverride?.seoTitle?.trim() || input.seoTitle?.trim() || input.fallbackTitle;
  const description =
    routeOverride?.seoDescription?.trim() ||
    input.seoDescription?.trim() ||
    input.fallbackDescription;
  const ogTitle = routeOverride?.ogTitle?.trim() || input.ogTitle?.trim() || title;
  const ogDescription = truncateForSocial(
    routeOverride?.ogDescription?.trim() || input.ogDescription?.trim() || description,
    155
  );
  const noIndex = Boolean(input.noIndex || routeOverride?.noIndex);

  // Prefer explicit/route override ogImage, or global 1200x630 WhatsApp-ready JPG banner
  const socialImage = buildVersionedSocialImageUrl(
    routeOverride?.ogImage?.trim() || input.ogImage?.trim() || globalCfg.defaultOgImage,
    globalCfg.ogAssetVersion
  );

  return {
    metadataBase: getAppUrlObject(),
    title,
    description,
    alternates: { canonical: canonicalUrl },
    ...(noIndex ? { robots: { index: false, follow: false } } : {}),
    openGraph: {
      type: "website",
      siteName: globalCfg.siteName,
      locale: "en_ZW",
      url: canonicalUrl,
      title: ogTitle,
      description: ogDescription,
      images: [
        {
          url: socialImage.url,
          secureUrl: socialImage.url.startsWith("https://") ? socialImage.url : undefined,
          width: socialImage.width,
          height: socialImage.height,
          type: socialImage.type,
          alt: ogTitle,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: ogTitle,
      description: ogDescription,
      images: [socialImage.url],
    },
  };
}
