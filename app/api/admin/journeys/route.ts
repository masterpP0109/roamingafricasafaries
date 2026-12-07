import { NextRequest, NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { z } from "zod";
import { PublishStatus, UserRole } from "@prisma/client";
import { requireStaffRole } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET() {
  const auth = await requireStaffRole();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const journeys = await db.safariJourney.findMany({
    orderBy: { sortOrder: "asc" },
    include: {
      destinations: { include: { destination: { select: { name: true, id: true } } } },
      days: { orderBy: { dayNumber: "asc" } },
      _count: { select: { days: true } },
    },
  });

  return NextResponse.json({ journeys });
}

const createJourneySchema = z.object({
  slug: z.string().trim().min(2).max(150),
  title: z.string().trim().min(3).max(180),
  subtitle: z.string().trim().min(3).max(240),
  durationDays: z.number().int().min(1).max(60),
  durationNights: z.number().int().min(0).max(59),
  travelStyle: z.string().trim().min(2).max(120),
  startLocation: z.string().trim().default("Victoria Falls, Zimbabwe"),
  endLocation: z.string().trim().default("Victoria Falls, Zimbabwe"),
  overview: z.string().trim().min(10),
  highlights: z.array(z.string()).default([]),
  routeOverview: z.string().trim().min(3),
  inclusions: z.array(z.string()).default([]),
  exclusions: z.array(z.string()).default([]),
  seasonalNotes: z.string().trim().default("Year-round operation."),
  indicativePriceCents: z.number().int().min(0).nullable().optional(),
  pricingNote: z
    .string()
    .trim()
    .default("Tailored USD package rate confirmed on quotation."),
  isIndicativeOnly: z.boolean().default(true),
  bookingConditions: z
    .string()
    .trim()
    .default("Subject to operator and lodge availability."),
  featuredImage: z.string().trim().default("/images/water-zambezi-sunset.jpg"),
  destinationIds: z.array(z.string()).default([]),
  status: z.nativeEnum(PublishStatus).default(PublishStatus.DRAFT),
});

export async function POST(request: NextRequest) {
  const auth = await requireStaffRole([UserRole.ADMIN, UserRole.EDITOR]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const json = await request.json();
    const parsed = createJourneySchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid safari package fields", issues: parsed.error.issues },
        { status: 400 }
      );
    }

    const { destinationIds, ...data } = parsed.data;
    const journey = await db.safariJourney.create({
      data: {
        ...data,
        suitableFor: ["Couples", "Families"],
        motivations: ["wildlife"],
        galleryImages: [data.featuredImage],
        relatedSlugs: [],
        destinations:
          destinationIds.length > 0
            ? {
                create: destinationIds.map((destinationId, idx) => ({
                  destinationId,
                  sortOrder: idx + 1,
                })),
              }
            : undefined,
      },
    });

    await db.auditLog.create({
      data: {
        actorId: auth.user.id,
        actorEmail: auth.user.email,
        action: "JOURNEY_CREATED",
        entityType: "SafariJourney",
        entityId: journey.id,
        details: { title: journey.title, slug: journey.slug },
      },
    });

    revalidateTag("journeys", "max");
    return NextResponse.json({ journey }, { status: 201 });
  } catch (err) {
    console.error("Create journey error:", err);
    return NextResponse.json(
      { error: "Unable to create safari package" },
      { status: 500 }
    );
  }
}
