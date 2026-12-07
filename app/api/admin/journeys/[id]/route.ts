import { NextRequest, NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { z } from "zod";
import { PublishStatus, UserRole } from "@prisma/client";
import { requireStaffRole } from "@/lib/auth";
import { db } from "@/lib/db";

const faqItemSchema = z.object({
  question: z.string().trim().min(2).max(240),
  answer: z.string().trim().min(2).max(1500),
});

const itineraryDaySchema = z.object({
  dayNumber: z.number().int().min(1).max(60),
  title: z.string().trim().min(2).max(200),
  destinationName: z.string().trim().min(1).max(160),
  editorialDescription: z.string().trim().default(""),
  morningActivities: z.string().trim().default(""),
  afternoonActivities: z.string().trim().default(""),
  eveningActivities: z.string().trim().default(""),
  accommodationNote: z.string().trim().default(""),
  meals: z.string().trim().default(""),
  transport: z.string().trim().default(""),
  estimatedTravelDuration: z.string().trim().default(""),
  imageUrl: z.string().trim().max(300).nullable().optional(),
  practicalNotes: z.string().trim().max(1000).nullable().optional(),
});

const patchJourneySchema = z.object({
  title: z.string().trim().min(3).max(180).optional(),
  subtitle: z.string().trim().min(3).max(240).optional(),
  durationDays: z.number().int().min(1).max(60).optional(),
  durationNights: z.number().int().min(0).max(59).optional(),
  travelStyle: z.string().trim().min(2).max(120).optional(),
  suitableFor: z.array(z.string()).optional(),
  motivations: z.array(z.string()).optional(),
  startLocation: z.string().trim().min(2).max(160).optional(),
  endLocation: z.string().trim().min(2).max(160).optional(),
  overview: z.string().trim().min(10).optional(),
  routeOverview: z.string().trim().min(2).optional(),
  highlights: z.array(z.string()).optional(),
  inclusions: z.array(z.string()).optional(),
  exclusions: z.array(z.string()).optional(),
  seasonalNotes: z.string().trim().optional(),
  pricingNote: z.string().trim().optional(),
  indicativePriceCents: z.number().int().min(0).nullable().optional(),
  isIndicativeOnly: z.boolean().optional(),
  bookingConditions: z.string().trim().optional(),
  faqs: z.array(faqItemSchema).optional(),
  featuredImage: z.string().trim().optional(),
  galleryImages: z.array(z.string()).optional(),
  seoTitle: z.string().trim().max(160).optional().nullable(),
  seoDescription: z.string().trim().max(320).optional().nullable(),
  ogTitle: z.string().trim().max(160).optional().nullable(),
  ogDescription: z.string().trim().max(320).optional().nullable(),
  ogImage: z.string().trim().max(300).optional().nullable(),
  days: z.array(itineraryDaySchema).optional(),
  status: z.nativeEnum(PublishStatus).optional(),
  isFeatured: z.boolean().optional(),
  sortOrder: z.number().int().optional(),
});

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireStaffRole([UserRole.ADMIN, UserRole.EDITOR]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { id } = await params;
  const json = await request.json();
  const parsed = patchJourneySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid journey update", issues: parsed.error.issues },
      { status: 400 }
    );
  }

  const { days, ...journeyFields } = parsed.data;

  const updated = await db.$transaction(async (tx) => {
    await tx.safariJourney.update({
      where: { id },
      data: journeyFields,
    });

    if (Array.isArray(days)) {
      await tx.itineraryDay.deleteMany({ where: { journeyId: id } });
      if (days.length > 0) {
        await tx.itineraryDay.createMany({
          data: days
            .slice()
            .sort((a, b) => a.dayNumber - b.dayNumber)
            .map((d, idx) => ({
              journeyId: id,
              dayNumber: idx + 1,
              title: d.title,
              destinationName: d.destinationName,
              editorialDescription: d.editorialDescription,
              morningActivities: d.morningActivities,
              afternoonActivities: d.afternoonActivities,
              eveningActivities: d.eveningActivities,
              accommodationNote: d.accommodationNote,
              meals: d.meals,
              transport: d.transport,
              estimatedTravelDuration: d.estimatedTravelDuration,
              imageUrl: d.imageUrl ?? null,
              practicalNotes: d.practicalNotes ?? null,
            })),
        });
      }
    }

    return tx.safariJourney.findUniqueOrThrow({
      where: { id },
      include: {
        destinations: { include: { destination: { select: { name: true, id: true } } } },
        days: { orderBy: { dayNumber: "asc" } },
        _count: { select: { days: true } },
      },
    });
  });

  revalidateTag("journeys", { expire: 0 });
  revalidateTag(`journey-${updated.slug}`, { expire: 0 });
  revalidateTag("site-cms", { expire: 0 });
  return NextResponse.json({ journey: updated });
}

