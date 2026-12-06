import { NextRequest, NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { z } from "zod";
import { PublishStatus, UserRole } from "@prisma/client";
import { requireStaffRole } from "@/lib/auth";
import { db } from "@/lib/db";

const patchReviewSchema = z.object({
  guestName: z.string().trim().min(2).max(120).optional(),
  guestOrigin: z.string().trim().max(120).optional().nullable(),
  platformName: z.string().trim().min(2).max(80).optional(),
  platformUrl: z.string().url().optional().or(z.literal("")).nullable(),
  rating: z.number().int().min(1).max(5).optional().nullable(),
  quote: z.string().trim().min(5).max(1200).optional(),
  isVerified: z.boolean().optional(),
  status: z.nativeEnum(PublishStatus).optional(),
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
  const parsed = patchReviewSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid review update", issues: parsed.error.issues },
      { status: 400 }
    );
  }

  const review = await db.review.update({
    where: { id },
    data: {
      ...parsed.data,
      platformUrl: parsed.data.platformUrl === "" ? null : parsed.data.platformUrl,
      ...(parsed.data.status === PublishStatus.PUBLISHED
        ? { publishedAt: new Date() }
        : {}),
    },
  });

  revalidateTag("reviews", { expire: 0 });
  return NextResponse.json({ review });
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
  await db.review.delete({ where: { id } });
  revalidateTag("reviews", { expire: 0 });
  return NextResponse.json({ ok: true });
}
