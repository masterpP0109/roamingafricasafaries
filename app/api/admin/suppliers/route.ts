import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { UserRole } from "@prisma/client";
import { canAccessFinance, requireStaffRole } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET() {
  const auth = await requireStaffRole([
    UserRole.ADMIN,
    UserRole.FINANCE,
    UserRole.BOOKING_STAFF,
  ]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const suppliers = await db.supplier.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { experiences: true } } },
  });

  const safeSuppliers = suppliers.map((s) =>
    canAccessFinance(auth.user.role) ? s : { ...s, internalNotes: "[Finance/Admin only]" }
  );

  return NextResponse.json({ suppliers: safeSuppliers });
}

const supplierSchema = z.object({
  name: z.string().min(2).max(160),
  contactName: z.string().max(120).optional(),
  contactEmail: z.string().email().optional().or(z.literal("")),
  contactPhone: z.string().max(40).optional(),
  websiteUrl: z.string().url().optional().or(z.literal("")),
  cancellationPolicy: z.string().max(1000).optional(),
  verificationStatus: z.string().default("PENDING_REVIEW"),
  internalNotes: z.string().max(2000).optional(),
});

export async function POST(request: NextRequest) {
  const auth = await requireStaffRole([UserRole.ADMIN, UserRole.FINANCE]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const json = await request.json();
  const parsed = supplierSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid supplier payload" }, { status: 400 });
  }

  const supplier = await db.supplier.create({
    data: {
      name: parsed.data.name,
      contactName: parsed.data.contactName,
      contactEmail: parsed.data.contactEmail || null,
      contactPhone: parsed.data.contactPhone,
      websiteUrl: parsed.data.websiteUrl || null,
      cancellationPolicy: parsed.data.cancellationPolicy,
      verificationStatus: parsed.data.verificationStatus,
      internalNotes: parsed.data.internalNotes,
    },
  });

  return NextResponse.json({ supplier }, { status: 201 });
}
