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
  const articles = await db.journalArticle.findMany({ orderBy: { createdAt: "desc" } });
  return NextResponse.json({ articles });
}

const articleSchema = z.object({
  slug: z.string().min(2).max(160),
  title: z.string().min(4).max(200),
  category: z.string().min(2).max(80),
  excerpt: z.string().min(10).max(400),
  content: z.string().min(20),
  featuredImage: z.string().default("/images/hero-victoria-falls.jpg"),
  authorName: z.string().default("Victoria Falls Safari Desk"),
  status: z.nativeEnum(PublishStatus).default(PublishStatus.PUBLISHED),
});

export async function POST(request: NextRequest) {
  const auth = await requireStaffRole([UserRole.ADMIN, UserRole.EDITOR]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const json = await request.json();
  const parsed = articleSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid journal article payload" }, { status: 400 });
  }

  const article = await db.journalArticle.create({
    data: {
      ...parsed.data,
      authorId: auth.user.id,
    },
  });

  revalidateTag("journal", "max");
  return NextResponse.json({ article }, { status: 201 });
}
