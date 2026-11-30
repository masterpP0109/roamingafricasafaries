import { cacheLife, cacheTag } from "next/cache";
import { PublishStatus } from "@prisma/client";
import { db } from "@/lib/db";

export async function getPublishedDestinations() {
  "use cache";
  cacheLife("hours");
  cacheTag("destinations");

  return db.destination.findMany({
    where: { status: PublishStatus.PUBLISHED },
    orderBy: { sortOrder: "asc" },
    select: {
      id: true,
      slug: true,
      name: true,
      country: true,
      subtitle: true,
      shortDescription: true,
      reasonsToVisit: true,
      bestTravelPeriods: true,
      featuredImage: true,
      _count: { select: { experiences: true } },
    },
  });
}

export async function getDestinationBySlug(slug: string) {
  "use cache";
  cacheLife("hours");
  cacheTag("destinations", `destination-${slug}`);

  return db.destination.findFirst({
    where: { slug, status: PublishStatus.PUBLISHED },
    include: {
      experiences: {
        where: { status: PublishStatus.PUBLISHED },
        orderBy: { sortOrder: "asc" },
        select: {
          id: true,
          slug: true,
          title: true,
          subtitle: true,
          category: true,
          durationLabel: true,
          priceCents: true,
          currency: true,
          pricingNote: true,
          bookingMode: true,
          intensity: true,
          familySuitable: true,
          accessibleFriendly: true,
          minAge: true,
          shortDescription: true,
          featuredImage: true,
        },
      },
      journeyLinks: {
        include: {
          journey: {
            select: {
              id: true,
              slug: true,
              title: true,
              subtitle: true,
              durationDays: true,
              durationNights: true,
              travelStyle: true,
              highlights: true,
              indicativePriceCents: true,
              pricingNote: true,
              isIndicativeOnly: true,
              featuredImage: true,
              status: true,
            },
          },
        },
      },
    },
  });
}

export async function getPublishedExperiences() {
  "use cache";
  cacheLife("hours");
  cacheTag("experiences");

  // Explicitly select only public-safe columns (never supplierNetCents or internalNotes)
  return db.experience.findMany({
    where: { status: PublishStatus.PUBLISHED },
    orderBy: { sortOrder: "asc" },
    select: {
      id: true,
      slug: true,
      title: true,
      subtitle: true,
      category: true,
      shortDescription: true,
      durationLabel: true,
      durationHours: true,
      priceCents: true,
      currency: true,
      pricingModel: true,
      pricingNote: true,
      statutoryFeeCents: true,
      bookingMode: true,
      intensity: true,
      familySuitable: true,
      accessibleFriendly: true,
      minAge: true,
      maxAge: true,
      motivations: true,
      featuredImage: true,
      isFeatured: true,
      destination: {
        select: {
          id: true,
          slug: true,
          name: true,
          country: true,
        },
      },
    },
  });
}

export async function getExperienceBySlug(slug: string) {
  "use cache";
  cacheLife("hours");
  cacheTag("experiences", `experience-${slug}`);

  return db.experience.findFirst({
    where: { slug, status: PublishStatus.PUBLISHED },
    select: {
      id: true,
      slug: true,
      title: true,
      subtitle: true,
      category: true,
      shortDescription: true,
      overview: true,
      whySpecial: true,
      durationLabel: true,
      durationHours: true,
      priceCents: true,
      currency: true,
      pricingModel: true,
      pricingNote: true,
      statutoryFeeCents: true,
      bookingMode: true,
      intensity: true,
      familySuitable: true,
      accessibleFriendly: true,
      minAge: true,
      maxAge: true,
      minGroupSize: true,
      maxCapacity: true,
      departureSchedule: true,
      seasonalAvailability: true,
      highlights: true,
      timeline: true,
      inclusions: true,
      exclusions: true,
      practicalInfo: true,
      faqs: true,
      motivations: true,
      featuredImage: true,
      galleryImages: true,
      seoTitle: true,
      seoDescription: true,
      destination: {
        select: {
          id: true,
          slug: true,
          name: true,
          country: true,
        },
      },
      reviews: {
        where: { status: PublishStatus.PUBLISHED, isVerified: true },
        select: {
          id: true,
          guestName: true,
          guestOrigin: true,
          platformName: true,
          platformUrl: true,
          rating: true,
          quote: true,
          publishedAt: true,
        },
      },
    },
  });
}