export async function POST(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireStaffRole([UserRole.ADMIN, UserRole.EDITOR]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { id } = await params;
  const source = await db.safariJourney.findUnique({
    where: { id },
    include: {
      destinations: true,
      days: { include: { items: true } },
    },
  });

  if (!source) {
    return NextResponse.json({ error: "Journey not found" }, { status: 404 });
  }

  const suffix = Date.now().toString(36).slice(-4);
  const copy = await db.safariJourney.create({
    data: {
      slug: `${source.slug}-copy-${suffix}`,
      title: `${source.title} (Copy)`,
      subtitle: source.subtitle,
      durationDays: source.durationDays,
      durationNights: source.durationNights,
      travelStyle: source.travelStyle,
      suitableFor: source.suitableFor,
      startLocation: source.startLocation,
      endLocation: source.endLocation,
      overview: source.overview,
      highlights: source.highlights,
      routeOverview: source.routeOverview,
      inclusions: source.inclusions,
      exclusions: source.exclusions,
      seasonalNotes: source.seasonalNotes,
      indicativePriceCents: source.indicativePriceCents,
      pricingNote: source.pricingNote,
      isIndicativeOnly: source.isIndicativeOnly,
      bookingConditions: source.bookingConditions,
      faqs: source.faqs as object,
      motivations: source.motivations,
      featuredImage: source.featuredImage,
      galleryImages: source.galleryImages,
      relatedSlugs: source.relatedSlugs,
      status: PublishStatus.DRAFT,
      isFeatured: false,
      sortOrder: source.sortOrder + 1,
      destinations: {
        create: source.destinations.map((d) => ({
          destinationId: d.destinationId,
          sortOrder: d.sortOrder,
        })),
      },
      days: {
        create: source.days.map((day) => ({
          dayNumber: day.dayNumber,
          title: day.title,
          destinationName: day.destinationName,
          editorialDescription: day.editorialDescription,
          morningActivities: day.morningActivities,
          afternoonActivities: day.afternoonActivities,
          eveningActivities: day.eveningActivities,
          accommodationNote: day.accommodationNote,
          meals: day.meals,
          transport: day.transport,
          estimatedTravelDuration: day.estimatedTravelDuration,
          imageUrl: day.imageUrl,
          practicalNotes: day.practicalNotes,
          items: {
            create: day.items.map((item) => ({
              experienceId: item.experienceId,
              title: item.title,
              isOptional: item.isOptional,
              sortOrder: item.sortOrder,
            })),
          },
        })),
      },
    },
  });

  revalidateTag("journeys", { expire: 0 });
  return NextResponse.json({ journey: copy }, { status: 201 });
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireStaffRole([UserRole.ADMIN]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { id } = await params;
  const archived = await db.safariJourney.update({
    where: { id },
    data: { status: PublishStatus.ARCHIVED },
  });

  revalidateTag("journeys", { expire: 0 });
  revalidateTag(`journey-${archived.slug}`, { expire: 0 });
  return NextResponse.json({ ok: true });
}
