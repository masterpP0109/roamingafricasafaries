import type { MetadataRoute } from "next";
import { getAppUrl } from "@/lib/brand";
import {
  getPublishedAccommodations,
  getPublishedDestinations,
  getPublishedExperiences,
  getPublishedJournalArticles,
  getPublishedJourneys,
} from "@/lib/data/public";
import { getRouteSeoOverrides, getSitemapConfig } from "@/lib/seo";
import { normalizeRoutePath } from "@/lib/seo-center";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = getAppUrl();

  const [
    destinations,
    accommodations,
    experiences,
    journeys,
    articles,
    sitemapCfg,
    routeOverrides,
  ] = await Promise.all([
    getPublishedDestinations(),
    getPublishedAccommodations(),
    getPublishedExperiences(),
    getPublishedJourneys(),
    getPublishedJournalArticles(),
    getSitemapConfig(),
    getRouteSeoOverrides(),
  ]);

  const excludedSet = new Set(sitemapCfg.excludedPaths.map(normalizeRoutePath));
  const isIncluded = (path: string) => {
    const clean = normalizeRoutePath(path);
    if (excludedSet.has(clean)) return false;
    if (routeOverrides[clean]?.noIndex) return false;
    return true;
  };

  const entries: MetadataRoute.Sitemap = [];

  if (sitemapCfg.groups.static) {
    for (const path of [
      "/",
      "/destinations",
      "/accommodations",
      "/experiences",
      "/safaris",
      "/gallery",
      "/compass",
      "/plan-my-safari",
      "/about",
      "/our-guides",
      "/journal",
      "/responsible-travel",
      "/contact",
      "/privacy-policy",
      "/booking-terms",
      "/cancellation-policy",
    ]) {
      if (isIncluded(path)) {
        entries.push({
          url: `${baseUrl}${path === "/" ? "" : path}`,
          changeFrequency: "weekly",
          priority: path === "/" ? 1 : 0.8,
        });
      }
    }
  }

  if (sitemapCfg.groups.destinations) {
    for (const d of destinations) {
      const p = `/destinations/${d.slug}`;
      if (isIncluded(p)) {
        entries.push({
          url: `${baseUrl}${p}`,
          changeFrequency: "weekly",
          priority: 0.85,
        });
      }
    }
  }

  if (sitemapCfg.groups.accommodations) {
    for (const a of accommodations) {
      const p = `/accommodations/${a.slug}`;
      if (isIncluded(p)) {
        entries.push({
          url: `${baseUrl}${p}`,
          changeFrequency: "weekly",
          priority: 0.85,
        });
      }
    }
  }

  if (sitemapCfg.groups.experiences) {
    for (const e of experiences) {
      const p = `/experiences/${e.slug}`;
      if (isIncluded(p)) {
        entries.push({
          url: `${baseUrl}${p}`,
          changeFrequency: "weekly",
          priority: 0.9,
        });
      }
    }
  }

  if (sitemapCfg.groups.journeys) {
    for (const j of journeys) {
      const p = `/safaris/${j.slug}`;
      if (isIncluded(p)) {
        entries.push({
          url: `${baseUrl}${p}`,
          changeFrequency: "weekly",
          priority: 0.85,
        });
      }
    }
  }

  if (sitemapCfg.groups.articles) {
    for (const a of articles) {
      const p = `/journal/${a.slug}`;
      if (isIncluded(p)) {
        entries.push({
          url: `${baseUrl}${p}`,
          changeFrequency: "monthly",
          priority: 0.7,
        });
      }
    }
  }

  return entries;
}
