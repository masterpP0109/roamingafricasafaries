import { NextRequest, NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { z } from "zod";
import { PublishStatus, UserRole } from "@prisma/client";
import { requireStaffRole } from "@/lib/auth";
import { db } from "@/lib/db";

const faqItemSchema = z.object({
  question: z.string().trim().min(2).max(240),
  answer: z.string().trim().min(2).max(1500),
});

const patchDestSchema = z.object({
  name: z.string().trim().min(2).max(120).optional(),
  country: z.string().trim().min(2).max(80).optional(),
  subtitle: z.string().trim().min(2).max(200).optional(),
  shortDescription: z.string().trim().min(5).optional(),
  editorialOverview: z.string().trim().min(5).optional(),
  reasonsToVisit: z.array(z.string()).optional(),
  geographyAndLocation: z.string().trim().min(2).optional(),
  bestTravelPeriods: z.string().trim().min(2).optional(),
  seasonalConsiderations: z.string().trim().min(2).optional(),
  wildlifeAndAttractions: z.string().trim().min(2).optional(),
  transportAndAccess: z.string().trim().min(2).optional(),
  practicalGuidance: z.string().trim().min(2).optional(),
  featuredImage: z.string().trim().min(1).optional(),
  galleryImages: z.array(z.string()).optional(),
  faqs: z.array(faqItemSchema).optional(),
  relatedSlugs: z.array(z.string()).optional(),
  seoTitle: z.string().trim().max(160).optional().nullable(),
  seoDescription: z.string().trim().max(320).optional().nullable(),
  ogTitle: z.string().trim().max(160).optional().nullable(),
  ogDescription: z.string().trim().max(320).optional().nullable(),
  ogImage: z.string().trim().max(300).optional().nullable(),
  sortOrder: z.number().int().min(0).optional(),
  status: z.nativeEnum(PublishStatus).optional(),
});

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireStaffRole([UserRole.ADMIN, UserRole.EDITOR]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { id } = await context.params;
  const json = await request.json();
  const parsed = patchDestSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid destination update", issues: parsed.error.issues },
      { status: 400 }
    );
  }

  const updated = await db.destination.update({
    where: { id },
    data: parsed.data,
  });

  await db.contentRevision.create({
    data: {
      entityType: "Destination",
      entityId: updated.id,
      snapshot: updated as object,
      changedBy: auth.user.id,
      note: "Updated via Admin CMS",
    },
  });

  revalidateTag("destinations", { expire: 0 });
  revalidateTag(`destination-${updated.slug}`, { expire: 0 });
  revalidateTag("site-cms", { expire: 0 });
  return NextResponse.json({ destination: updated });
}
