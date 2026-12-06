import { NextRequest, NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { z } from "zod";
import {
  ActivityIntensity,
  BookingMode,
  ExperienceCategory,
  PublishStatus,
  UserRole,
} from "@prisma/client";
import { canAccessFinance, requireStaffRole } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET() {
  const auth = await requireStaffRole();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const includeCommercial = canAccessFinance(auth.user.role);
  const experiences = await db.experience.findMany({
    where: { status: { not: PublishStatus.ARCHIVED } },
    orderBy: { sortOrder: "asc" },
    include: {
      destination: { select: { id: true, name: true, slug: true } },
      supplier: { select: { id: true, name: true, websiteUrl: true } },
      ageBands: { orderBy: { minAge: "asc" } },
      variants: { orderBy: { sortOrder: "asc" } },
    },
  });

  const sanitized = experiences.map((e) => {
    if (!includeCommercial) {
      const {
        supplierNetCents: _net,
        internalNotes: _notes,
        pricingApprovalNotes: _approvalNotes,
        ...rest
      } = e;
      void _net;
      void _notes;
      void _approvalNotes;
      return {
        ...rest,
        variants: rest.variants.map(({ supplierNetCents: _vNet, ...vRest }) => {
          void _vNet;
          return vRest;
        }),
      };
    }
    return e;
  });

  return NextResponse.json({ experiences: sanitized });
}

const createExpSchema = z.object({
  title: z.string().min(2).max(150),
  slug: z.string().min(2).max(150),
  subtitle: z.string().min(2).max(240),
  category: z.nativeEnum(ExperienceCategory),
  destinationId: z.string().min(1),
  shortDescription: z.string().min(5),
  overview: z.string().min(5),
  whySpecial: z.string().min(5),
  durationLabel: z.string().min(2),
  priceCents: z.number().int().min(0).nullable(),
  supplierNetCents: z.number().int().min(0).nullable().optional(),
  bookingMode: z.nativeEnum(BookingMode).default(BookingMode.ASSISTED),
  intensity: z.nativeEnum(ActivityIntensity).default(ActivityIntensity.MODERATE),
  minAge: z.number().int().min(0).default(0),
  familySuitable: z.boolean().default(true),
  accessibleFriendly: z.boolean().default(false),
  departureSchedule: z.string().default("Daily by arrangement"),
  seasonalAvailability: z.string().default("Year-round"),
  practicalInfo: z.string().default("Confirmed upon booking."),
  featuredImage: z.string().default("/images/hero-victoria-falls.jpg"),
  status: z.nativeEnum(PublishStatus).default(PublishStatus.DRAFT),
});

export async function POST(request: NextRequest) {
  const auth = await requireStaffRole([UserRole.ADMIN, UserRole.EDITOR]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const json = await request.json();
    const parsed = createExpSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid experience fields", issues: parsed.error.issues }, { status: 400 });
    }

    const exp = await db.experience.create({
      data: {
        ...parsed.data,
        highlights: [],
        inclusions: [],
        exclusions: [],
        motivations: ["wildlife"],
        galleryImages: [parsed.data.featuredImage],
        relatedSlugs: [],
      },
    });

    await db.$transaction([
      db.contentRevision.create({
        data: {
          entityType: "Experience",
          entityId: exp.id,
          snapshot: exp as object,
          changedBy: auth.user.id,
          note: "Created via Admin CMS",
        },
      }),
      db.auditLog.create({
        data: {
          actorId: auth.user.id,
          actorEmail: auth.user.email,
          action: "EXPERIENCE_CREATED",
          entityType: "Experience",
          entityId: exp.id,
          details: { title: exp.title, slug: exp.slug },
        },
      }),
    ]);

    revalidateTag("experiences", { expire: 0 });
    revalidateTag("site-cms", { expire: 0 });
    return NextResponse.json({ experience: exp }, { status: 201 });
  } catch (err) {
    console.error("Create experience error:", err);
    return NextResponse.json({ error: "Unable to create experience" }, { status: 500 });
  }
}
