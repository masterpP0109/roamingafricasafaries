import { NextResponse } from "next/server";
import { UserRole } from "@prisma/client";
import { requireStaffRole } from "@/lib/auth";
import { db } from "@/lib/db";

function csvCell(value: string | number | null | undefined): string {
  const s = value === null || value === undefined ? "" : String(value);
  return `"${s.replaceAll('"', '""')}"`;
}

export async function GET() {
  const auth = await requireStaffRole([UserRole.ADMIN, UserRole.FINANCE]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const rows = await db.paymentRequest.findMany({
    orderBy: { createdAt: "desc" },
    take: 500,
    include: {
      allocations: {
        where: { status: "VERIFIED" },
        select: { receiptNumber: true, provider: true, paidAt: true },
      },
    },
  });

  const header = [
    "Reference",
    "Client Name",
    "Client Email",
    "Title",
    "Currency",
    "Total",
    "Paid",
    "Outstanding",
    "Status",
    "Mode",
    "Receipts",
    "Created At",
  ].join(",");

  const lines = rows.map((r) => {
    const outstanding = Math.max(0, r.totalCents - r.paidCents);
    const receipts = r.allocations
      .map((a) => `${a.receiptNumber || ""} (${a.provider})`)
      .join("; ");
    return [
      csvCell(r.referenceCode),
      csvCell(r.clientName),
      csvCell(r.clientEmail),
      csvCell(r.title),
      csvCell(r.currency),
      csvCell((r.totalCents / 100).toFixed(2)),
      csvCell((r.paidCents / 100).toFixed(2)),
      csvCell((outstanding / 100).toFixed(2)),
      csvCell(r.status),
      csvCell(r.paymentMode),
      csvCell(receipts),
      csvCell(r.createdAt.toISOString()),
    ].join(",");
  });

  const csv = [header, ...lines].join("\r\n");

  return new NextResponse(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="roaming-africa-payment-requests-${new Date().toISOString().slice(0, 10)}.csv"`,
      "Cache-Control": "private, no-store",
    },
  });
}
