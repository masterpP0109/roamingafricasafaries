import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { timingSafeTokenMatch } from "@/lib/auth";
import { recordAnalyticsEvent } from "@/lib/analytics";
import { isWithin30DaysOfTravel } from "@/lib/pricing";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ reference: string }> }
) {
  const { reference } = await context.params;
  const token = request.nextUrl.searchParams.get("token") || "";

  if (!token) {
    return NextResponse.json(
      { error: "Private quotation access requires a valid security token." },
      { status: 403 }
    );
  }

  const quotation = await db.quotation.findUnique({
    where: { referenceCode: reference },
    include: {
      assignedUser: { select: { name: true, title: true, email: true } },
      versions: {
        orderBy: { versionNumber: "desc" },
        include: {
          items: {
            orderBy: { sortOrder: "asc" },
            select: {
              id: true,
              itemType: true,
              title: true,
              description: true,
              quantity: true,
              unitPriceCents: true,
              totalCents: true,
              // NEVER return supplierNetCents
            },
          },
        },
      },
      bookings: {
        orderBy: { createdAt: "desc" },
        take: 1,
        select: { referenceCode: true, bookingStatus: true, paymentStatus: true },
      },
    },
  });

  if (!quotation) {
    return NextResponse.json({ error: "Quotation not found" }, { status: 404 });
  }

  if (
    !timingSafeTokenMatch(token, quotation.accessTokenHash) ||
    quotation.tokenExpiresAt < new Date()
  ) {
    return NextResponse.json(
      { error: "Invalid or expired quotation access token." },
      { status: 403 }
    );
  }

  await recordAnalyticsEvent({
    eventName: "quote_viewed",
    properties: { status: quotation.status },
  });

  const { accessTokenHash: _hidden, ...safeQuotation } = quotation;
  void _hidden;

  return NextResponse.json({
    quotation: {
      ...safeQuotation,
      within30DaysOfTravel: isWithin30DaysOfTravel(quotation.startDate),
    },
  });
}
