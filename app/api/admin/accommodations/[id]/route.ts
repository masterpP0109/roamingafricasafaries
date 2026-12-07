import { NextRequest, NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { z } from "zod";
import { PublishStatus, UserRole, VerificationStatus } from "@prisma/client";
import { requireStaffRole } from "@/lib/auth";
import { db } from "@/lib/db";

const patchAccSchema = z.object({
  name: z.string().trim().min(2).max(160).optional(),
  style: z.string().trim().min(2).max(100).optional(),
  tagline: z.string().trim().max(240).optional().nullable(),
  locationLabel: z.string().trim().max(200).optional().nullable(),
  starRatingLabel: z.string().trim().max(80).optional().nullable(),
  description: z.string().trim().min(10).optional(),
  startingPriceCents: z.number().int().min(0).optional().nullable(),
  priceUnitLabel: z.string().trim().max(120).optional().nullable(),
  priceSourceUrl: z.string().trim().max(300).optional().nullable(),
  priceGuideNote: z.string().trim().max(300).optional().nullable(),
  facilities: z.array(z.string()).optional(),
  diningSummary: z.string().trim().max(800).optional().nullable(),
  amenities: z.array(z.string()).optional(),
  nearbyAttractions: z.array(z.string()).optional(),
  checkInOutPolicy: z.string().trim().max(240).optional().nullable(),
  cancellationPolicy: z.string().trim().max(500).optional().nullable(),
  featuredImage: z.string().trim().optional().nullable(),
  galleryImages: z.array(z.string()).optional(),
  operatorName: z.string().trim().max(160).optional().nullable(),
  sourceUrl: z.string().trim().max(300).optional().nullable(),
  verificationStatus: z.nativeEnum(VerificationStatus).optional(),
  internalNotes: z.string().trim().max(1000).optional().nullable(),
  seoTitle: z.string().trim().max(160).optional().nullable(),
  seoDescription: z.string().trim().max(320).optional().nullable(),
  ogTitle: z.string().trim().max(160).optional().nullable(),
  ogDescription: z.string().trim().max(320).optional().nullable(),
  ogImage: z.string().trim().max(300).optional().nullable(),
  status: z.nativeEnum(PublishStatus).optional(),
  isFeatured: z.boolean().optional(),
  sortOrder: z.number().int().min(0).optional(),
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
  const parsed = patchAccSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid accommodation update", issues: parsed.error.issues },
      { status: 400 }
    );
  }

  const updated = await db.accommodation.update({
    where: { id },
    data: {
      ...parsed.data,
      ...(parsed.data.verificationStatus === VerificationStatus.VERIFIED
        ? { verifiedAt: new Date() }
        : {}),
    },
  });

  await db.auditLog.create({
    data: {
      actorId: auth.user.id,
      actorEmail: auth.user.email,
      action: "ACCOMMODATION_UPDATED",
      entityType: "Accommodation",
      entityId: updated.id,
      details: parsed.data as object,
    },
  });

  revalidateTag("accommodations", { expire: 0 });
  revalidateTag(`accommodation-${updated.slug}`, { expire: 0 });
  revalidateTag("site-cms", { expire: 0 });
  return NextResponse.json({ accommodation: updated });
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
  const archived = await db.accommodation.update({
    where: { id },
    data: { status: PublishStatus.ARCHIVED },
  });

  revalidateTag("accommodations", { expire: 0 });
  revalidateTag(`accommodation-${archived.slug}`, { expire: 0 });
  return NextResponse.json({ ok: true, accommodation: archived });
}

const lifecycleSchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("DUPLICATE") }),
  z.object({ action: z.literal("DELETE_IMPACT") }),
  z.object({
    action: z.literal("PERMANENT_DELETE"),
    confirmSlug: z.string().trim().min(1),
  }),
]);

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireStaffRole([UserRole.ADMIN, UserRole.EDITOR]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { id } = await params;
  const json = await request.json().catch(() => ({}));
  const parsed = lifecycleSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid lifecycle action" }, { status: 400 });
  }

  const acc = await db.accommodation.findUnique({
    where: { id },
    include: { rooms: { orderBy: { sortOrder: "asc" } } },
  });
  if (!acc) {
    return NextResponse.json({ error: "Accommodation not found" }, { status: 404 });
  }

  if (parsed.data.action === "DELETE_IMPACT") {
    const mediaRefs = await db.mediaAsset.count({
      where: { accommodationSlug: acc.slug },
    });
    return NextResponse.json({
      impact: {
        id: acc.id,
        name: acc.name,
        slug: acc.slug,
        status: acc.status,
        roomCount: acc.rooms.length,
        galleryLinks: mediaRefs,
      },
    });
  }

  if (parsed.data.action === "DUPLICATE") {
    const suffix = Math.floor(100 + Math.random() * 900);
    const newSlug = `${acc.slug}-copy-${suffix}`;
    const copy = await db.accommodation.create({
      data: {
        slug: newSlug,
        name: `${acc.name} (Draft Copy)`,
        destinationId: acc.destinationId,
        supplierId: acc.supplierId,
        style: acc.style,
        tagline: acc.tagline,
        locationLabel: acc.locationLabel,
        starRatingLabel: acc.starRatingLabel,
        description: acc.description,
        startingPriceCents: acc.startingPriceCents,
        priceUnitLabel: acc.priceUnitLabel,
        priceSourceUrl: acc.priceSourceUrl,
        priceGuideNote: acc.priceGuideNote,
        facilities: acc.facilities,
        diningSummary: acc.diningSummary,
        amenities: acc.amenities,
        nearbyAttractions: acc.nearbyAttractions,
        checkInOutPolicy: acc.checkInOutPolicy,
        cancellationPolicy: acc.cancellationPolicy,
        featuredImage: acc.featuredImage,
        galleryImages: acc.galleryImages,
        operatorName: acc.operatorName,
        sourceUrl: acc.sourceUrl,
        verificationStatus: acc.verificationStatus,
        internalNotes: acc.internalNotes,
        status: PublishStatus.DRAFT,
        isFeatured: false,
        sortOrder: acc.sortOrder + 1,
        rooms: {
          create: acc.rooms.map((r) => ({
            slug: `${r.slug}-${suffix}`,
            name: r.name,
            categoryLabel: r.categoryLabel,
            description: r.description,
            bedConfiguration: r.bedConfiguration,
            maxOccupancy: r.maxOccupancy,
            occupancyNote: r.occupancyNote,
            roomSizeNote: r.roomSizeNote,
            amenities: r.amenities,
            featuredImage: r.featuredImage,
            galleryImages: r.galleryImages,
            priceCents: r.priceCents,
            indicativePriceNote: r.indicativePriceNote,
            internalSupplierRateCents: r.internalSupplierRateCents,
            internalNotes: r.internalNotes,
            sortOrder: r.sortOrder,
            isAvailable: r.isAvailable,
          })),
        },
      },
      include: { rooms: true, destination: { select: { id: true, name: true, slug: true } } },
    });

    await db.auditLog.create({
      data: {
        actorId: auth.user.id,
        actorEmail: auth.user.email,
        action: "ACCOMMODATION_DUPLICATED",
        entityType: "Accommodation",
        entityId: copy.id,
        details: { sourceId: acc.id, newSlug },
      },
    });
    revalidateTag("accommodations", { expire: 0 });
    return NextResponse.json({ accommodation: copy }, { status: 201 });
  }

  // Two-step confirmed PERMANENT_DELETE (ADMIN only)
  if (auth.user.role !== UserRole.ADMIN) {
    return NextResponse.json({ error: "Admin permission required for permanent delete" }, { status: 403 });
  }
  if (parsed.data.confirmSlug !== acc.slug) {
    return NextResponse.json(
      { error: "Confirmation slug did not match property slug." },
      { status: 400 }
    );
  }

  await db.$transaction(async (tx) => {
    await tx.mediaAsset.updateMany({
      where: { accommodationSlug: acc.slug },
      data: { accommodationSlug: null },
    });
    await tx.accommodation.delete({ where: { id: acc.id } });
    await tx.auditLog.create({
      data: {
        actorId: auth.user.id,
        actorEmail: auth.user.email,
        action: "ACCOMMODATION_PERMANENTLY_DELETED",
        entityType: "Accommodation",
        entityId: acc.id,
        details: { slug: acc.slug, name: acc.name },
      },
    });
  });

  revalidateTag("accommodations", { expire: 0 });
  revalidateTag(`accommodation-${acc.slug}`, { expire: 0 });
  return NextResponse.json({ ok: true });
}
