import { NextRequest, NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { z } from "zod";
import { PublishStatus, UserRole, VerificationStatus } from "@prisma/client";
import { requireStaffRole } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET() {
  const auth = await requireStaffRole();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const accommodations = await db.accommodation.findMany({
    orderBy: { sortOrder: "asc" },
    include: {
      destination: { select: { id: true, name: true, slug: true } },
      rooms: { orderBy: { sortOrder: "asc" } },
    },
  });

  return NextResponse.json({ accommodations });
}

const createAccSchema = z.object({
  slug: z.string().trim().min(2).max(150),
  name: z.string().trim().min(2).max(160),
  destinationId: z.string().min(1),
  style: z.string().trim().min(2).max(100),
  tagline: z.string().trim().max(240).optional().nullable(),
  locationLabel: z.string().trim().max(200).optional().nullable(),
  starRatingLabel: z.string().trim().max(80).optional().nullable(),
  description: z.string().trim().min(10),
  startingPriceCents: z.number().int().min(0).optional().nullable(),
  priceUnitLabel: z.string().trim().max(120).optional().nullable(),
  priceSourceUrl: z.string().trim().max(300).optional().nullable(),
  priceGuideNote: z.string().trim().max(300).optional().nullable(),
  facilities: z.array(z.string()).default([]),
  diningSummary: z.string().trim().max(600).optional().nullable(),
  amenities: z.array(z.string()).default([]),
  nearbyAttractions: z.array(z.string()).default([]),
  checkInOutPolicy: z.string().trim().max(200).optional().nullable(),
  cancellationPolicy: z.string().trim().max(400).optional().nullable(),
  featuredImage: z.string().trim().optional().nullable(),
  galleryImages: z.array(z.string()).default([]),
  operatorName: z.string().trim().max(160).optional().nullable(),
  sourceUrl: z.string().trim().max(300).optional().nullable(),
  verificationStatus: z
    .nativeEnum(VerificationStatus)
    .default(VerificationStatus.NEEDS_OPERATOR_CONFIRMATION),
  status: z.nativeEnum(PublishStatus).default(PublishStatus.DRAFT),
  isFeatured: z.boolean().default(false),
});

export async function POST(request: NextRequest) {
  const auth = await requireStaffRole([UserRole.ADMIN, UserRole.EDITOR]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const json = await request.json();
    const parsed = createAccSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid accommodation fields", issues: parsed.error.issues },
        { status: 400 }
      );
    }

    const acc = await db.accommodation.create({
      data: parsed.data,
    });

    await db.auditLog.create({
      data: {
        actorId: auth.user.id,
        actorEmail: auth.user.email,
        action: "ACCOMMODATION_CREATED",
        entityType: "Accommodation",
        entityId: acc.id,
        details: { name: acc.name, slug: acc.slug },
      },
    });

    revalidateTag("accommodations", { expire: 0 });
    revalidateTag("site-cms", { expire: 0 });
    return NextResponse.json({ accommodation: acc }, { status: 201 });
  } catch (err) {
    console.error("Create accommodation error:", err);
    return NextResponse.json(
      { error: "Unable to create accommodation" },
      { status: 500 }
    );
  }
}
