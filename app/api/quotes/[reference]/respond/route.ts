import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { BookingStatus, PaymentStatus, QuotationStatus } from "@prisma/client";
import { db } from "@/lib/db";
import { generateHighEntropyToken, hashToken, timingSafeTokenMatch } from "@/lib/auth";
import { computeDepositAndBalance } from "@/lib/money";
import { resolveEffectiveDepositPercent } from "@/lib/pricing";
import {
  getAdminNotificationRecipient,
  logAndDispatchTransactionalEmail,
  renderBrandedEmailText,
} from "@/lib/communications";
import { recordAnalyticsEvent } from "@/lib/analytics";

const respondSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("REQUEST_REVISION"),
    token: z.string().min(10),
    note: z.string().trim().min(3).max(1500),
  }),
  z.object({
    action: z.literal("ACCEPT"),
    token: z.string().min(10),
    acceptedByName: z.string().trim().min(2).max(120),
  }),
]);

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ reference: string }> }
) {
  try {
    const { reference } = await context.params;
    const json = await request.json();
    const parsed = respondSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid request payload" }, { status: 400 });
    }

    const quotation = await db.quotation.findUnique({
      where: { referenceCode: reference },
      include: {
        customer: true,
        versions: {
          orderBy: { versionNumber: "desc" },
          include: { items: { orderBy: { sortOrder: "asc" } } },
        },
      },
    });

    if (!quotation) {
      return NextResponse.json({ error: "Quotation not found" }, { status: 404 });
    }

    if (
      !timingSafeTokenMatch(parsed.data.token, quotation.accessTokenHash) ||
      quotation.tokenExpiresAt < new Date()
    ) {
      return NextResponse.json({ error: "Invalid or expired security token" }, { status: 403 });
    }

    const latestVersion = quotation.versions[0];
    if (!latestVersion) {
      return NextResponse.json({ error: "Quotation has no version" }, { status: 409 });
    }

    if (parsed.data.action === "REQUEST_REVISION") {
      await db.$transaction([
        db.quotation.update({
          where: { id: quotation.id },
          data: {
            status: QuotationStatus.REVISION_REQUESTED,
            revisionNote: parsed.data.note,
          },
        }),
        db.auditLog.create({
          data: {
            action: "QUOTATION_REVISION_REQUESTED",
            entityType: "Quotation",
            entityId: quotation.id,
            details: { note: parsed.data.note },
          },
        }),
      ]);

      await logAndDispatchTransactionalEmail({
        recipient: getAdminNotificationRecipient(),
        replyTo: quotation.customer.email,
        subject: `[Quote Revision Requested] ${quotation.referenceCode} — ${quotation.travellerName}`,
        templateKey: "QUOTATION_REVISION_REQUESTED",
        bodyPreview: renderBrandedEmailText(
          `Revision Requested (${quotation.referenceCode})`,
          [
            `Traveller: ${quotation.travellerName} (${quotation.customer.email})`,
            `Quotation: ${quotation.title}`,
            `Client Note:\n${parsed.data.note}`,
          ].join("\n\n")
        ),
        quotationId: quotation.id,
      });

      return NextResponse.json({ ok: true, status: QuotationStatus.REVISION_REQUESTED });
    }

    // ACCEPT action — creates immutable snapshot & Booking in QUOTE_ACCEPTED
    const acceptData = parsed.data;
    if (quotation.validUntil < new Date()) {
      return NextResponse.json(
        { error: "This quotation has expired. Please request a refreshed version." },
        { status: 409 }
      );
    }

    const { effectiveDepositPercent } = resolveEffectiveDepositPercent(
      latestVersion.depositPercent,
      quotation.startDate
    );
    const { depositCents } = computeDepositAndBalance(
      latestVersion.totalCents,
      effectiveDepositPercent
    );

    const rawPassportToken = generateHighEntropyToken(24);
    const bookingRef = `RAS-B-${Date.now().toString(36).toUpperCase().slice(-5)}${Math.floor(
      10 + Math.random() * 89
    )}`;

    const result = await db.$transaction(async (tx) => {
      // Lock the accepted version snapshot immutably
      await tx.quotationVersion.update({
        where: { id: latestVersion.id },
        data: {
          isAcceptedSnapshot: true,
          acceptedAt: new Date(),
          acceptedByName: acceptData.acceptedByName,
        },
      });

      await tx.quotation.update({
        where: { id: quotation.id },
        data: {
          status: QuotationStatus.ACCEPTED,
          acceptedVersion: latestVersion.versionNumber,
          acceptedAt: new Date(),
        },
      });

      const existingBooking = await tx.booking.findFirst({
        where: { quotationId: quotation.id },
      });

      const booking = existingBooking
        ? await tx.booking.update({
            where: { id: existingBooking.id },
            data: {
              bookingStatus: BookingStatus.QUOTE_ACCEPTED,
              paymentStatus:
                existingBooking.paidCents > 0
                  ? existingBooking.paymentStatus
                  : PaymentStatus.AWAITING_PAYMENT,
              subtotalCents: latestVersion.subtotalCents,
              feesCents: latestVersion.feesCents,
              discountCents: latestVersion.discountCents,
              totalCents: latestVersion.totalCents,
              depositPercent: effectiveDepositPercent,
              depositRequiredCents: depositCents,
              cancellationTerms: latestVersion.cancellationTerms,
              itinerarySnapshot: latestVersion.dayByDaySnapshot as object,
            },
          })
        : await tx.booking.create({
            data: {
              referenceCode: bookingRef,
              customerId: quotation.customerId,
              quotationId: quotation.id,
              assignedUserId: quotation.assignedUserId,
              bookingStatus: BookingStatus.QUOTE_ACCEPTED,
              paymentStatus: PaymentStatus.AWAITING_PAYMENT,
              title: quotation.title,
              travelDateLabel: quotation.travelDateLabel,
              startDate: quotation.startDate,
              endDate: quotation.endDate,
              adultsCount: quotation.adultsCount,
              childrenCount: quotation.childrenCount,
              currency: latestVersion.currency,
              subtotalCents: latestVersion.subtotalCents,
              feesCents: latestVersion.feesCents,
              discountCents: latestVersion.discountCents,
              totalCents: latestVersion.totalCents,
              depositPercent: effectiveDepositPercent,
              depositRequiredCents: depositCents,
              cancellationTerms: latestVersion.cancellationTerms,
              itinerarySnapshot: latestVersion.dayByDaySnapshot as object,
              passportTokenHash: hashToken(rawPassportToken),
              passportExpiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
              items: {
                create: latestVersion.items.map((it) => ({
                  title: it.title,
                  description: it.description,
                  quantity: it.quantity,
                  unitPriceCents: it.unitPriceCents,
                  totalCents: it.totalCents,
                })),
              },
            },
          });

      await tx.auditLog.create({
        data: {
          action: "QUOTATION_ACCEPTED",
          entityType: "Quotation",
          entityId: quotation.id,
          details: {
            acceptedVersion: latestVersion.versionNumber,
            acceptedByName: acceptData.acceptedByName,
            bookingReference: booking.referenceCode,
            totalCents: latestVersion.totalCents,
          },
        },
      });

      return booking;
    });

    await logAndDispatchTransactionalEmail({
      recipient: quotation.customer.email,
      subject: `Quotation Accepted — ${quotation.referenceCode}`,
      templateKey: "QUOTATION_ACCEPTED",
      bodyPreview: renderBrandedEmailText(
        `Quotation ${quotation.referenceCode} Accepted`,
        `You accepted Version ${latestVersion.versionNumber} for ${quotation.title}. Your booking reference is ${result.referenceCode}. Proceed to Checkout to complete your deposit or full payment.`
      ),
      quotationId: quotation.id,
      bookingId: result.id,
    });

    await logAndDispatchTransactionalEmail({
      recipient: getAdminNotificationRecipient(),
      replyTo: quotation.customer.email,
      subject: `[Quote Accepted] ${quotation.referenceCode} → ${result.referenceCode}`,
      templateKey: "ADMIN_BOOKING_ALERT",
      bodyPreview: renderBrandedEmailText(
        `Quotation Accepted (${quotation.referenceCode})`,
        [
          `Accepted By: ${acceptData.acceptedByName} (${quotation.customer.email})`,
          `Quotation: ${quotation.referenceCode} (Version ${latestVersion.versionNumber})`,
          `Booking Reference: ${result.referenceCode}`,
          `Total Value: ${latestVersion.currency} ${(latestVersion.totalCents / 100).toFixed(2)}`,
        ].join("\n")
      ),
      quotationId: quotation.id,
      bookingId: result.id,
    });

    await recordAnalyticsEvent({
      eventName: "quote_accepted",
      dedupeKey: `quote-accepted-${quotation.id}`,
      properties: { version: latestVersion.versionNumber },
    });

    return NextResponse.json({
      ok: true,
      bookingReference: result.referenceCode,
      checkoutUrl: `/checkout?quote=${encodeURIComponent(quotation.referenceCode)}&token=${encodeURIComponent(
        parsed.data.token
      )}`,
    });
  } catch (err) {
    console.error("Quotation respond error:", err);
    return NextResponse.json({ error: "Unable to process quotation response" }, { status: 500 });
  }
}