export async function getPublishedJourneys() {
  "use cache";
  cacheLife("hours");
  cacheTag("journeys");

  return db.safariJourney.findMany({
    where: { status: PublishStatus.PUBLISHED },
    orderBy: { sortOrder: "asc" },
    select: {
      id: true,
      slug: true,
      title: true,
      subtitle: true,
      durationDays: true,
      durationNights: true,
      travelStyle: true,
      suitableFor: true,
      highlights: true,
      indicativePriceCents: true,
      pricingNote: true,
      isIndicativeOnly: true,
      motivations: true,
      featuredImage: true,
      isFeatured: true,
      destinations: {
        orderBy: { sortOrder: "asc" },
        select: {
          destination: {
            select: {
              id: true,
              slug: true,
              name: true,
              country: true,
            },
          },
        },
      },
      days: {
        select: {
          items: {
            select: {
              experience: {
                select: { minAge: true },
              },
            },
          },
        },
      },
    },
  });
}

export async function getJourneyBySlug(slug: string) {
  "use cache";
  cacheLife("hours");
  cacheTag("journeys", `journey-${slug}`);

  return db.safariJourney.findFirst({
    where: { slug, status: PublishStatus.PUBLISHED },
    include: {
      destinations: {
        orderBy: { sortOrder: "asc" },
        include: {
          destination: {
            select: { id: true, slug: true, name: true, country: true },
          },
        },
      },
      days: {
        orderBy: { dayNumber: "asc" },
        include: {
          items: {
            orderBy: { sortOrder: "asc" },
            include: {
              experience: {
                select: {
                  slug: true,
                  title: true,
                  category: true,
                  durationLabel: true,
                  priceCents: true,
                },
              },
            },
          },
        },
      },
      reviews: {
        where: { status: PublishStatus.PUBLISHED, isVerified: true },
      },
    },
  });
}

export async function getPublishedJournalArticles() {
  "use cache";
  cacheLife("hours");
  cacheTag("journal");

  return db.journalArticle.findMany({
    where: { status: PublishStatus.PUBLISHED },
    orderBy: { publishedAt: "desc" },
    select: {
      id: true,
      slug: true,
      title: true,
      category: true,
      excerpt: true,
      featuredImage: true,
      authorName: true,
      lastReviewedAt: true,
      publishedAt: true,
      destination: {
        select: { slug: true, name: true },
      },
    },
  });
}

export async function getJournalArticleBySlug(slug: string) {
  "use cache";
  cacheLife("hours");
  cacheTag("journal", `journal-${slug}`);

  return db.journalArticle.findFirst({
    where: { slug, status: PublishStatus.PUBLISHED },
    include: {
      destination: {
        select: { id: true, slug: true, name: true, country: true },
      },
    },
  });
}

export async function getPublishedVerifiedReviews() {
  "use cache";
  cacheLife("hours");
  cacheTag("reviews");

  return db.review.findMany({
    where: { status: PublishStatus.PUBLISHED, isVerified: true },
    orderBy: { publishedAt: "desc" },
    take: 6,
  });
}

export async function getPublicGuides() {
  "use cache";
  cacheLife("hours");
  cacheTag("guides");

  return db.user.findMany({
    where: { isActive: true, isPublicGuide: true },
    select: {
      id: true,
      name: true,
      title: true,
      bio: true,
      avatarUrl: true,
    },
  });
}
