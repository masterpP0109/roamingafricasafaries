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
