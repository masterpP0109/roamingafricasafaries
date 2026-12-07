import { NextRequest, NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { z } from "zod";
import { UserRole } from "@prisma/client";
import { requireStaffRole } from "@/lib/auth";
import { db } from "@/lib/db";

const createRoomSchema = z.object({
  slug: z.string().trim().min(2).max(120),
  name: z.string().trim().min(2).max(160),
  categoryLabel: z.string().trim().max(80).optional().nullable(),
  description: z.string().trim().min(5),
  bedConfiguration: z.string().trim().min(2).max(160),
  maxOccupancy: z.number().int().min(1).max(20).default(2),
  occupancyNote: z.string().trim().max(200).optional().nullable(),
  roomSizeNote: z.string().trim().max(200).optional().nullable(),
  amenities: z.array(z.string()).default([]),
  featuredImage: z.string().trim().optional().nullable(),
  galleryImages: z.array(z.string()).default([]),
  priceCents: z.number().int().min(0).optional().nullable(),
  indicativePriceNote: z.string().trim().max(200).optional().nullable(),
  internalSupplierRateCents: z.number().int().min(0).optional().nullable(),
  internalNotes: z.string().trim().max(1000).optional().nullable(),
  sortOrder: z.number().int().min(0).optional(),
  isAvailable: z.boolean().default(true),
});

const patchRoomSchema = z.object({
  roomId: z.string().min(1),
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

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireStaffRole([UserRole.ADMIN, UserRole.EDITOR]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { id } = await params;
  const acc = await db.accommodation.findUnique({ where: { id } });
  if (!acc) {
    return NextResponse.json({ error: "Property not found" }, { status: 404 });
  }

  const json = await request.json();
  const parsed = createRoomSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid room fields", issues: parsed.error.issues },
      { status: 400 }
    );
  }

  const room = await db.accommodationRoom.create({
    data: {
      accommodationId: acc.id,
      ...parsed.data,
    },
  });

  revalidateTag("accommodations", { expire: 0 });
  revalidateTag(`accommodation-${acc.slug}`, { expire: 0 });
  return NextResponse.json({ room }, { status: 201 });
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireStaffRole([UserRole.ADMIN, UserRole.EDITOR]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { id } = await params;
  const acc = await db.accommodation.findUnique({ where: { id } });
  if (!acc) {
    return NextResponse.json({ error: "Property not found" }, { status: 404 });
  }

  const json = await request.json();
  const parsed = patchRoomSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid room update" }, { status: 400 });
  }

  const { roomId, ...rest } = parsed.data;
  const room = await db.accommodationRoom.update({
    where: { id: roomId },
    data: rest,
  });

  revalidateTag("accommodations", { expire: 0 });
  revalidateTag(`accommodation-${acc.slug}`, { expire: 0 });
  return NextResponse.json({ room });
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireStaffRole([UserRole.ADMIN, UserRole.EDITOR]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { id } = await params;
  const roomId = request.nextUrl.searchParams.get("roomId");
  if (!roomId) {
    return NextResponse.json({ error: "roomId is required" }, { status: 400 });
  }

  const acc = await db.accommodation.findUnique({ where: { id } });
  if (!acc) {
    return NextResponse.json({ error: "Property not found" }, { status: 404 });
  }

  await db.accommodationRoom.delete({ where: { id: roomId } });
  revalidateTag("accommodations", "max");
  revalidateTag(`accommodation-${acc.slug}`, "max");
  return NextResponse.json({ ok: true });
}
