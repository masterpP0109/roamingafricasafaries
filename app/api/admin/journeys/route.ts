import { NextResponse } from "next/server";
import { requireStaffRole } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET() {
  const auth = await requireStaffRole();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const journeys = await db.safariJourney.findMany({
    orderBy: { sortOrder: "asc" },
    include: {
      destinations: { include: { destination: { select: { name: true } } } },
      _count: { select: { days: true } },
    },
  });

  return NextResponse.json({ journeys });
}
