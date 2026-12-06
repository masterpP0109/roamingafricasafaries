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

  const destinations = await db.destination.findMany({
    orderBy: { sortOrder: "asc" },
    include: { _count: { select: { experiences: true, accommodations: true } } },
  });
  return NextResponse.json({ destinations });
}

const createDestSchema = z.object({
  slug: z.string().trim().min(2).max(120),
  name: z.string().trim().min(2).max(120),
  country: z.string().trim().min(2).max(80),
  subtitle: z.string().trim().min(2).max(200),
  shortDescription: z.string().trim().min(5),
  editorialOverview: z.string().trim().min(10).default("Destination editorial overview."),
  reasonsToVisit: z.array(z.string()).default([]),
  geographyAndLocation: z.string().trim().default("Southern Africa"),
  bestTravelPeriods: z.string().trim().default("Year-round"),
  seasonalConsiderations: z.string().trim().default("Dry winter & green summer seasons."),
  wildlifeAndAttractions: z.string().trim().default("Wildlife and natural landmarks."),
  transportAndAccess: z.string().trim().default("Accessible via Victoria Falls Airport."),
  practicalGuidance: z.string().trim().default("Confirmed with travel specialists."),
  featuredImage: z.string().trim().default("/images/hero-victoria-falls.jpg"),
  status: z.nativeEnum(PublishStatus).default(PublishStatus.DRAFT),
});

export async function POST(request: NextRequest) {
  const auth = await requireStaffRole([UserRole.ADMIN, UserRole.EDITOR]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const json = await request.json();
  const parsed = createDestSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid destination payload", issues: parsed.error.issues },
      { status: 400 }
    );
  }

  const destination = await db.destination.create({
    data: {
      ...parsed.data,
      galleryImages: [parsed.data.featuredImage],
      relatedSlugs: [],
    },
  });

  revalidateTag("destinations", { expire: 0 });
  revalidateTag("site-cms", { expire: 0 });
  return NextResponse.json({ destination }, { status: 201 });
}
