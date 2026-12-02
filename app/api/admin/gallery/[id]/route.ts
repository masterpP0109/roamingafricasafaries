import { NextRequest, NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { z } from "zod";
import { UserRole } from "@prisma/client";
import { requireStaffRole } from "@/lib/auth";
import { db } from "@/lib/db";

const patchGallerySchema = z.object({
  title: z.string().trim().max(160).optional().nullable(),
  altText: z.string().trim().min(3).max(240).optional(),
  caption: z.string().trim().max(500).optional().nullable(),
  category: z.string().trim().max(80).optional().nullable(),
  destinationSlug: z.string().trim().max(120).optional().nullable(),
  experienceSlug: z.string().trim().max(120).optional().nullable(),
  accommodationSlug: z.string().trim().max(120).optional().nullable(),
  isPublished: z.boolean().optional(),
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
  const parsed = patchGallerySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid gallery update" }, { status: 400 });
  }

  const asset = await db.mediaAsset.update({
    where: { id },
    data: parsed.data,
  });

  revalidateTag("gallery", "max");
  return NextResponse.json({ asset });
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireStaffRole([UserRole.ADMIN, UserRole.EDITOR]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { id } = await params;
  await db.mediaAsset.delete({ where: { id } });
  revalidateTag("gallery", "max");
  return NextResponse.json({ ok: true });
}
