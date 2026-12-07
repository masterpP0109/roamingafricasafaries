import { NextRequest, NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { PublishStatus, UserRole } from "@prisma/client";
import { z } from "zod";
import { requireStaffRole } from "@/lib/auth";
import {
  calculateCostingCore,
  type CostingLineItemInput,
  DEFAULT_INTERNAL_FX_RATES,
  PROFITABILITY_MODES,
  COMMISSION_MODES,
  ROUNDING_MODES,
} from "@/lib/costing-engine";
import { db } from "@/lib/db";

const saveCostingSchema = z.object({
  id: z.string().optional(),
  title: z.string().trim().min(2).max(200),
  mode: z
    .enum(["EXISTING_PACKAGE", "NEW_PACKAGE", "CUSTOM_ITINERARY", "QUICK_COSTING"])
    .default("CUSTOM_ITINERARY"),
  status: z.enum(["DRAFT", "INTERNAL_REVIEW", "PUBLISHED", "ARCHIVED"]).default("DRAFT"),
  journeyId: z.string().optional().nullable(),
  enquiryId: z.string().optional().nullable(),
  travellerName: z.string().trim().max(160).optional().nullable(),
  residencyBand: z
    .enum(["ALL", "ZIMBABWE_RESIDENT", "REGIONAL_SADC", "INTERNATIONAL"])
    .default("INTERNATIONAL"),
  adultsCount: z.number().int().min(1).max(50).default(2),
  childrenCount: z.number().int().min(0).max(50).default(0),
  childAges: z.array(z.number().int().min(0).max(17)).default([]),
  nightsCount: z.number().int().min(1).max(60).default(3),
  startDate: z.string().optional().nullable(),
  profitabilityMode: z.enum(PROFITABILITY_MODES).default("TARGET_MARGIN"),
  targetMarginBps: z.number().int().min(0).max(9500).default(2000),
  floorMarginBps: z.number().int().min(0).max(9000).default(1000),
  markupBps: z.number().int().min(0).max(50000).default(2500),
  fixedProfitCents: z.number().int().min(0).default(0),
  manualPriceCents: z.number().int().min(0).optional().nullable(),
  commissionMode: z.enum(COMMISSION_MODES).default("NONE"),
  commissionBps: z.number().int().min(0).max(5000).default(0),
  commissionFixedCents: z.number().int().min(0).default(0),
  paymentFeeBps: z.number().int().min(0).max(2000).default(350),
  contingencyBps: z.number().int().min(0).max(2500).default(200),
  roundingMode: z.enum(ROUNDING_MODES).default("NEAREST_5"),
  fxRates: z.record(z.string(), z.number().positive()).default(DEFAULT_INTERNAL_FX_RATES),
  lineItems: z.array(z.any()),
  internalNotes: z.string().max(2000).optional().nullable(),
  action: z
    .enum(["SAVE", "PUBLISH_TO_JOURNEY", "SAVE_NEW_JOURNEY_DRAFT"])
    .default("SAVE"),
});

export async function GET(request: NextRequest) {
  const auth = await requireStaffRole([
    UserRole.ADMIN,
    UserRole.FINANCE,
    UserRole.SPECIALIST,
  ]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const enquiryId = request.nextUrl.searchParams.get("fromEnquiry");
  const journeyId = request.nextUrl.searchParams.get("importJourney");

  if (enquiryId) {
    const enquiry = await db.enquiry.findUnique({ where: { id: enquiryId } });
    if (!enquiry) return NextResponse.json({ error: "Enquiry not found" }, { status: 404 });
    const experiences = await db.experience.findMany({
      where: { slug: { in: enquiry.selectedSlugs } },
      select: { slug: true, title: true, supplierNetCents: true, priceCents: true, operatorName: true },
    });
    const prefilledLines: CostingLineItemInput[] = experiences.map((e, i) => ({
      id: `enq-${i}-${e.slug}`,
      supplierName: e.operatorName || "Victoria Falls Operator",
      itemType: "ACTIVITY",
      title: e.title,
      pricingBasis: "PER_PERSON",
      currency: "USD",
      netRateCents: e.supplierNetCents ?? Math.round((e.priceCents ?? 10000) * 0.8),
      isVerified: false,
      isManual: true,
    }));
    return NextResponse.json({
      prefill: {
        title: `Enquiry ${enquiry.referenceCode} — ${enquiry.fullName}`,
        enquiryId: enquiry.id,
        travellerName: enquiry.fullName,
        adultsCount: enquiry.adultsCount,
        childrenCount: enquiry.childrenCount,
        childAges: enquiry.childAges,
        nightsCount: Math.max(1, (enquiry.durationDays ?? 3) - 1),
        startDate: enquiry.startDate ? enquiry.startDate.toISOString() : null,
        lineItems: prefilledLines,
      },
    });
  }

  if (journeyId) {
    const journey = await db.safariJourney.findUnique({
      where: { id: journeyId },
      include: {
        days: {
          orderBy: { dayNumber: "asc" },
          include: {
            items: {
              include: {
                experience: {
                  select: { slug: true, title: true, supplierNetCents: true, priceCents: true, operatorName: true },
                },
              },
            },
          },
        },
      },
    });
    if (!journey) return NextResponse.json({ error: "Safari Journey not found" }, { status: 404 });
    const lines: CostingLineItemInput[] = [];
    for (const day of journey.days) {
      for (const item of day.items) {
        if (!item.experience) continue;
        lines.push({
          id: `jrn-${day.dayNumber}-${item.id}`,
          supplierName: item.experience.operatorName || "Partner Operator",
          itemType: "ACTIVITY",
          title: item.experience.title,
          pricingBasis: "PER_PERSON",
          currency: "USD",
          netRateCents:
            item.experience.supplierNetCents ??
            Math.round((item.experience.priceCents ?? 10000) * 0.8),
          dayNumber: day.dayNumber,
          isVerified: Boolean(item.experience.supplierNetCents),
          isManual: !item.experience.supplierNetCents,
          isOptional: item.isOptional,
        });
      }
    }
    return NextResponse.json({
      prefill: {
        title: `Costing — ${journey.title}`,
        journeyId: journey.id,
        nightsCount: journey.durationNights,
        lineItems: lines,
      },
    });
  }

  const [costings, journeys] = await Promise.all([
    db.packageCosting.findMany({ orderBy: { updatedAt: "desc" } }),
    db.safariJourney.findMany({
      orderBy: { sortOrder: "asc" },
      select: {
        id: true,
        slug: true,
        title: true,
        durationDays: true,
        durationNights: true,
        indicativePriceCents: true,
        pricingReviewNeeded: true,
        status: true,
      },
    }),
  ]);

  return NextResponse.json({ costings, journeys });
}

export async function POST(request: NextRequest) {
  const auth = await requireStaffRole([
    UserRole.ADMIN,
    UserRole.FINANCE,
    UserRole.SPECIALIST,
  ]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const parsed = saveCostingSchema.safeParse(await request.json().catch(() => ({})));
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid costing payload", issues: parsed.error.issues },
      { status: 400 }
    );
  }

  const lineItems = parsed.data.lineItems as CostingLineItemInput[];
  const calc = calculateCostingCore({
    title: parsed.data.title,
    residencyBand: parsed.data.residencyBand,
    adultsCount: parsed.data.adultsCount,
    childrenCount: parsed.data.childrenCount,
    childAges: parsed.data.childAges,
    nightsCount: parsed.data.nightsCount,
    startDate: parsed.data.startDate,
    profitabilityMode: parsed.data.profitabilityMode,
    targetMarginBps: parsed.data.targetMarginBps,
    floorMarginBps: parsed.data.floorMarginBps,
    markupBps: parsed.data.markupBps,
    fixedProfitCents: parsed.data.fixedProfitCents,
    manualPriceCents: parsed.data.manualPriceCents,
    commissionMode: parsed.data.commissionMode,
    commissionBps: parsed.data.commissionBps,
    commissionFixedCents: parsed.data.commissionFixedCents,
    paymentFeeBps: parsed.data.paymentFeeBps,
    contingencyBps: parsed.data.contingencyBps,
    roundingMode: parsed.data.roundingMode,
    fxRates: parsed.data.fxRates,
    lineItems,
  });

  if (parsed.data.action === "PUBLISH_TO_JOURNEY") {
    if (auth.user.role !== UserRole.ADMIN && auth.user.role !== UserRole.FINANCE) {
      return NextResponse.json(
        { error: "Admin or Finance approval required to publish package pricing." },
        { status: 403 }
      );
    }
    if (!calc.ok || calc.warnings.length > 0) {
      return NextResponse.json(
        {
          error:
            "Cannot publish unverified/manual or blocking rates directly to live Safari Journey. Verify all supplier lines first.",
          blockingIssues: calc.blockingIssues,
          warnings: calc.warnings,
        },
        { status: 400 }
      );
    }
  }

  const code =
    parsed.data.id
      ? undefined
      : `RASC-${new Date().toISOString().slice(2, 10).replace(/-/g, "")}-${Math.floor(100 + Math.random() * 900)}`;

  const dataPayload = {
    title: parsed.data.title,
    mode: parsed.data.mode,
    status: parsed.data.status,
    journeyId: parsed.data.journeyId || null,
    enquiryId: parsed.data.enquiryId || null,
    travellerName: parsed.data.travellerName || null,
    residencyBand: parsed.data.residencyBand,
    adultsCount: parsed.data.adultsCount,
    childrenCount: parsed.data.childrenCount,
    childAges: parsed.data.childAges,
    nightsCount: parsed.data.nightsCount,
    startDate: parsed.data.startDate ? new Date(parsed.data.startDate) : null,
    profitabilityMode: parsed.data.profitabilityMode,
    targetMarginBps: parsed.data.targetMarginBps,
    floorMarginBps: parsed.data.floorMarginBps,
    markupBps: parsed.data.markupBps,
    fixedProfitCents: parsed.data.fixedProfitCents,
    manualPriceCents: parsed.data.manualPriceCents ?? null,
    commissionMode: parsed.data.commissionMode,
    commissionBps: parsed.data.commissionBps,
    commissionFixedCents: parsed.data.commissionFixedCents,
    paymentFeeBps: parsed.data.paymentFeeBps,
    contingencyBps: parsed.data.contingencyBps,
    roundingMode: parsed.data.roundingMode,
    fxRates: parsed.data.fxRates as object,
    lineItems: lineItems as object[],
    computedSnapshot: calc as unknown as object,
    totalNetCostCents: calc.totalNetCostCents,
    totalSellingPriceCents: calc.totalSellingPriceCents,
    perPersonPriceCents: calc.perPersonPriceCents,
    netProfitCents: calc.netProfitCents,
    marginBps: calc.marginBps,
    pricingReviewNeeded: false,
    internalNotes: parsed.data.internalNotes || null,
  };

  const saved = parsed.data.id
    ? await db.packageCosting.update({
        where: { id: parsed.data.id },
        data: dataPayload,
      })
    : await db.packageCosting.create({
        data: {
          code: code!,
          ...dataPayload,
          createdById: auth.user.id,
        },
      });

  if (parsed.data.action === "PUBLISH_TO_JOURNEY" && parsed.data.journeyId) {
    await db.safariJourney.update({
      where: { id: parsed.data.journeyId },
      data: {
        indicativePriceCents: calc.perPersonPriceCents,
        internalCostCents: calc.totalNetCostCents,
        targetMarginBps: calc.marginBps,
        pricingReviewNeeded: false,
        pricingReviewReason: null,
      },
    });
    revalidateTag("journeys", { expire: 0 });
  } else if (parsed.data.action === "SAVE_NEW_JOURNEY_DRAFT") {
    const cleanTitle = parsed.data.title.replace(/^Costing\s*[-—]\s*/i, "").trim() || "New Safari Package";
    const slug = `${cleanTitle.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Date.now().toString().slice(-4)}`;
    const draftJourney = await db.safariJourney.create({
      data: {
        slug,
        title: cleanTitle,
        subtitle: `${parsed.data.nightsCount + 1}-Day Tailor-Made Victoria Falls Package`,
        durationDays: parsed.data.nightsCount + 1,
        durationNights: parsed.data.nightsCount,
        travelStyle: "Tailor-Made Private Safari",
        suitableFor: ["Couples", "Families", "Small Groups"],
        startLocation: "Victoria Falls, Zimbabwe",
        endLocation: "Victoria Falls, Zimbabwe",
        overview: `${cleanTitle} combining verified Victoria Falls experiences and stays.`,
        highlights: lineItems.filter((l) => !l.isOptional).slice(0, 5).map((l) => l.title),
        routeOverview: "Victoria Falls · Zambezi National Park",
        inclusions: lineItems.filter((l) => !l.isOptional).map((l) => l.title),
        exclusions: ["Flights, visas, and travel insurance"],
        seasonalNotes: "Operates year-round subject to seasonal river conditions.",
        indicativePriceCents: calc.perPersonPriceCents,
        internalCostCents: calc.totalNetCostCents,
        targetMarginBps: calc.marginBps,
        pricingNote: `Indicative package from $${Math.round(calc.perPersonPriceCents / 100)} per person (based on ${parsed.data.adultsCount} adults).`,
        bookingConditions: "Final confirmation subject to supplier availability.",
        motivations: ["wildlife", "luxury"],
        featuredImage: "/images/water-zambezi-sunset.jpg",
        galleryImages: ["/images/water-zambezi-sunset.jpg"],
        relatedSlugs: [],
        status: PublishStatus.DRAFT,
      },
    });
    await db.packageCosting.update({
      where: { id: saved.id },
      data: { journeyId: draftJourney.id },
    });
  }

  await db.costingAuditLog.create({
    data: {
      actorId: auth.user.id,
      actorEmail: auth.user.email,
      entityType: "PackageCosting",
      entityId: saved.id,
      action: parsed.data.action,
      diff: {
        totalNetCostCents: calc.totalNetCostCents,
        totalSellingPriceCents: calc.totalSellingPriceCents,
        marginBps: calc.marginBps,
      },
    },
  });

  return NextResponse.json({ costing: saved, calc });
}

export async function DELETE(request: NextRequest) {
  const auth = await requireStaffRole([UserRole.ADMIN, UserRole.FINANCE]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  const id = request.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Costing id required" }, { status: 400 });

  await db.packageCosting.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
