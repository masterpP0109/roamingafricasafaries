import { NextRequest, NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { UserRole } from "@prisma/client";
import { z } from "zod";
import { requireStaffRole } from "@/lib/auth";
import {
  COSTING_PRICING_BASES,
  parseSupplierRateCsv,
} from "@/lib/costing-engine";
import { db } from "@/lib/db";

const createRateSchema = z.object({
  supplierId: z.string().optional().nullable(),
  supplierName: z.string().trim().min(2).max(160),
  itemType: z.enum(["ACCOMMODATION", "ACTIVITY", "TRANSFER", "MEAL", "PARK_FEE", "OTHER"]),
  title: z.string().trim().min(2).max(200),
  itemSlug: z.string().trim().max(150).optional().nullable(),
  residencyBand: z
    .enum(["ALL", "ZIMBABWE_RESIDENT", "REGIONAL_SADC", "INTERNATIONAL"])
    .default("ALL"),
  pricingBasis: z.enum(COSTING_PRICING_BASES).default("PER_PERSON"),
  currency: z.string().trim().min(3).max(5).default("USD"),
  netRateCents: z.number().int().min(0),
  childUnder11Cents: z.number().int().min(0).optional().nullable(),
  child11PlusCents: z.number().int().min(0).optional().nullable(),
  singleSupplementCents: z.number().int().min(0).optional().nullable(),
  vehicleCapacity: z.number().int().min(1).max(60).optional().nullable(),
  validFrom: z.string().optional().nullable(),
  validTo: z.string().optional().nullable(),
  isVerified: z.boolean().default(false),
  isComplimentary: z.boolean().default(false),
  internalNotes: z.string().trim().max(1000).optional().nullable(),
});

const csvSchema = z.object({
  action: z.enum(["CSV_DRY_RUN", "CSV_COMMIT"]),
  csvText: z.string().min(5).max(300000),
});

async function flagAffectedCostingsAndJourneys(
  itemSlug: string | null | undefined,
  reason: string
) {
  await db.packageCosting.updateMany({
    where: { status: { in: ["DRAFT", "INTERNAL_REVIEW", "PUBLISHED"] } },
    data: { pricingReviewNeeded: true },
  });
  if (itemSlug) {
    await db.safariJourney.updateMany({
      data: {
        pricingReviewNeeded: true,
        pricingReviewReason: reason,
      },
    });
    revalidateTag("journeys", { expire: 0 });
  }
}

export async function GET() {
  const auth = await requireStaffRole([
    UserRole.ADMIN,
    UserRole.FINANCE,
    UserRole.SPECIALIST,
  ]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const [rates, auditLogs] = await Promise.all([
    db.supplierRate.findMany({
      orderBy: [{ itemType: "asc" }, { title: "asc" }],
    }),
    db.costingAuditLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 60,
    }),
  ]);

  return NextResponse.json({ rates, auditLogs });
}

export async function POST(request: NextRequest) {
  const auth = await requireStaffRole([UserRole.ADMIN, UserRole.FINANCE]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const json = await request.json().catch(() => ({}));

  if (json && typeof json === "object" && "action" in json) {
    const parsedCsv = csvSchema.safeParse(json);
    if (!parsedCsv.success) {
      return NextResponse.json({ error: "Invalid CSV payload" }, { status: 400 });
    }
    const rows = parseSupplierRateCsv(parsedCsv.data.csvText);
    if (rows.length === 0) {
      return NextResponse.json(
        { error: "No valid supplier rate rows parsed from CSV." },
        { status: 400 }
      );
    }
    if (parsedCsv.data.action === "CSV_DRY_RUN") {
      return NextResponse.json({ previewRows: rows, count: rows.length });
    }

    const created = await db.$transaction(async (tx) => {
      const out = [];
      for (const r of rows) {
        const rec = await tx.supplierRate.create({
          data: {
            supplierName: r.supplierName,
            itemType: r.itemType,
            title: r.title,
            itemSlug: r.itemSlug,
            residencyBand: r.residencyBand,
            pricingBasis: r.pricingBasis,
            currency: r.currency,
            netRateCents: r.netRateCents,
            childUnder11Cents: r.childUnder11Cents,
            child11PlusCents: r.child11PlusCents,
            singleSupplementCents: r.singleSupplementCents,
            vehicleCapacity: r.vehicleCapacity,
            validFrom: r.validFrom ? new Date(r.validFrom) : null,
            validTo: r.validTo ? new Date(r.validTo) : null,
            isVerified: r.isVerified,
            isComplimentary: r.isComplimentary,
          },
        });
        out.push(rec);
      }
      await tx.costingAuditLog.create({
        data: {
          actorId: auth.user.id,
          actorEmail: auth.user.email,
          entityType: "SupplierRate",
          entityId: "CSV_BATCH",
          action: "CSV_BATCH_IMPORTED",
          diff: { count: out.length },
        },
      });
      return out;
    });

    await flagAffectedCostingsAndJourneys(null, "Bulk supplier rate CSV import");
    return NextResponse.json({ createdCount: created.length, rates: created }, { status: 201 });
  }

  const parsed = createRateSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid supplier rate fields", issues: parsed.error.issues },
      { status: 400 }
    );
  }

  if (parsed.data.netRateCents === 0 && !parsed.data.isComplimentary) {
    return NextResponse.json(
      { error: "$0 rates must explicitly enable isComplimentary." },
      { status: 400 }
    );
  }

  const rate = await db.supplierRate.create({
    data: {
      ...parsed.data,
      currency: parsed.data.currency.toUpperCase(),
      validFrom: parsed.data.validFrom ? new Date(parsed.data.validFrom) : null,
      validTo: parsed.data.validTo ? new Date(parsed.data.validTo) : null,
    },
  });

  await db.costingAuditLog.create({
    data: {
      actorId: auth.user.id,
      actorEmail: auth.user.email,
      entityType: "SupplierRate",
      entityId: rate.id,
      action: "RATE_CREATED",
      diff: { title: rate.title, netRateCents: rate.netRateCents, currency: rate.currency },
    },
  });

  await flagAffectedCostingsAndJourneys(rate.itemSlug, `Rate added: ${rate.title}`);
  return NextResponse.json({ rate }, { status: 201 });
}

