import { NextRequest, NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { z } from "zod";
import { PublishStatus, UserRole } from "@prisma/client";
import { requireStaffRole } from "@/lib/auth";
import { db } from "@/lib/db";

const bulkSchema = z.object({
  ids: z.array(z.string().min(1)).min(1).max(50),
  status: z.nativeEnum(PublishStatus),
});

export async function POST(request: NextRequest) {
  const auth = await requireStaffRole([UserRole.ADMIN, UserRole.EDITOR]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const parsed = bulkSchema.safeParse(await request.json().catch(() => ({})));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid bulk action payload" }, { status: 400 });
  }

  const result = await db.accommodation.updateMany({
    where: { id: { in: parsed.data.ids } },
    data: { status: parsed.data.status },
  });

  await db.auditLog.create({
    data: {
      actorId: auth.user.id,
      actorEmail: auth.user.email,
      action: "ACCOMMODATION_BULK_STATUS",
      entityType: "Accommodation",
      entityId: parsed.data.ids.join(","),
      details: { count: result.count, status: parsed.data.status },
    },
  });

  revalidateTag("accommodations", { expire: 0 });
  return NextResponse.json({ ok: true, updatedCount: result.count });
}
