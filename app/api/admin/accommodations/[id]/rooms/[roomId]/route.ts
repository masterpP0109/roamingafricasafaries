import { NextRequest, NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { z } from "zod";
import { UserRole } from "@prisma/client";
import { requireStaffRole } from "@/lib/auth";
import { db } from "@/lib/db";

const patchUnitSchema = z.object({
  name: z.string().trim().min(2).max(160).optional(),
  categoryLabel: z.string().trim().max(80).optional().nullable(),
  description: z.string().trim().min(5).optional(),
  bedConfiguration: z.string().trim().min(2).max(160).optional(),
  maxOccupancy: z.number().int().min(1).max(20).optional(),
  occupancyNote: z.string().trim().max(200).optional().nullable(),
  roomSizeNote: z.string().trim().max(200).optional().nullable(),
  amenities: z.array(z.string()).optional(),
  featuredImage: z.string().trim().optional().nullable(),
  galleryImages: z.array(z.string()).optional(),
  priceCents: z.number().int().min(0).optional().nullable(),
  indicativePriceNote: z.string().trim().max(200).optional().nullable(),
  internalSupplierRateCents: z.number().int().min(0).optional().nullable(),
  internalNotes: z.string().trim().max(1000).optional().nullable(),
  sortOrder: z.number().int().min(0).optional(),
  isAvailable: z.boolean().optional(),
});

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; roomId: string }> }
) {
  const auth = await requireStaffRole([UserRole.ADMIN, UserRole.EDITOR]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { id, roomId } = await params;
  const parsed = patchUnitSchema.safeParse(await request.json().catch(() => ({})));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid room update" }, { status: 400 });
  }

  const acc = await db.accommodation.findUnique({ where: { id }, select: { slug: true } });
  if (!acc) return NextResponse.json({ error: "Property not found" }, { status: 404 });

  const room = await db.accommodationRoom.update({
    where: { id: roomId },
    data: parsed.data,
  });

  revalidateTag("accommodations", { expire: 0 });
  revalidateTag(`accommodation-${acc.slug}`, { expire: 0 });
  return NextResponse.json({ room });
}

export async function POST(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string; roomId: string }> }
) {
  const auth = await requireStaffRole([UserRole.ADMIN, UserRole.EDITOR]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { id, roomId } = await params;
  const [acc, existing] = await Promise.all([
    db.accommodation.findUnique({ where: { id }, select: { id: true, slug: true } }),
    db.accommodationRoom.findUnique({ where: { id: roomId } }),
  ]);
  if (!acc || !existing) {
    return NextResponse.json({ error: "Room or property not found" }, { status: 404 });
  }

  const suffix = Math.floor(100 + Math.random() * 900);
  const copy = await db.accommodationRoom.create({
    data: {
      accommodationId: acc.id,
      slug: `${existing.slug}-copy-${suffix}`,
      name: `${existing.name} (Copy)`,
      categoryLabel: existing.categoryLabel,
      description: existing.description,
      bedConfiguration: existing.bedConfiguration,
      maxOccupancy: existing.maxOccupancy,
      occupancyNote: existing.occupancyNote,
      roomSizeNote: existing.roomSizeNote,
      amenities: existing.amenities,
      featuredImage: existing.featuredImage,
      galleryImages: existing.galleryImages,
      priceCents: existing.priceCents,
      indicativePriceNote: existing.indicativePriceNote,
      internalSupplierRateCents: existing.internalSupplierRateCents,
      internalNotes: existing.internalNotes,
      sortOrder: existing.sortOrder + 1,
      isAvailable: false,
    },
  });

  revalidateTag("accommodations", { expire: 0 });
  revalidateTag(`accommodation-${acc.slug}`, { expire: 0 });
  return NextResponse.json({ room: copy }, { status: 201 });
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string; roomId: string }> }
) {
  const auth = await requireStaffRole([UserRole.ADMIN, UserRole.EDITOR]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { id, roomId } = await params;
  const acc = await db.accommodation.findUnique({ where: { id }, select: { slug: true } });
  if (!acc) return NextResponse.json({ error: "Property not found" }, { status: 404 });

  await db.accommodationRoom.delete({ where: { id: roomId } });

  revalidateTag("accommodations", { expire: 0 });
  revalidateTag(`accommodation-${acc.slug}`, { expire: 0 });
  return NextResponse.json({ ok: true });
}
