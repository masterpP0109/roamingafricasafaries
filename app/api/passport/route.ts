import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { timingSafeTokenMatch } from "@/lib/auth";
import { BRAND } from "@/lib/brand";

const JOURNEY_PASSPORT_ENABLED = false as boolean;

const passportQuerySchema = z.object({
  reference: z.string().trim().min(4).max(60),
  token: z.string().trim().min(10).max(200),
});

export async function POST(request: NextRequest) {
  if (!JOURNEY_PASSPORT_ENABLED) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  try {
    const json = await request.json();
    const parsed = passportQuerySchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Both Booking Reference and private Passport Access Token are required." },
        { status: 400 }
      );
    }

    const booking = await db.booking.findUnique({
      where: { referenceCode: parsed.data.reference.toUpperCase() },
      include: {
        customer: { select: { fullName: true, email: true, phone: true } },
        assignedUser: { select: { name: true, title: true, email: true } },
        items: true,
        payments: { orderBy: { paidAt: "desc" } },
        invoices: { orderBy: { issuedAt: "desc" } },
        refunds: true,
      },
    });

    if (
      !booking ||
      !timingSafeTokenMatch(parsed.data.token, booking.passportTokenHash) ||
      booking.passportExpiresAt < new Date()
    ) {
      return NextResponse.json(
        { error: "Invalid booking reference or expired Journey Passport access token." },
        { status: 403 }
      );
    }

    const { passportTokenHash: _hidden, ...safeBooking } = booking;
    void _hidden;

    return NextResponse.json({
      booking: safeBooking,
      supportContacts: {
        email: BRAND.email,
        phones: BRAND.phones,
        hours: BRAND.supportHours,
      },
    });
  } catch (err) {
    console.error("Passport lookup error:", err);
    return NextResponse.json({ error: "Unable to open Journey Passport" }, { status: 500 });
  }
}
