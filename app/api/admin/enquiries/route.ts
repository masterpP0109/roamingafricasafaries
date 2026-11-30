import { NextResponse } from "next/server";
import { requireStaffRole } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET() {
  const auth = await requireStaffRole();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const enquiries = await db.enquiry.findMany({
    orderBy: { createdAt: "desc" },
    take: 50,
    include: {
      assignedUser: { select: { id: true, name: true } },
      quotations: { select: { id: true, referenceCode: true, status: true } },
    },
  });

  return NextResponse.json({ enquiries });
}
