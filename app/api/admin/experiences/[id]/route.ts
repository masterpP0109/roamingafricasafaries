import { NextRequest, NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { z } from "zod";
import {
  ActivityIntensity,
  BookingMode,
  ExperienceCategory,
  PriceDisplayMode,
  PricingApprovalStatus,
  PricingModel,
  PublishStatus,
  UserRole,
  VerificationStatus,
} from "@prisma/client";
import { canAccessFinance, requireStaffRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { calculateJourneyPackageTotals, isRateExpired } from "@/lib/pricing";

const residencyItemSchema = z.object({
  tier: z.enum(["ZIMBABWEAN", "SADC", "INTERNATIONAL"]),
  label: z.string().min(1).max(120),
  feeCents: z.number().int().min(0),
  confirmed: z.boolean().default(false),
  note: z.string().max(400).default(""),
});

const ageBandSchema = z.object({
  label: z.string().min(1).max(120),
  minAge: z.number().int().min(0).max(17),
  maxAge: z.number().int().min(0).max(17),
  percentOfAdult: z.number().int().min(0).max(100).default(100),
  fixedPriceCents: z.number().int().min(0).nullable().optional(),
  requiresConfirmation: z.boolean().default(true),
  note: z.string().max(400).nullable().optional(),
});

const timelineStepSchema = z.object({
  time: z.string().trim().max(80).default(""),
  title: z.string().trim().min(1).max(160),
  description: z.string().trim().max(800).default(""),
});

const faqItemSchema = z.object({
  question: z.string().trim().min(2).max(240),
  answer: z.string().trim().min(2).max(1500),
});

const patchExpSchema = z.object({
  title: z.string().min(2).max(150).optional(),
  subtitle: z.string().min(2).max(240).optional(),
  category: z.nativeEnum(ExperienceCategory).optional(),
  destinationId: z.string().min(1).optional(),
  intensity: z.nativeEnum(ActivityIntensity).optional(),
  shortDescription: z.string().min(5).optional(),
  overview: z.string().min(5).optional(),
  whySpecial: z.string().min(5).optional(),
  durationLabel: z.string().min(2).max(120).optional(),
  departureSchedule: z.string().min(2).max(240).optional(),
  seasonalAvailability: z.string().min(2).max(240).optional(),
  highlights: z.array(z.string()).optional(),
  inclusions: z.array(z.string()).optional(),
  exclusions: z.array(z.string()).optional(),
  practicalInfo: z.string().min(2).optional(),
  isFeatured: z.boolean().optional(),
  sortOrder: z.number().int().min(0).optional(),
  supplierId: z.string().nullable().optional(),
  operatorName: z.string().trim().max(160).nullable().optional(),
  supplierProductCode: z.string().trim().max(120).nullable().optional(),
  sourceUrl: z.string().trim().max(300).nullable().optional(),
  currency: z.string().trim().min(3).max(6).optional(),
  priceCents: z.number().int().min(0).nullable().optional(),
  rackRateCents: z.number().int().min(0).nullable().optional(),
  approvedSellingPriceCents: z.number().int().min(0).nullable().optional(),
  priceDisplayMode: z.nativeEnum(PriceDisplayMode).optional(),
  priceRangeMaxCents: z.number().int().min(0).nullable().optional(),
  pricingModel: z.nativeEnum(PricingModel).optional(),
  minGroupSize: z.number().int().min(1).max(100).optional(),
  supplierNetCents: z.number().int().min(0).nullable().optional(),
  statutoryFeeCents: z.number().int().min(0).optional(),
  compulsoryFeesConfirmed: z.boolean().optional(),
  feeBreakdownNote: z.string().trim().max(800).nullable().optional(),
  optionalChargesNote: z.string().trim().max(800).nullable().optional(),
  pricingNote: z.string().trim().max(800).nullable().optional(),
  residencyPricing: z.array(residencyItemSchema).nullable().optional(),
  promoPriceCents: z.number().int().min(0).nullable().optional(),
  promoValidFrom: z.string().datetime().nullable().optional(),
  promoValidTo: z.string().datetime().nullable().optional(),
  promoLabel: z.string().trim().max(240).nullable().optional(),
  rateValidFrom: z.string().datetime().nullable().optional(),
  rateValidTo: z.string().datetime().nullable().optional(),
  pricingApprovalStatus: z.nativeEnum(PricingApprovalStatus).optional(),
  pricingApprovalNotes: z.string().trim().max(1000).nullable().optional(),
  bookingMode: z.nativeEnum(BookingMode).optional(),
  status: z.nativeEnum(PublishStatus).optional(),
  minAge: z.number().int().min(0).optional(),
  maxAge: z.number().int().min(0).max(120).nullable().optional(),
  maxCapacity: z.number().int().min(1).max(500).optional(),
  familySuitable: z.boolean().optional(),
  accessibleFriendly: z.boolean().optional(),
  motivations: z.array(z.string()).optional(),
  timeline: z.array(timelineStepSchema).optional(),
  faqs: z.array(faqItemSchema).optional(),
  featuredImage: z.string().trim().optional(),
  galleryImages: z.array(z.string()).optional(),
  verificationStatus: z.nativeEnum(VerificationStatus).optional(),
  internalNotes: z.string().trim().max(2000).nullable().optional(),
  seoTitle: z.string().trim().max(160).nullable().optional(),
  seoDescription: z.string().trim().max(320).nullable().optional(),
  ogTitle: z.string().trim().max(160).nullable().optional(),
  ogDescription: z.string().trim().max(320).nullable().optional(),
  ogImage: z.string().trim().max(300).nullable().optional(),
  ageBands: z.array(ageBandSchema).optional(),
});

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireStaffRole([UserRole.ADMIN, UserRole.EDITOR, UserRole.FINANCE]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { id } = await context.params;
  const existing = await db.experience.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Experience not found" }, { status: 404 });
  }

  const json = await request.json();
  const parsed = patchExpSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid update payload", issues: parsed.error.issues },
      { status: 400 }
    );
  }

  const { ageBands, ...rawData } = parsed.data;
  const data = { ...rawData };
  const isFinance = canAccessFinance(auth.user.role);
  if (!isFinance) {
    delete data.supplierNetCents;
    delete data.pricingApprovalNotes;
  }

  // Enforce strict checkout gating before enabling INSTANT mode
  const nextBookingMode = data.bookingMode ?? existing.bookingMode;
  const nextApprovalStatus = data.pricingApprovalStatus ?? existing.pricingApprovalStatus;
  const nextFeesConfirmed =
    data.compulsoryFeesConfirmed ?? existing.compulsoryFeesConfirmed;
  const nextSellingPrice =
    data.approvedSellingPriceCents !== undefined
      ? data.approvedSellingPriceCents
      : existing.approvedSellingPriceCents;
  const nextDisplayMode = data.priceDisplayMode ?? existing.priceDisplayMode;
  const nextRateValidFrom =
    data.rateValidFrom !== undefined
      ? data.rateValidFrom
        ? new Date(data.rateValidFrom)
        : null
      : existing.rateValidFrom;
  const nextRateValidTo =
    data.rateValidTo !== undefined
      ? data.rateValidTo
        ? new Date(data.rateValidTo)
        : null
      : existing.rateValidTo;

  if (nextBookingMode === BookingMode.INSTANT) {
    if (
      nextApprovalStatus !== PricingApprovalStatus.APPROVED ||
      !nextFeesConfirmed ||
      !nextSellingPrice ||
      nextSellingPrice <= 0 ||
      nextDisplayMode === PriceDisplayMode.ON_REQUEST ||
      nextDisplayMode === PriceDisplayMode.RANGE ||
      isRateExpired(nextRateValidFrom, nextRateValidTo, null)
    ) {
      return NextResponse.json(
        {
          error:
            "Cannot enable INSTANT automated checkout until pricing is APPROVED, compulsory fees are confirmed, an approved selling price > $0 is set (fixed/from), and rate validity has not expired.",
        },
        { status: 409 }
      );
    }
  }

  const updatePayload: Record<string, unknown> = {
    ...data,
    ...(data.promoValidFrom !== undefined
      ? { promoValidFrom: data.promoValidFrom ? new Date(data.promoValidFrom) : null }
      : {}),
    ...(data.promoValidTo !== undefined
      ? { promoValidTo: data.promoValidTo ? new Date(data.promoValidTo) : null }
      : {}),
    ...(data.rateValidFrom !== undefined
      ? { rateValidFrom: data.rateValidFrom ? new Date(data.rateValidFrom) : null }
      : {}),
    ...(data.rateValidTo !== undefined
      ? { rateValidTo: data.rateValidTo ? new Date(data.rateValidTo) : null }
      : {}),
    ...(data.residencyPricing !== undefined
      ? { residencyPricing: data.residencyPricing ?? undefined }
      : {}),
    ...(data.verificationStatus === VerificationStatus.VERIFIED
      ? { verifiedAt: new Date() }
      : {}),
    ...(data.priceCents !== undefined ||
    data.approvedSellingPriceCents !== undefined ||
    data.rackRateCents !== undefined
      ? { pricingVerifiedAt: new Date() }
      : {}),
    ...(data.pricingApprovalStatus === PricingApprovalStatus.APPROVED
      ? {
          pricingApprovedAt: new Date(),
          pricingApprovedBy: auth.user.email,
        }
      : data.pricingApprovalStatus
        ? {
            pricingApprovedAt: null,
            pricingApprovedBy: null,
          }
        : {}),
  };

  // Sync priceCents to approvedSellingPriceCents when approved & selling price provided
  if (
    nextApprovalStatus === PricingApprovalStatus.APPROVED &&
    typeof nextSellingPrice === "number" &&
    nextSellingPrice > 0 &&
    data.priceCents === undefined
  ) {
    updatePayload.priceCents = nextSellingPrice;
  }

  const updated = await db.$transaction(async (tx) => {
    const exp = await tx.experience.update({
      where: { id },
      data: updatePayload,
    });

    if (Array.isArray(ageBands)) {
      await tx.ageBand.deleteMany({ where: { experienceId: id } });
      if (ageBands.length > 0) {
        await tx.ageBand.createMany({
          data: ageBands.map((b) => ({
            experienceId: id,
            label: b.label,
            minAge: b.minAge,
            maxAge: b.maxAge,
            percentOfAdult: b.percentOfAdult,
            fixedPriceCents: b.fixedPriceCents ?? null,
            requiresConfirmation: b.requiresConfirmation,
            note: b.note ?? null,
          })),
        });
      }
    }

    return exp;
  });

  // Recalculate affected SafariJourneys whose itinerary items reference this experience
  const affectedJourneys = await db.safariJourney.findMany({
    where: {
      days: {
        some: {
          items: {
            some: { experienceId: id },
          },
        },
      },
    },
    include: {
      days: {
        include: {
          items: {
            include: {
              experience: {
                select: {
                  slug: true,
                  title: true,
                  priceCents: true,
                  approvedSellingPriceCents: true,
                  pricingApprovalStatus: true,
                  statutoryFeeCents: true,
                  compulsoryFeesConfirmed: true,
                },
              },
            },
          },
        },
      },
    },
  });

  for (const journey of affectedJourneys) {
    const components = journey.days.flatMap((day) =>
      day.items
        .filter((item) => item.experience)
        .map((item) => ({
          slug: item.experience!.slug,
          title: item.experience!.title,
          priceCents: item.experience!.priceCents,
          approvedSellingPriceCents: item.experience!.approvedSellingPriceCents,
          pricingApprovalStatus: item.experience!.pricingApprovalStatus,
          statutoryFeeCents: item.experience!.statutoryFeeCents,
          compulsoryFeesConfirmed: item.experience!.compulsoryFeesConfirmed,
          isOptional: item.isOptional,
        }))
    );
    const recalc = calculateJourneyPackageTotals(components);
    await db.safariJourney.update({
      where: { id: journey.id },
      data: { indicativePriceCents: recalc.indicativePackageTotalCents },
    });
  }

  await db.$transaction([
    db.contentRevision.create({
      data: {
        entityType: "Experience",
        entityId: updated.id,
        snapshot: updated as object,
        changedBy: auth.user.id,
        note: "Updated pricing & details via Admin CMS",
      },
    }),
    db.auditLog.create({
      data: {
        actorId: auth.user.id,
        actorEmail: auth.user.email,
        action:
          data.pricingApprovalStatus === PricingApprovalStatus.APPROVED
            ? "EXPERIENCE_PRICING_APPROVED"
            : "EXPERIENCE_UPDATED",
        entityType: "Experience",
        entityId: updated.id,
        details: data as object,
      },
    }),
  ]);

  revalidateTag("experiences", { expire: 0 });
  revalidateTag(`experience-${updated.slug}`, { expire: 0 });
  revalidateTag("site-cms", { expire: 0 });
  if (affectedJourneys.length > 0) {
    revalidateTag("journeys", { expire: 0 });
    for (const j of affectedJourneys) {
      revalidateTag(`journey-${j.slug}`, { expire: 0 });
    }
  }

  return NextResponse.json({
    experience: isFinance
      ? updated
      : {
          ...updated,
          supplierNetCents: undefined,
          internalNotes: undefined,
          pricingApprovalNotes: undefined,
        },
  });
}

