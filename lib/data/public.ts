import { cacheLife, cacheTag } from "next/cache";
import { PublishStatus } from "@prisma/client";
import { db } from "@/lib/db";

export async function getCachedPricingReferenceIso(): Promise<string> {
  "use cache";
  cacheLife("minutes");
  cacheTag("experiences");
  return new Date().toISOString();
}

export async function getPublishedDestinations() {
  "use cache";
  cacheLife("minutes");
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
  cacheLife("minutes");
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
          approvedSellingPriceCents: true,
          priceDisplayMode: true,
          priceRangeMaxCents: true,
          pricingModel: true,
          statutoryFeeCents: true,
          compulsoryFeesConfirmed: true,
          promoPriceCents: true,
          promoValidFrom: true,
          promoValidTo: true,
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
      accommodations: {
        where: { status: PublishStatus.PUBLISHED },
        orderBy: { sortOrder: "asc" },
        select: {
          id: true,
          slug: true,
          name: true,
          style: true,
          tagline: true,
          locationLabel: true,
          starRatingLabel: true,
          description: true,
          startingPriceCents: true,
          priceUnitLabel: true,
          priceGuideNote: true,
          featuredImage: true,
          amenities: true,
          _count: { select: { rooms: true } },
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
  cacheLife("minutes");
  cacheTag("experiences");

  // Explicitly select only public-safe columns (never supplierNetCents, internalNotes, or pricingApprovalNotes)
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
      approvedSellingPriceCents: true,
      priceDisplayMode: true,
      priceRangeMaxCents: true,
      currency: true,
      pricingModel: true,
      pricingNote: true,
      statutoryFeeCents: true,
      compulsoryFeesConfirmed: true,
      feeBreakdownNote: true,
      optionalChargesNote: true,
      promoPriceCents: true,
      promoValidFrom: true,
      promoValidTo: true,
      promoLabel: true,
      rateValidFrom: true,
      rateValidTo: true,
      pricingApprovalStatus: true,
      bookingMode: true,
      intensity: true,
      familySuitable: true,
      accessibleFriendly: true,
      minAge: true,
      maxAge: true,
      minGroupSize: true,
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
  cacheLife("minutes");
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
      rackRateCents: true,
      approvedSellingPriceCents: true,
      priceDisplayMode: true,
      priceRangeMaxCents: true,
      currency: true,
      pricingModel: true,
      pricingNote: true,
      statutoryFeeCents: true,
      compulsoryFeesConfirmed: true,
      feeBreakdownNote: true,
      optionalChargesNote: true,
      residencyPricing: true,
      promoPriceCents: true,
      promoValidFrom: true,
      promoValidTo: true,
      promoLabel: true,
      rateValidFrom: true,
      rateValidTo: true,
      pricingVerifiedAt: true,
      pricingApprovalStatus: true,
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
      operatorName: true,
      sourceUrl: true,
      verificationStatus: true,
      seoTitle: true,
      seoDescription: true,
      ogTitle: true,
      ogDescription: true,
      ogImage: true,
      ageBands: {
        orderBy: { minAge: "asc" },
        select: {
          id: true,
          label: true,
          minAge: true,
          maxAge: true,
          percentOfAdult: true,
          fixedPriceCents: true,
          requiresConfirmation: true,
          note: true,
        },
      },
      variants: {
        where: { isActive: true },
        orderBy: { sortOrder: "asc" },
        select: {
          id: true,
          name: true,
          description: true,
          durationLabel: true,
          priceCents: true,
          statutoryFeeCents: true,
          minParticipants: true,
          isDefault: true,
          isActive: true,
        },
      },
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
  cacheLife("minutes");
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
  cacheLife("minutes");
  cacheTag("journeys", `journey-${slug}`);

  return db.safariJourney.findFirst({
    where: { slug, status: PublishStatus.PUBLISHED },
    select: {
      id: true,
      slug: true,
      title: true,
      subtitle: true,
      durationDays: true,
      durationNights: true,
      travelStyle: true,
      suitableFor: true,
      startLocation: true,
      endLocation: true,
      overview: true,
      highlights: true,
      routeOverview: true,
      inclusions: true,
      exclusions: true,
      seasonalNotes: true,
      indicativePriceCents: true,
      pricingNote: true,
      isIndicativeOnly: true,
      bookingConditions: true,
      faqs: true,
      motivations: true,
      featuredImage: true,
      galleryImages: true,
      relatedSlugs: true,
      seoTitle: true,
      seoDescription: true,
      ogTitle: true,
      ogDescription: true,
      ogImage: true,
      destinations: {
        orderBy: { sortOrder: "asc" },
        select: {
          destination: {
            select: { id: true, slug: true, name: true, country: true },
          },
        },
      },
      days: {
        orderBy: { dayNumber: "asc" },
        select: {
          id: true,
          dayNumber: true,
          title: true,
          destinationName: true,
          editorialDescription: true,
          morningActivities: true,
          afternoonActivities: true,
          eveningActivities: true,
          accommodationNote: true,
          meals: true,
          transport: true,
          estimatedTravelDuration: true,
          imageUrl: true,
          practicalNotes: true,
          items: {
            orderBy: { sortOrder: "asc" },
            select: {
              id: true,
              title: true,
              isOptional: true,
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

export async function getPublishedJournalArticles() {
  "use cache";
  cacheLife("minutes");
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
  cacheLife("minutes");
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
  cacheLife("minutes");
  cacheTag("reviews");

  return db.review.findMany({
    where: { status: PublishStatus.PUBLISHED, isVerified: true },
    orderBy: { publishedAt: "desc" },
    take: 6,
  });
}

export async function getPublicGuides() {
  "use cache";
  cacheLife("minutes");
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

export async function getPublishedAccommodations() {
  "use cache";
  cacheLife("minutes");
  cacheTag("accommodations");

  return db.accommodation.findMany({
    where: { status: PublishStatus.PUBLISHED },
    orderBy: { sortOrder: "asc" },
    select: {
      id: true,
      slug: true,
      name: true,
      style: true,
      tagline: true,
      locationLabel: true,
      starRatingLabel: true,
      description: true,
      startingPriceCents: true,
      priceUnitLabel: true,
      priceSourceUrl: true,
      priceGuideNote: true,
      amenities: true,
      featuredImage: true,
      isFeatured: true,
      destination: {
        select: { id: true, slug: true, name: true, country: true },
      },
      _count: { select: { rooms: true } },
    },
  });
}

export async function getAccommodationBySlug(slug: string) {
  "use cache";
  cacheLife("minutes");
  cacheTag("accommodations", `accommodation-${slug}`);

  return db.accommodation.findFirst({
    where: { slug, status: PublishStatus.PUBLISHED },
    select: {
      id: true,
      slug: true,
      name: true,
      style: true,
      tagline: true,
      locationLabel: true,
      starRatingLabel: true,
      description: true,
      startingPriceCents: true,
      priceUnitLabel: true,
      priceSourceUrl: true,
      priceGuideNote: true,
      facilities: true,
      diningSummary: true,
      amenities: true,
      nearbyAttractions: true,
      checkInOutPolicy: true,
      cancellationPolicy: true,
      featuredImage: true,
      galleryImages: true,
      operatorName: true,
      sourceUrl: true,
      verificationStatus: true,
      seoTitle: true,
      seoDescription: true,
      ogTitle: true,
      ogDescription: true,
      ogImage: true,
      destination: {
        select: { id: true, slug: true, name: true, country: true },
      },
      rooms: {
        where: { isAvailable: true },
        orderBy: { sortOrder: "asc" },
        select: {
          id: true,
          slug: true,
          name: true,
          categoryLabel: true,
          description: true,
          bedConfiguration: true,
          maxOccupancy: true,
          occupancyNote: true,
          roomSizeNote: true,
          amenities: true,
          featuredImage: true,
          galleryImages: true,
          priceCents: true,
          indicativePriceNote: true,
        },
      },
    },
  });
}

export async function getPublishedGalleryAssets() {
  "use cache";
  cacheLife("minutes");
  cacheTag("gallery");

  return db.mediaAsset.findMany({
    where: { isPublished: true },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    select: {
      id: true,
      url: true,
      title: true,
      altText: true,
      caption: true,
      category: true,
      mediaType: true,
      destinationSlug: true,
      experienceSlug: true,
      accommodationSlug: true,
      isFeatured: true,
    },
  });
}
