import { NextRequest, NextResponse } from "next/server";
import { UserRole } from "@prisma/client";
import { z } from "zod";
import { requireStaffRole } from "@/lib/auth";
import {
  buildQuotationSnapshots,
  type CostingCalculationResult,
  PRESENTATION_MODES,
  QUOTATION_WORKFLOW_STATUSES,
} from "@/lib/costing-engine";
import { db } from "@/lib/db";

const createQuoteSchema = z.object({
  costingId: z.string().min(1),
  enquiryId: z.string().optional().nullable(),
  clientName: z.string().trim().min(2).max(160),
  clientEmail: z.string().trim().email().optional().nullable(),
  clientPhone: z.string().trim().max(40).optional().nullable(),
  title: z.string().trim().min(2).max(200),
  presentationMode: z.enum(PRESENTATION_MODES).default("CATEGORY"),
  validDays: z.number().int().min(1).max(90).default(14),
});

const patchQuoteSchema = z.object({
  id: z.string().min(1),
  status: z.enum(QUOTATION_WORKFLOW_STATUSES),
});

export async function GET() {
  const auth = await requireStaffRole([
    UserRole.ADMIN,
    UserRole.FINANCE,
    UserRole.SPECIALIST,
  ]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const quotations = await db.costingQuotation.findMany({
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ quotations });
}

export async function POST(request: NextRequest) {
  const auth = await requireStaffRole([
    UserRole.ADMIN,
    UserRole.FINANCE,
    UserRole.SPECIALIST,
  ]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const parsed = createQuoteSchema.safeParse(await request.json().catch(() => ({})));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid quotation request" }, { status: 400 });
  }

  const costing = await db.packageCosting.findUnique({
    where: { id: parsed.data.costingId },
  });
  if (!costing || !costing.computedSnapshot) {
    return NextResponse.json(
      { error: "Save a calculated costing before locking a quotation." },
      { status: 404 }
    );
  }

  const calc = costing.computedSnapshot as unknown as CostingCalculationResult;
  const datePart = new Date().toISOString().slice(2, 10).replace(/-/g, "");
  const referenceCode = `RASQ-${datePart}-${Math.floor(100 + Math.random() * 900)}`;
  const validUntil = new Date(Date.now() + parsed.data.validDays * 86400000);

  const { lockedSnapshot, internalSnapshot, whatsappSummary } = buildQuotationSnapshots({
    referenceCode,
    title: parsed.data.title,
    clientName: parsed.data.clientName,
    presentationMode: parsed.data.presentationMode,
    adultsCount: costing.adultsCount,
    childrenCount: costing.childrenCount,
    nightsCount: costing.nightsCount,
    validUntilIso: validUntil.toISOString(),
    costing: calc,
  });

  const quotation = await db.costingQuotation.create({
    data: {
      referenceCode,
      costingId: costing.id,
      enquiryId: parsed.data.enquiryId || costing.enquiryId || null,
      clientName: parsed.data.clientName,
      clientEmail: parsed.data.clientEmail || null,
      clientPhone: parsed.data.clientPhone || null,
      title: parsed.data.title,
      status: "DRAFT",
      presentationMode: parsed.data.presentationMode,
      validUntil,
      lockedSnapshot: lockedSnapshot as object,
      internalSnapshot: internalSnapshot as object,
      totalSellingCents: calc.totalSellingPriceCents,
      perPersonCents: calc.perPersonPriceCents,
      currency: "USD",
      whatsappSummary,
      createdById: auth.user.id,
    },
  });

  await db.costingAuditLog.create({
    data: {
      actorId: auth.user.id,
      actorEmail: auth.user.email,
      entityType: "CostingQuotation",
      entityId: quotation.id,
      action: "QUOTATION_ISSUED",
      diff: {
        referenceCode: quotation.referenceCode,
        totalSellingCents: quotation.totalSellingCents,
        presentationMode: quotation.presentationMode,
      },
    },
  });

  return NextResponse.json({ quotation }, { status: 201 });
}

export async function PATCH(request: NextRequest) {
  const auth = await requireStaffRole([
    UserRole.ADMIN,
    UserRole.FINANCE,
    UserRole.SPECIALIST,
  ]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const parsed = patchQuoteSchema.safeParse(await request.json().catch(() => ({})));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid status update" }, { status: 400 });
  }

  const updated = await db.costingQuotation.update({
    where: { id: parsed.data.id },
    data: { status: parsed.data.status },
  });

  await db.costingAuditLog.create({
    data: {
      actorId: auth.user.id,
      actorEmail: auth.user.email,
      entityType: "CostingQuotation",
      entityId: updated.id,
      action: "QUOTATION_STATUS_CHANGED",
      diff: { status: updated.status },
    },
  });

  return NextResponse.json({ quotation: updated });
}
