import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { BookingStatus, UserRole } from "@prisma/client";
import { requireStaffRole } from "@/lib/auth";
import { db } from "@/lib/db";
import {
  assertValidBookingTransition,
  StateTransitionError,
} from "@/lib/state-machines";
import { logAndDispatchTransactionalEmail, renderBrandedEmailText } from "@/lib/communications";
import { recordAnalyticsEvent } from "@/lib/analytics";

const patchBookingSchema = z.object({
  bookingStatus: z.nativeEnum(BookingStatus).optional(),
  supplierRef: z.string().max(120).optional(),
  pickupDetails: z.string().max(600).optional(),
  itemId: z.string().optional(),
  itemSupplierStatus: z.enum(["PENDING", "CONFIRMED", "UNAVAILABLE"]).optional(),
});

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireStaffRole([
    UserRole.ADMIN,
    UserRole.BOOKING_STAFF,
    UserRole.SPECIALIST,
  ]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { id } = await context.params;
  const json = await request.json();
  const parsed = patchBookingSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid booking update" }, { status: 400 });
  }

  const existing = await db.booking.findUnique({
    where: { id },
    include: { customer: true },
  });
  if (!existing) {
    return NextResponse.json({ error: "Booking not found" }, { status: 404 });
  }

  if (parsed.data.bookingStatus) {
    try {
      assertValidBookingTransition(existing.bookingStatus, parsed.data.bookingStatus);
    } catch (err) {
      if (err instanceof StateTransitionError) {
        return NextResponse.json({ error: err.message }, { status: 409 });
      }
      throw err;
    }
  }

  if (parsed.data.itemId && parsed.data.itemSupplierStatus) {
    await db.bookingItem.update({
      where: { id: parsed.data.itemId },
      data: { supplierStatus: parsed.data.itemSupplierStatus },
    });
  }

  const updated = await db.booking.update({
    where: { id },
    include: { items: true },
    data: {
      ...(parsed.data.bookingStatus ? { bookingStatus: parsed.data.bookingStatus } : {}),
      ...(parsed.data.supplierRef !== undefined
        ? { supplierRef: parsed.data.supplierRef }
        : {}),
      ...(parsed.data.pickupDetails !== undefined
        ? { pickupDetails: parsed.data.pickupDetails }
        : {}),
      ...(parsed.data.bookingStatus === BookingStatus.CONFIRMED
        ? { confirmedAt: new Date() }
        : {}),
      ...(parsed.data.bookingStatus === BookingStatus.CANCELLED
        ? { cancelledAt: new Date() }
        : {}),
    },
  });

  await db.auditLog.create({
    data: {
      actorId: auth.user.id,
      actorEmail: auth.user.email,
      action: "BOOKING_UPDATED",
      entityType: "Booking",
      entityId: updated.id,
      details: parsed.data as object,
    },
  });

  if (parsed.data.bookingStatus === BookingStatus.CONFIRMED) {
    await logAndDispatchTransactionalEmail({
      recipient: existing.customer.email,
      subject: `Booking Confirmed — ${updated.referenceCode}`,
      templateKey: "BOOKING_CONFIRMATION",
      bodyPreview: renderBrandedEmailText(
        `Booking ${updated.referenceCode} Confirmed`,
        `All supplier services for ${updated.title} are confirmed. Supplier Ref: ${
          updated.supplierRef || "Recorded on file"
        }. Pickup: ${updated.pickupDetails || "To be confirmed by your travel specialist"}.`
      ),
      bookingId: updated.id,
    });
    await recordAnalyticsEvent({
      eventName: "booking_confirmed",
      dedupeKey: `booking-confirmed-${updated.id}`,
      properties: { mode: updated.bookingMode },
    });
  }

  return NextResponse.json({ booking: updated });
}
