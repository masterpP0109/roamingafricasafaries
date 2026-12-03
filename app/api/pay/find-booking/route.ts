import { NextRequest, NextResponse } from "next/server";
import { PaymentRequestStatus } from "@prisma/client";
import { z } from "zod";
import { getAppUrl } from "@/lib/brand";
import {
  logAndDispatchTransactionalEmail,
  renderBrandedEmailText,
} from "@/lib/communications";
import { createCustomerPortalToken } from "@/lib/customer-portal-token";
import { db } from "@/lib/db";
import { checkRateLimit, getClientIpFromHeaders } from "@/lib/rate-limit";
import { TURNSTILE_ACTIONS, verifyTurnstileFromRequest } from "@/lib/turnstile";

const findBookingSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address.").max(180),
});

const GENERIC_RESPONSE_MESSAGE =
  "If we found any bookings, quotations, or payment requests registered with that email address, we have sent a secure verification link to your inbox. Please check your email (including spam or junk) — the link is valid for 30 minutes.";

export async function POST(request: NextRequest) {
  const ip = getClientIpFromHeaders(request.headers);
  const ipRl = checkRateLimit(`pay-find-ip:${ip}`, 8, 60_000);
  if (!ipRl.allowed) {
    return NextResponse.json(
      { error: "Too many requests. Please wait a minute and try again." },
      { status: 429 }
    );
  }

  try {
    const json = await request.json();
    const turnstile = await verifyTurnstileFromRequest(request, json, [
      TURNSTILE_ACTIONS.FIND_BOOKING,
    ]);
    if (!turnstile.ok) return turnstile.response;

    const parsed = findBookingSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Please enter a valid email address." },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase();
    const emailRl = checkRateLimit(`pay-find-email:${email}`, 3, 300_000);
    if (!emailRl.allowed) {
      return NextResponse.json({ ok: true, message: GENERIC_RESPONSE_MESSAGE });
    }

    const [customer, prCount, bookingCount, quoteCount] = await Promise.all([
      db.customer.findFirst({
        where: { email: { equals: email, mode: "insensitive" } },
        select: { id: true, fullName: true },
      }),
      db.paymentRequest.count({
        where: {
          clientEmail: { equals: email, mode: "insensitive" },
          status: { not: PaymentRequestStatus.DRAFT },
        },
      }),
      db.booking.count({
        where: {
          customer: { email: { equals: email, mode: "insensitive" } },
        },
      }),
      db.quotation.count({
        where: {
          customer: { email: { equals: email, mode: "insensitive" } },
          status: { not: "DRAFT" },
        },
      }),
    ]);

    if (customer || prCount > 0 || bookingCount > 0 || quoteCount > 0) {
      const token = createCustomerPortalToken(email);
      const accessUrl = `${getAppUrl()}/pay/access/${encodeURIComponent(token)}`;
      const greeting = customer?.fullName ? `Hello ${customer.fullName},` : "Hello,";

      await logAndDispatchTransactionalEmail({
        recipient: email,
        subject: "Access Your Bookings & Payments — Roaming Africa Safaris",
        templateKey: "BOOKING_ACCESS_LINK",
        bodyPreview: renderBrandedEmailText(
          "Access Your Bookings & Invoices",
          [
            greeting,
            "Use the secure link below to view your Roaming Africa Safaris bookings, quotations, payment requests, and payment receipts:",
            accessUrl,
            "For your security, this verification link expires in 30 minutes. If you did not request this email, you may safely ignore it.",
          ].join("\n\n")
        ),
      });

      await db.auditLog.create({
        data: {
          action: "CUSTOMER_PORTAL_ACCESS_REQUESTED",
          entityType: "Customer",
          entityId: customer?.id || email,
          details: { prCount, bookingCount, quoteCount },
        },
      });
    }

    return NextResponse.json({
      ok: true,
      message: GENERIC_RESPONSE_MESSAGE,
    });
  } catch (err) {
    console.error("Find booking verification error:", err);
    return NextResponse.json(
      { error: "Unable to process your request right now. Please contact our reservations team." },
      { status: 500 }
    );
  }
}
