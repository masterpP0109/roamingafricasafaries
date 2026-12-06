import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { UserRole } from "@prisma/client";
import { requireStaffRole } from "@/lib/auth";
import { db } from "@/lib/db";

const patchSupplierSchema = z.object({
  name: z.string().trim().min(2).max(160).optional(),
  contactName: z.string().trim().max(120).optional().nullable(),
  contactEmail: z.string().email().optional().or(z.literal("")).nullable(),
  contactPhone: z.string().trim().max(40).optional().nullable(),
  websiteUrl: z.string().url().optional().or(z.literal("")).nullable(),
  cancellationPolicy: z.string().trim().max(1000).optional().nullable(),
  verificationStatus: z.string().trim().max(60).optional(),
  internalNotes: z.string().trim().max(2000).optional().nullable(),
});

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireStaffRole([UserRole.ADMIN, UserRole.FINANCE]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { id } = await params;
  const json = await request.json();
  const parsed = patchSupplierSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid supplier update", issues: parsed.error.issues },
      { status: 400 }
    );
  }

  const supplier = await db.supplier.update({
    where: { id },
    data: {
      ...parsed.data,
      contactEmail: parsed.data.contactEmail === "" ? null : parsed.data.contactEmail,
      websiteUrl: parsed.data.websiteUrl === "" ? null : parsed.data.websiteUrl,
    },
  });

  return NextResponse.json({ supplier });
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireStaffRole([UserRole.ADMIN]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { id } = await params;
  await db.supplier.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
