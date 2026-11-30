import type { MetadataRoute } from "next";
import {
  getPublishedDestinations,
  getPublishedExperiences,
  getPublishedJournalArticles,
  getPublishedJourneys,
} from "@/lib/data/public";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.APP_URL || "https://roamingafricansafaris.co.zw";

  const [destinations, experiences, journeys, articles] = await Promise.all([
    getPublishedDestinations(),
    getPublishedExperiences(),
    getPublishedJourneys(),
    getPublishedJournalArticles(),
  ]);

  const staticRoutes = [
    "",
    "/destinations",
    "/experiences",
    "/safaris",
    "/compass",
    "/plan-my-safari",
    "/about",
    "/our-guides",
    "/travel-guide",
    "/journal",
    "/responsible-travel",
    "/contact",
    "/privacy-policy",
    "/booking-terms",
    "/cancellation-policy",
  ].map((path) => ({
    url: `${baseUrl}${path}`,
    changeFrequency: "weekly" as const,
    priority: path === "" ? 1 : 0.8,
  }));

  return [
    ...staticRoutes,
    ...destinations.map((d) => ({
      url: `${baseUrl}/destinations/${d.slug}`,
      changeFrequency: "weekly" as const,
      priority: 0.85,
    })),
    ...experiences.map((e) => ({
      url: `${baseUrl}/experiences/${e.slug}`,
      changeFrequency: "weekly" as const,
      priority: 0.9,
    })),
    ...journeys.map((j) => ({
      url: `${baseUrl}/safaris/${j.slug}`,
      changeFrequency: "weekly" as const,
      priority: 0.85,
    })),
    ...articles.map((a) => ({
      url: `${baseUrl}/journal/${a.slug}`,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
  ];
}