export async function PATCH(request: NextRequest) {
  const auth = await requireStaffRole([UserRole.ADMIN, UserRole.FINANCE]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const json = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const id = typeof json.id === "string" ? json.id : "";
  if (!id) return NextResponse.json({ error: "Rate id required" }, { status: 400 });

  const existing = await db.supplierRate.findUnique({ where: { id } });
  if (!existing) return NextResponse.json({ error: "Supplier rate not found" }, { status: 404 });

  const partial = createRateSchema.partial().safeParse(json);
  if (!partial.success) {
    return NextResponse.json({ error: "Invalid rate update" }, { status: 400 });
  }

  const nextNet =
    partial.data.netRateCents !== undefined
      ? partial.data.netRateCents
      : existing.netRateCents;
  const nextComp =
    partial.data.isComplimentary !== undefined
      ? partial.data.isComplimentary
      : existing.isComplimentary;
  if (nextNet === 0 && !nextComp) {
    return NextResponse.json(
      { error: "$0 rates require isComplimentary = true." },
      { status: 400 }
    );
  }

  const updated = await db.supplierRate.update({
    where: { id },
    data: {
      ...partial.data,
      ...(partial.data.currency ? { currency: partial.data.currency.toUpperCase() } : {}),
      ...(partial.data.validFrom !== undefined
        ? { validFrom: partial.data.validFrom ? new Date(partial.data.validFrom) : null }
        : {}),
      ...(partial.data.validTo !== undefined
        ? { validTo: partial.data.validTo ? new Date(partial.data.validTo) : null }
        : {}),
      ...(typeof json.status === "string" ? { status: json.status } : {}),
    },
  });

  await db.costingAuditLog.create({
    data: {
      actorId: auth.user.id,
      actorEmail: auth.user.email,
      entityType: "SupplierRate",
      entityId: updated.id,
      action: "RATE_UPDATED",
      diff: {
        prevNetRateCents: existing.netRateCents,
        nextNetRateCents: updated.netRateCents,
        prevValidTo: existing.validTo,
        nextValidTo: updated.validTo,
      },
    },
  });

  if (
    existing.netRateCents !== updated.netRateCents ||
    String(existing.validTo) !== String(updated.validTo)
  ) {
    await flagAffectedCostingsAndJourneys(
      updated.itemSlug || "updated",
      `Supplier rate changed for ${updated.title}`
    );
  }

  return NextResponse.json({ rate: updated });
}

export async function DELETE(request: NextRequest) {
  const auth = await requireStaffRole([UserRole.ADMIN]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  const id = request.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Rate id required" }, { status: 400 });

  await db.supplierRate.delete({ where: { id } });
  await db.costingAuditLog.create({
    data: {
      actorId: auth.user.id,
      actorEmail: auth.user.email,
      entityType: "SupplierRate",
      entityId: id,
      action: "RATE_DELETED",
    },
  });
  return NextResponse.json({ ok: true });
}
