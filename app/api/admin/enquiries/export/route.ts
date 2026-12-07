import { NextResponse } from "next/server";
import { requireStaffRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { sanitizeCsvCell } from "@/lib/costing-engine";

export async function GET() {
  const auth = await requireStaffRole();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const enquiries = await db.enquiry.findMany({
    orderBy: { createdAt: "desc" },
    take: 2000,
    select: {
      referenceCode: true,
      fullName: true,
      email: true,
      phone: true,
      stage: true,
      motivation: true,
      adultsCount: true,
      childrenCount: true,
      preferredMonth: true,
      budgetTier: true,
      estimatedValueCents: true,
      selectedSlugs: true,
      leadSource: true,
      nextAction: true,
      createdAt: true,
    },
  });

  const headers = [
    "Reference",
    "Full Name",
    "Email",
    "Phone",
    "Stage",
    "Motivation",
    "Adults",
    "Children",
    "Preferred Month",
    "Budget Tier",
    "Est. Value (USD)",
    "Selected Experiences",
    "Lead Source",
    "Next Action",
    "Created At",
  ]
    .map(sanitizeCsvCell)
    .join(",");

  const rows = enquiries.map((e) =>
    [
      e.referenceCode,
      e.fullName,
      e.email,
      e.phone || "",
      e.stage,
      e.motivation || "",
      e.adultsCount,
      e.childrenCount,
      e.preferredMonth || "",
      e.budgetTier || "",
      typeof e.estimatedValueCents === "number"
        ? (e.estimatedValueCents / 100).toFixed(2)
        : "",
      e.selectedSlugs.join("; "),
      e.leadSource,
      e.nextAction || "",
      e.createdAt.toISOString(),
    ]
      .map(sanitizeCsvCell)
      .join(",")
  );

  const csv = [headers, ...rows].join("\n");
  return new NextResponse(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="roaming-africa-enquiries.csv"',
      "Cache-Control": "no-store",
    },
  });
}
