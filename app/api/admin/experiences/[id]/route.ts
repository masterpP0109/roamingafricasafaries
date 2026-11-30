import { NextRequest, NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { z } from "zod";
import { BookingMode, PublishStatus, UserRole } from "@prisma/client";
import { canAccessFinance, requireStaffRole } from "@/lib/auth";
import { db } from "@/lib/db";

const patchExpSchema = z.object({
  title: z.string().min(2).max(150).optional(),
  subtitle: z.string().min(2).max(240).optional(),
  shortDescription: z.string().min(5).optional(),
  priceCents: z.number().int().min(0).nullable().optional(),
  supplierNetCents: z.number().int().min(0).nullable().optional(),
  bookingMode: z.nativeEnum(BookingMode).optional(),
  status: z.nativeEnum(PublishStatus).optional(),
  minAge: z.number().int().min(0).optional(),
  familySuitable: z.boolean().optional(),
  accessibleFriendly: z.boolean().optional(),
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
  const parsed = patchExpSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid update payload" }, { status: 400 });
  }

  const data = { ...parsed.data };
  if (!canAccessFinance(auth.user.role)) {
    delete data.supplierNetCents;
  }

  const updated = await db.experience.update({
    where: { id },
    data,
  });

  await db.$transaction([
    db.contentRevision.create({
      data: {
        entityType: "Experience",
        entityId: updated.id,
        snapshot: updated as object,
        changedBy: auth.user.id,
        note: "Updated via Admin CMS",
      },
    }),
    db.auditLog.create({
      data: {
        actorId: auth.user.id,
        actorEmail: auth.user.email,
        action: "EXPERIENCE_UPDATED",
        entityType: "Experience",
        entityId: updated.id,
        details: data as object,
      },
    }),
  ]);

  revalidateTag("experiences", "max");
  revalidateTag(`experience-${updated.slug}`, "max");
  return NextResponse.json({ experience: updated });
}
