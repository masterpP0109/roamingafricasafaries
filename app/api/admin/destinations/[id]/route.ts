import { NextRequest, NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { z } from "zod";
import { PublishStatus, UserRole } from "@prisma/client";
import { requireStaffRole } from "@/lib/auth";
import { db } from "@/lib/db";

const patchDestSchema = z.object({
  subtitle: z.string().min(2).max(200).optional(),
  shortDescription: z.string().min(5).optional(),
  bestTravelPeriods: z.string().min(5).optional(),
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
    return NextResponse.json({ error: "Invalid destination update" }, { status: 400 });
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

  revalidateTag("destinations", "max");
  revalidateTag(`destination-${updated.slug}`, "max");
  return NextResponse.json({ destination: updated });
}
