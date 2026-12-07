import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { EnquiryStage } from "@prisma/client";
import { requireStaffRole } from "@/lib/auth";
import { db } from "@/lib/db";

const patchEnquirySchema = z.object({
  stage: z.nativeEnum(EnquiryStage).optional(),
  nextAction: z.string().max(300).optional().nullable(),
  internalNotes: z.string().max(2000).optional().nullable(),
  followUpDeadline: z.string().datetime().optional().nullable(),
  assignedUserId: z.string().nullable().optional(),
});

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireStaffRole();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { id } = await context.params;
  const json = await request.json();
  const parsed = patchEnquirySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid enquiry update" }, { status: 400 });
  }

  const updated = await db.enquiry.update({
    where: { id },
    data: parsed.data,
  });

  await db.auditLog.create({
    data: {
      actorId: auth.user.id,
      actorEmail: auth.user.email,
      action: "ENQUIRY_UPDATED",
      entityType: "Enquiry",
      entityId: updated.id,
      details: parsed.data as object,
    },
  });

  return NextResponse.json({ enquiry: updated });
}
