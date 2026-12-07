import path from "node:path";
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
  mediaType: z.enum(["IMAGE", "VIDEO"]).optional(),
  destinationSlug: z.string().trim().max(120).optional().nullable(),
  experienceSlug: z.string().trim().max(120).optional().nullable(),
  accommodationSlug: z.string().trim().max(120).optional().nullable(),
  imageSource: z.string().trim().max(200).optional().nullable(),
  licenseInfo: z.string().trim().max(200).optional().nullable(),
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

  revalidateTag("gallery", { expire: 0 });
  revalidateTag("site-cms", { expire: 0 });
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
  const existing = await db.mediaAsset.findUnique({
    where: { id },
    select: { url: true },
  });

  await db.mediaAsset.delete({ where: { id } });

  if (existing?.url?.startsWith("/api/media/")) {
    const rawId = existing.url.slice("/api/media/".length).split("?")[0] || "";
    const ext = path.extname(rawId);
    const blobId = ext ? rawId.slice(0, -ext.length) : rawId;
    if (blobId) {
      await db.mediaBlob.deleteMany({ where: { id: blobId } }).catch(() => {});
    }
  }

  revalidateTag("gallery", { expire: 0 });
  revalidateTag("site-cms", { expire: 0 });
  return NextResponse.json({ ok: true });
}
