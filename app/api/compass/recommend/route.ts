import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getPublishedExperiences, getPublishedJourneys } from "@/lib/data/public";
import { recommendFromCompass } from "@/lib/recommendations";

const compassSchema = z.object({
  motivation: z.string().optional(),
  travellerType: z.string().optional(),
  intensity: z.enum(["RELAXED", "MODERATE", "ADVENTUROUS", "ANY"]).optional(),
  category: z.enum(["AIR", "LAND", "WATER", "ANY"]).optional(),
  destinationSlug: z.string().optional(),
  durationDays: z.number().int().min(1).max(30).optional(),
  familyWithChildren: z.boolean().optional(),
  youngestChildAge: z.number().int().min(0).max(17).nullable().optional(),
  requiresAccessible: z.boolean().optional(),
  maxBudgetPerPersonCents: z.number().int().min(0).nullable().optional(),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = compassSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid Compass criteria", issues: parsed.error.issues },
        { status: 400 }
      );
    }

    const [experiences, journeys] = await Promise.all([
      getPublishedExperiences(),
      getPublishedJourneys(),
    ]);

    const result = recommendFromCompass(
      parsed.data,
      experiences.map((e) => ({
        id: e.id,
        slug: e.slug,
        title: e.title,
        subtitle: e.subtitle,
        category: e.category,
        destinationSlug: e.destination.slug,
        destinationName: e.destination.name,
        durationLabel: e.durationLabel,
        durationHours: e.durationHours,
        priceCents: e.priceCents,
        approvedSellingPriceCents: e.approvedSellingPriceCents,
        priceDisplayMode: e.priceDisplayMode,
        priceRangeMaxCents: e.priceRangeMaxCents,
        pricingModel: e.pricingModel,
        statutoryFeeCents: e.statutoryFeeCents,
        compulsoryFeesConfirmed: e.compulsoryFeesConfirmed,
        promoPriceCents: e.promoPriceCents,
        promoValidFrom: e.promoValidFrom,
        promoValidTo: e.promoValidTo,
        intensity: e.intensity,
        familySuitable: e.familySuitable,
        accessibleFriendly: e.accessibleFriendly,
        minAge: e.minAge,
        maxAge: e.maxAge,
        motivations: e.motivations,
        featuredImage: e.featuredImage,
        shortDescription: e.shortDescription,
      })),
      journeys.map((j) => {
        const minAges = j.days.flatMap((d) =>
          d.items.map((it) => it.experience?.minAge ?? 0)
        );
        return {
          id: j.id,
          slug: j.slug,
          title: j.title,
          subtitle: j.subtitle,
          durationDays: j.durationDays,
          durationNights: j.durationNights,
          travelStyle: j.travelStyle,
          indicativePriceCents: j.indicativePriceCents,
          motivations: j.motivations,
          featuredImage: j.featuredImage,
          destinationSlugs: j.destinations.map((d) => d.destination.slug),
          minAgeRequired: minAges.length > 0 ? Math.max(...minAges) : 0,
        };
      })
    );

    return NextResponse.json({
      ...result,
      referenceIso: new Date().toISOString(),
    });
  } catch (err) {
    console.error("Compass error:", err);
    return NextResponse.json({ error: "Unable to run Compass matching" }, { status: 500 });
  }
}
