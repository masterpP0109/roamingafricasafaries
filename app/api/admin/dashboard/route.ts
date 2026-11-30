import { NextResponse } from "next/server";
import { canAccessFinance, requireStaffRole } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET() {
  const auth = await requireStaffRole();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const [
    enquiryCounts,
    bookingCount,
    quotationCount,
    experienceCount,
    destinationCount,
    paymentTotals,
    pendingBankAttempts,
    recentAnalytics,
  ] = await Promise.all([
    db.enquiry.groupBy({ by: ["stage"], _count: true }),
    db.booking.count(),
    db.quotation.count(),
    db.experience.count(),
    db.destination.count(),
    canAccessFinance(auth.user.role)
      ? db.payment.aggregate({ _sum: { amountCents: true }, _count: true })
      : Promise.resolve(null),
    canAccessFinance(auth.user.role)
      ? db.paymentAttempt.count({
          where: { provider: "BANK_TRANSFER", status: "PENDING" },
        })
      : Promise.resolve(null),
    db.analyticsEvent.groupBy({ by: ["eventName"], _count: true }),
  ]);

  return NextResponse.json({
    user: auth.user,
    stats: {
      enquiryCounts,
      bookingCount,
      quotationCount,
      experienceCount,
      destinationCount,
      verifiedRevenueCents: paymentTotals?._sum.amountCents ?? null,
      verifiedPaymentCount: paymentTotals?._count ?? null,
      pendingBankReconciliations: pendingBankAttempts,
      analyticsSummary: recentAnalytics,
    },
  });
}
