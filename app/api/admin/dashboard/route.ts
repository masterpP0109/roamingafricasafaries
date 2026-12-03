import { NextResponse } from "next/server";
import { BookingStatus, PaymentRequestStatus } from "@prisma/client";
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
    accommodationCount,
    galleryCount,
    paymentRequestCount,
    unallocatedPaymentsCount,
    awaitingConfirmationCount,
    bookingTotals,
    paymentTotals,
    pendingBankAttempts,
    recentAnalytics,
  ] = await Promise.all([
    db.enquiry.groupBy({ by: ["stage"], _count: true }),
    db.booking.count(),
    db.quotation.count(),
    db.experience.count(),
    db.destination.count(),
    db.accommodation.count(),
    db.mediaAsset.count(),
    db.paymentRequest.count(),
    db.paymentRequest.count({
      where: {
        bookingId: null,
        quotationId: null,
        status: {
          notIn: [PaymentRequestStatus.DRAFT, PaymentRequestStatus.CANCELLED],
        },
      },
    }),
    db.booking.count({
      where: {
        bookingStatus: {
          in: [
            BookingStatus.ENQUIRY_RECEIVED,
            BookingStatus.UNDER_REVIEW,
            BookingStatus.AVAILABILITY_PENDING,
          ],
        },
      },
    }),
    canAccessFinance(auth.user.role)
      ? db.booking.aggregate({
          where: { bookingStatus: { not: BookingStatus.CANCELLED } },
          _sum: { totalCents: true, paidCents: true },
        })
      : Promise.resolve(null),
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

  const totalBookingValueCents = bookingTotals?._sum.totalCents ?? null;
  const totalBookingPaidCents = bookingTotals?._sum.paidCents ?? null;
  const outstandingBalancesCents =
    totalBookingValueCents !== null && totalBookingPaidCents !== null
      ? Math.max(0, totalBookingValueCents - totalBookingPaidCents)
      : null;

  return NextResponse.json({
    user: auth.user,
    stats: {
      enquiryCounts,
      bookingCount,
      quotationCount,
      experienceCount,
      destinationCount,
      accommodationCount,
      galleryCount,
      paymentRequestCount,
      unallocatedPaymentsCount,
      awaitingConfirmationCount,
      totalBookingValueCents,
      outstandingBalancesCents,
      verifiedRevenueCents: paymentTotals?._sum.amountCents ?? null,
      verifiedPaymentCount: paymentTotals?._count ?? null,
      pendingBankReconciliations: pendingBankAttempts,
      analyticsSummary: recentAnalytics,
    },
  });
}
