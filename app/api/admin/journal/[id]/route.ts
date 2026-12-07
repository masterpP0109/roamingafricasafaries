import { NextRequest, NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { z } from "zod";
import { PublishStatus, UserRole } from "@prisma/client";
import { requireStaffRole } from "@/lib/auth";
import { db } from "@/lib/db";

const patchArticleSchema = z.object({
  title: z.string().trim().min(3).max(200).optional(),
  category: z.string().trim().min(2).max(80).optional(),
  excerpt: z.string().trim().min(5).max(400).optional(),
  content: z.string().trim().min(10).optional(),
  featuredImage: z.string().trim().min(1).optional(),
  authorName: z.string().trim().min(2).max(120).optional(),
  sourceNotes: z.string().trim().max(1000).optional().nullable(),
  seoTitle: z.string().trim().max(160).optional().nullable(),
  seoDescription: z.string().trim().max(320).optional().nullable(),
  ogTitle: z.string().trim().max(160).optional().nullable(),
  ogDescription: z.string().trim().max(320).optional().nullable(),
  ogImage: z.string().trim().max(300).optional().nullable(),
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
  const parsed = patchArticleSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid journal article update", issues: parsed.error.issues },
      { status: 400 }
    );
  }

  const article = await db.journalArticle.update({
    where: { id },
    data: {
      ...parsed.data,
      lastReviewedAt: new Date(),
    },
  });

  revalidateTag("journal", { expire: 0 });
  revalidateTag(`journal-${article.slug}`, { expire: 0 });
  revalidateTag("site-cms", { expire: 0 });
  return NextResponse.json({ article });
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
  await db.journalArticle.delete({ where: { id } });
  revalidateTag("journal", { expire: 0 });
  return NextResponse.json({ ok: true });
}
