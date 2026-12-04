import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { calculateExperiencePrice, PricingValidationError } from "@/lib/pricing";

const calcSchema = z.object({
  experienceId: z.string().min(1),
  adultsCount: z.number().int().min(0).max(50),
  childrenCount: z.number().int().min(0).max(50).default(0),
  childAges: z.array(z.number().int().min(0).max(17)).optional(),
  travelDate: z.string().optional(),
  variantId: z.string().optional().nullable(),
  residencyTier: z.enum(["ZIMBABWEAN", "SADC", "INTERNATIONAL"]).optional().nullable(),
});

export async function POST(request: NextRequest) {
  try {
    const json = await request.json();
    const parsed = calcSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid pricing calculation request", issues: parsed.error.issues },
        { status: 400 }
      );
    }

    // Public-safe select: never include supplierNetCents, internalNotes, or pricingApprovalNotes
    const experience = await db.experience.findUnique({
      where: { id: parsed.data.experienceId },
      select: {
        id: true,
        title: true,
        priceCents: true,
        approvedSellingPriceCents: true,
        priceDisplayMode: true,
        statutoryFeeCents: true,
        compulsoryFeesConfirmed: true,
        minAge: true,
        maxAge: true,
        minGroupSize: true,
        maxCapacity: true,
        pricingModel: true,
        pricingApprovalStatus: true,
        verificationStatus: true,
        bookingMode: true,
        promoPriceCents: true,
        promoValidFrom: true,
        promoValidTo: true,
        rateValidFrom: true,
        rateValidTo: true,
        residencyPricing: true,
        ageBands: {
          orderBy: { minAge: "asc" },
          select: {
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
            priceCents: true,
            statutoryFeeCents: true,
            minParticipants: true,
            isDefault: true,
            isActive: true,
          },
        },
      },
    });

    if (!experience) {
      return NextResponse.json({ error: "Experience not found" }, { status: 404 });
    }

    const policySetting = await db.siteSetting.findUnique({
      where: { key: "commercial_policy" },
    });
    const depositPercent =
      typeof (policySetting?.value as { defaultDepositPercent?: number } | null)
        ?.defaultDepositPercent === "number"
        ? (policySetting?.value as { defaultDepositPercent: number }).defaultDepositPercent
        : 30;

    const calculation = calculateExperiencePrice(experience, {
      adultsCount: parsed.data.adultsCount,
      childrenCount: parsed.data.childrenCount,
      childAges: parsed.data.childAges,
      depositPercent,
      travelDate: parsed.data.travelDate,
      variantId: parsed.data.variantId,
      residencyTier: parsed.data.residencyTier,
    });

    return NextResponse.json(calculation);
  } catch (err) {
    if (err instanceof PricingValidationError) {
      return NextResponse.json({ error: err.message }, { status: 422 });
    }
    console.error("Pricing calculation error:", err);
    return NextResponse.json({ error: "Pricing calculation failed" }, { status: 500 });
  }
}
