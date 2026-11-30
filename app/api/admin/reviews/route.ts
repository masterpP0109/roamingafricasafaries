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
  const reviews = await db.review.findMany({ orderBy: { createdAt: "desc" } });
  return NextResponse.json({ reviews });
}

const reviewSchema = z.object({
  guestName: z.string().min(2).max(120),
  guestOrigin: z.string().max(120).optional(),
  platformName: z.string().min(2).max(80),
  platformUrl: z.string().url().optional().or(z.literal("")),
  rating: z.number().int().min(1).max(5).optional(),
  quote: z.string().min(10).max(1200),
  isVerified: z.boolean().default(true),
  status: z.nativeEnum(PublishStatus).default(PublishStatus.PUBLISHED),
});

export async function POST(request: NextRequest) {
  const auth = await requireStaffRole([UserRole.ADMIN, UserRole.EDITOR]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const json = await request.json();
  const parsed = reviewSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid review fields" }, { status: 400 });
  }

  const review = await db.review.create({
    data: {
      guestName: parsed.data.guestName,
      guestOrigin: parsed.data.guestOrigin,
      platformName: parsed.data.platformName,
      platformUrl: parsed.data.platformUrl || null,
      rating: parsed.data.rating,
      quote: parsed.data.quote,
      isVerified: parsed.data.isVerified,
      status: parsed.data.status,
      publishedAt: parsed.data.status === PublishStatus.PUBLISHED ? new Date() : null,
    },
  });

  revalidateTag("reviews", "max");
  return NextResponse.json({ review }, { status: 201 });
}
