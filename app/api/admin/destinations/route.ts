import { NextResponse } from "next/server";
import { requireStaffRole } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET() {
  const auth = await requireStaffRole();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const destinations = await db.destination.findMany({
    orderBy: { sortOrder: "asc" },
    include: { _count: { select: { experiences: true } } },
  });
  return NextResponse.json({ destinations });
}
