import { NextResponse } from "next/server";
import { UserRole } from "@prisma/client";
import { requireStaffRole } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET() {
  const auth = await requireStaffRole([UserRole.ADMIN, UserRole.FINANCE]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const logs = await db.auditLog.findMany({
    orderBy: { createdAt: "desc" },
    take: 80,
  });

  return NextResponse.json({ logs });
}
