import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(request: NextRequest) {
  const ref = request.nextUrl.searchParams.get("ref") || "";
  const attemptRef = request.nextUrl.searchParams.get("attempt") || "";

  if (!ref) {
    return NextResponse.json(
      { error: "Booking reference is required." },
      { status: 400 }
    );
  }

  const booking = await db.booking.findUnique({
    where: { referenceCode: ref.toUpperCase() },
    select: {
      referenceCode: true,
      bookingStatus: true,
      paymentStatus: true,
      totalCents: true,
      paidCents: true,
      expiresAt: true,
      quotation: { select: { referenceCode: true } },
      paymentAttempts: attemptRef
        ? {
            where: { merchantReference: attemptRef },
            take: 1,
            select: {
              merchantReference: true,
              provider: true,
              status: true,
              amountCents: true,
              payment: { select: { receiptNumber: true } },
            },
          }
        : {
            orderBy: { createdAt: "desc" },
            take: 1,
            select: {
              merchantReference: true,
              provider: true,
              status: true,
              amountCents: true,
              payment: { select: { receiptNumber: true } },
            },
          },
    },
  });

  if (!booking) {
    return NextResponse.json({ error: "Booking not found" }, { status: 404 });
  }

  const latestAttempt = booking.paymentAttempts[0] || null;
  return NextResponse.json({
    referenceCode: booking.referenceCode,
    bookingStatus: booking.bookingStatus,
    paymentStatus: booking.paymentStatus,
    totalCents: booking.totalCents,
    paidCents: booking.paidCents,
    attempt: latestAttempt,
  });
}
