import { NextRequest, NextResponse } from "next/server";
import { UserRole } from "@prisma/client";
import { z } from "zod";
import { requireStaffRole } from "@/lib/auth";
import {
  calculateCostingCore,
  checkItineraryConflicts,
  COMMISSION_MODES,
  COSTING_PRICING_BASES,
  DEFAULT_INTERNAL_FX_RATES,
  PROFITABILITY_MODES,
  ROUNDING_MODES,
  simulateCostingDiscount,
} from "@/lib/costing-engine";

const lineItemSchema = z.object({
  id: z.string(),
  supplierRateId: z.string().optional().nullable(),
  supplierName: z.string(),
  itemType: z.enum(["ACCOMMODATION", "ACTIVITY", "TRANSFER", "MEAL", "PARK_FEE", "OTHER"]),
  title: z.string(),
  pricingBasis: z.enum(COSTING_PRICING_BASES),
  currency: z.string().default("USD"),
  netRateCents: z.number().int().min(0),
  childUnder11Cents: z.number().int().min(0).optional().nullable(),
  child11PlusCents: z.number().int().min(0).optional().nullable(),
  singleSupplementCents: z.number().int().min(0).optional().nullable(),
  vehicleCapacity: z.number().int().min(1).max(60).optional().nullable(),
  quantity: z.number().int().min(1).optional(),
  nights: z.number().int().min(1).optional(),
  days: z.number().int().min(1).optional(),
  dayNumber: z.number().int().min(1).optional().nullable(),
  timeSlot: z.enum(["MORNING", "AFTERNOON", "EVENING", "FLEXIBLE"]).optional().nullable(),
  validFrom: z.string().optional().nullable(),
  validTo: z.string().optional().nullable(),
  isVerified: z.boolean().optional(),
  isManual: z.boolean().optional(),
  isComplimentary: z.boolean().optional(),
  isOptional: z.boolean().optional(),
  residencyBand: z.string().optional(),
  notes: z.string().optional().nullable(),
});

const calcSchema = z.object({
  title: z.string().default("Untitled Costing"),
  residencyBand: z
    .enum(["ALL", "ZIMBABWE_RESIDENT", "REGIONAL_SADC", "INTERNATIONAL"])
    .default("INTERNATIONAL"),
  adultsCount: z.number().int().min(1).max(50).default(2),
  childrenCount: z.number().int().min(0).max(50).default(0),
  childAges: z.array(z.number().int().min(0).max(17)).default([]),
  nightsCount: z.number().int().min(1).max(60).default(3),
  startDate: z.string().optional().nullable(),
  profitabilityMode: z.enum(PROFITABILITY_MODES).default("TARGET_MARGIN"),
  targetMarginBps: z.number().int().min(0).max(9500).default(2000),
  floorMarginBps: z.number().int().min(0).max(9000).default(1000),
  markupBps: z.number().int().min(0).max(50000).default(2500),
  fixedProfitCents: z.number().int().min(0).default(0),
  manualPriceCents: z.number().int().min(0).optional().nullable(),
  commissionMode: z.enum(COMMISSION_MODES).default("NONE"),
  commissionBps: z.number().int().min(0).max(5000).default(0),
  commissionFixedCents: z.number().int().min(0).default(0),
  paymentFeeBps: z.number().int().min(0).max(2000).default(350),
  contingencyBps: z.number().int().min(0).max(2500).default(200),
  roundingMode: z.enum(ROUNDING_MODES).default("NEAREST_5"),
  fxRates: z.record(z.string(), z.number().positive()).default(DEFAULT_INTERNAL_FX_RATES),
  lineItems: z.array(lineItemSchema),
  discountSimulator: z
    .object({
      mode: z.enum(["PERCENT", "FIXED_CENTS"]),
      value: z.number().min(0),
    })
    .optional(),
});

export async function POST(request: NextRequest) {
  const auth = await requireStaffRole([
    UserRole.ADMIN,
    UserRole.FINANCE,
    UserRole.SPECIALIST,
  ]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const parsed = calcSchema.safeParse(await request.json().catch(() => ({})));
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid costing parameters", issues: parsed.error.issues },
      { status: 400 }
    );
  }

  const result = calculateCostingCore(parsed.data);
  const itineraryConflicts = checkItineraryConflicts(parsed.data.lineItems, {
    startDate: parsed.data.startDate,
    nightsCount: parsed.data.nightsCount,
  });
  const discountSimulation = parsed.data.discountSimulator
    ? simulateCostingDiscount(result, {
        mode: parsed.data.discountSimulator.mode,
        value: parsed.data.discountSimulator.value,
        paymentFeeBps: parsed.data.paymentFeeBps,
        floorMarginBps: parsed.data.floorMarginBps,
      })
    : null;

  return NextResponse.json({
    result,
    itineraryConflicts,
    discountSimulation,
  });
}
