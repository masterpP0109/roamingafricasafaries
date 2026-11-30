import { NextResponse } from "next/server";
import { requireStaffRole } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET() {
  const auth = await requireStaffRole();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const bookings = await db.booking.findMany({
    orderBy: { createdAt: "desc" },
    take: 50,
    include: {
      customer: { select: { fullName: true, email: true, phone: true } },
      items: { select: { id: true, title: true, totalCents: true, supplierStatus: true } },
      paymentAttempts: {
        orderBy: { createdAt: "desc" },
        take: 3,
        select: {
          id: true,
          merchantReference: true,
          provider: true,
          amountCents: true,
          status: true,
        },
      },
    },
  });

  const safe = bookings.map(({ passportTokenHash: _h, ...b }) => {
    void _h;
    return b;
  });

  return NextResponse.json({ bookings: safe });
}