export async function POST(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireStaffRole([UserRole.ADMIN, UserRole.EDITOR]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { id } = await context.params;
  const source = await db.experience.findUnique({
    where: { id },
    include: { ageBands: true },
  });
  if (!source) {
    return NextResponse.json({ error: "Experience not found" }, { status: 404 });
  }

  const suffix = Date.now().toString(36).slice(-4);
  const copy = await db.experience.create({
    data: {
      slug: `${source.slug}-copy-${suffix}`,
      title: `${source.title} (Copy)`,
      subtitle: source.subtitle,
      category: source.category,
      destinationId: source.destinationId,
      supplierId: source.supplierId,
      supplierRef: source.supplierRef,
      supplierProductCode: source.supplierProductCode,
      shortDescription: source.shortDescription,
      overview: source.overview,
      whySpecial: source.whySpecial,
      durationLabel: source.durationLabel,
      durationHours: source.durationHours,
      priceCents: source.priceCents,
      rackRateCents: source.rackRateCents,
      approvedSellingPriceCents: source.approvedSellingPriceCents,
      priceDisplayMode: source.priceDisplayMode,
      priceRangeMaxCents: source.priceRangeMaxCents,
      currency: source.currency,
      pricingModel: source.pricingModel,
      pricingNote: source.pricingNote,
      supplierNetCents: source.supplierNetCents,
      statutoryFeeCents: source.statutoryFeeCents,
      compulsoryFeesConfirmed: source.compulsoryFeesConfirmed,
      feeBreakdownNote: source.feeBreakdownNote,
      optionalChargesNote: source.optionalChargesNote,
      residencyPricing: source.residencyPricing ?? undefined,
      rateValidFrom: source.rateValidFrom,
      rateValidTo: source.rateValidTo,
      pricingApprovalStatus: PricingApprovalStatus.PENDING_APPROVAL,
      bookingMode: BookingMode.ASSISTED,
      intensity: source.intensity,
      familySuitable: source.familySuitable,
      accessibleFriendly: source.accessibleFriendly,
      minAge: source.minAge,
      maxAge: source.maxAge,
      minGroupSize: source.minGroupSize,
      maxCapacity: source.maxCapacity,
      departureSchedule: source.departureSchedule,
      seasonalAvailability: source.seasonalAvailability,
      highlights: source.highlights,
      timeline: (source.timeline ?? []) as object,
      inclusions: source.inclusions,
      exclusions: source.exclusions,
      practicalInfo: source.practicalInfo,
      faqs: (source.faqs ?? []) as object,
      motivations: source.motivations,
      featuredImage: source.featuredImage,
      galleryImages: source.galleryImages,
      relatedSlugs: source.relatedSlugs,
      seoTitle: source.seoTitle,
      seoDescription: source.seoDescription,
      ogTitle: source.ogTitle,
      ogDescription: source.ogDescription,
      ogImage: source.ogImage,
      operatorName: source.operatorName,
      sourceUrl: source.sourceUrl,
      verificationStatus: VerificationStatus.NEEDS_OPERATOR_CONFIRMATION,
      internalNotes: source.internalNotes,
      status: PublishStatus.DRAFT,
      isFeatured: false,
      sortOrder: source.sortOrder + 1,
      ageBands:
        source.ageBands.length > 0
          ? {
              create: source.ageBands.map((b) => ({
                label: b.label,
                minAge: b.minAge,
                maxAge: b.maxAge,
                percentOfAdult: b.percentOfAdult,
                fixedPriceCents: b.fixedPriceCents,
                requiresConfirmation: b.requiresConfirmation,
                note: b.note,
              })),
            }
          : undefined,
    },
  });

  await db.auditLog.create({
    data: {
      actorId: auth.user.id,
      actorEmail: auth.user.email,
      action: "EXPERIENCE_DUPLICATED",
      entityType: "Experience",
      entityId: copy.id,
      details: { sourceId: id, slug: copy.slug },
    },
  });

  revalidateTag("experiences", { expire: 0 });
  revalidateTag("site-cms", { expire: 0 });
  return NextResponse.json({ experience: copy }, { status: 201 });
}
