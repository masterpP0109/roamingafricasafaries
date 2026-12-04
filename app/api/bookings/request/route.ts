import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  BookingMode,
  BookingStatus,
  EnquiryStage,
  PaymentStatus,
} from "@prisma/client";
import { db } from "@/lib/db";
import {
  generateHighEntropyToken,
  hashToken,
  timingSafeTokenMatch,
} from "@/lib/auth";
import {
  calculateExperiencePrice,
  detectBasketConflicts,
  PricingValidationError,
  resolveEffectiveDepositPercent,
} from "@/lib/pricing";
import { computeDepositAndBalance } from "@/lib/money";
import { getAppUrl, buildWhatsAppUrl } from "@/lib/brand";
import {
  getAdminNotificationRecipient,
  logAndDispatchTransactionalEmail,
  renderBrandedEmailText,
} from "@/lib/communications";
import { recordAnalyticsEvent } from "@/lib/analytics";
import { checkRateLimit, getClientIpFromHeaders } from "@/lib/rate-limit";
import { TURNSTILE_ACTIONS, verifyTurnstileFromRequest } from "@/lib/turnstile";

const basketItemSchema = z.object({
  id: z.string().optional(),
  type: z.enum(["experience", "journey"]),
  slug: z.string().min(1),
  title: z.string().min(1),
  preferredDate: z.string().optional().default(""),
  timeSlot: z
    .enum(["MORNING", "AFTERNOON", "EVENING", "FULL_DAY", "FLEXIBLE"])
    .default("FLEXIBLE"),
  adultsCount: z.number().int().min(1).max(50),
  childrenCount: z.number().int().min(0).max(30).default(0),
  childAges: z.array(z.number().int().min(0).max(17)).default([]),
  variantId: z.string().optional().nullable(),
  residencyTier: z.enum(["ZIMBABWEAN", "SADC", "INTERNATIONAL"]).optional().nullable(),
});

const requestSchema = z.object({
  items: z.array(basketItemSchema).min(1),
  traveller: z.object({
    firstName: z.string().trim().min(1).max(80),
    lastName: z.string().trim().min(1).max(80),
    email: z.string().trim().email().max(180),
    phone: z.string().trim().min(5).max(40),
    country: z.string().trim().max(80).optional(),
    accommodationLocation: z.string().trim().max(180).optional(),
    accommodationNotBooked: z.boolean().default(false),
    specialRequirements: z.string().trim().max(1500).optional(),
  }),
});

export async function GET(request: NextRequest) {
  const ref = request.nextUrl.searchParams.get("ref") || "";
  const token = request.nextUrl.searchParams.get("token") || "";

  if (!ref || !token) {
    return NextResponse.json(
      { error: "Booking reference and private security token are required." },
      { status: 403 }
    );
  }

  const booking = await db.booking.findUnique({
    where: { referenceCode: ref.toUpperCase() },
    include: {
      customer: { select: { fullName: true, email: true, phone: true, country: true } },
      items: {
        select: {
          id: true,
          title: true,
          description: true,
          quantity: true,
          unitPriceCents: true,
          totalCents: true,
          supplierStatus: true,
        },
      },
      quotation: {
        select: {
          referenceCode: true,
          status: true,
        },
      },
    },
  });

  if (
    !booking ||
    !timingSafeTokenMatch(token, booking.passportTokenHash) ||
    booking.passportExpiresAt < new Date()
  ) {
    return NextResponse.json(
      { error: "Invalid or expired booking request link." },
      { status: 403 }
    );
  }

  const { passportTokenHash: _hidden, ...safeBooking } = booking;
  void _hidden;

  return NextResponse.json({ booking: safeBooking });
}

export async function POST(request: NextRequest) {
  const ip = getClientIpFromHeaders(request.headers);
  const rl = checkRateLimit(`booking-req:${ip}`, 10, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many booking requests. Please wait a minute and retry." },
      { status: 429 }
    );
  }

  try {
    const json = await request.json();
    const turnstile = await verifyTurnstileFromRequest(request, json, [
      TURNSTILE_ACTIONS.BOOKING_REQUEST,
    ]);
    if (!turnstile.ok) return turnstile.response;

    const parsed = requestSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Please complete all required traveller and itinerary fields.",
          issues: parsed.error.issues,
        },
        { status: 400 }
      );
    }

    const { items, traveller } = parsed.data;
    const fullName = `${traveller.firstName} ${traveller.lastName}`.trim();

    const policySetting = await db.siteSetting.findUnique({
      where: { key: "commercial_policy" },
    });
    const baseDepositPercent =
      typeof (policySetting?.value as { defaultDepositPercent?: number } | null)
        ?.defaultDepositPercent === "number"
        ? (policySetting?.value as { defaultDepositPercent: number }).defaultDepositPercent
        : 30;

    // Resolve authoritative prices & eligibility from PostgreSQL
    const resolvedItems: Array<{
      experienceId?: string;
      title: string;
      description: string;
      quantity: number;
      unitPriceCents: number;
      totalCents: number;
      preferredDate: string;
      timeSlot: "MORNING" | "AFTERNOON" | "EVENING" | "FULL_DAY" | "FLEXIBLE";
      durationHours: number;
      minAge: number;
      childAges: number[];
    }> = [];

    let maxAdults = 2;
    let maxChildren = 0;
    const earliestDates: Date[] = [];

    for (const item of items) {
      maxAdults = Math.max(maxAdults, item.adultsCount);
      maxChildren = Math.max(maxChildren, item.childrenCount);
      if (item.preferredDate) {
        const dt = new Date(item.preferredDate);
        if (!Number.isNaN(dt.getTime())) earliestDates.push(dt);
      }

      if (item.type === "experience") {
        const exp = await db.experience.findUnique({
          where: { slug: item.slug },
          include: {
            ageBands: {
              orderBy: { minAge: "asc" },
              select: {
                label: true,
                minAge: true,
                maxAge: true,
                percentOfAdult: true,
                fixedPriceCents: true,
                requiresConfirmation: true,
                note: true,
              },
            },
            variants: {
              where: { isActive: true },
              orderBy: { sortOrder: "asc" },
              select: {
                id: true,
                name: true,
                priceCents: true,
                statutoryFeeCents: true,
                minParticipants: true,
                isDefault: true,
                isActive: true,
              },
            },
          },
        });
        if (!exp) {
          return NextResponse.json(
            { error: `Experience "${item.title}" not found.` },
            { status: 404 }
          );
        }

        const calc = calculateExperiencePrice(exp, {
          adultsCount: item.adultsCount,
          childrenCount: item.childrenCount,
          childAges: item.childAges,
          depositPercent: baseDepositPercent,
          travelDate: item.preferredDate || undefined,
          variantId: item.variantId,
          residencyTier: item.residencyTier,
        });

        const totalParticipants = item.adultsCount + item.childrenCount;
        const perPersonApprox =
          totalParticipants > 0 ? Math.round(calc.totalCents / totalParticipants) : 0;

        resolvedItems.push({
          experienceId: exp.id,
          title: calc.selectedVariantName
            ? `${exp.title} (${calc.selectedVariantName})`
            : exp.title,
          description: `${item.preferredDate || "Flexible date"} · ${item.timeSlot} · ${
            item.adultsCount
          } adult(s)${
            item.childrenCount > 0 ? `, ${item.childrenCount} child(ren)` : ""
          }${calc.residencyTier ? ` · ${calc.residencyTier} entry tier` : ""}`,
          quantity: totalParticipants,
          unitPriceCents: perPersonApprox,
          totalCents: calc.totalCents,
          preferredDate: item.preferredDate,
          timeSlot: item.timeSlot,
          durationHours: exp.durationHours,
          minAge: exp.minAge,
          childAges: item.childAges,
        });
      } else {
        const journey = await db.safariJourney.findUnique({
          where: { slug: item.slug },
        });
        if (!journey) {
          return NextResponse.json(
            { error: `Safari package "${item.title}" not found.` },
            { status: 404 }
          );
        }
        const totalParticipants = item.adultsCount + item.childrenCount;
        const unit = journey.indicativePriceCents ?? 0;
        resolvedItems.push({
          title: journey.title,
          description: `${item.preferredDate || "Flexible dates"} · ${
            journey.durationDays
          }-day package · ${item.adultsCount} adult(s)${
            item.childrenCount > 0 ? `, ${item.childrenCount} child(ren)` : ""
          }`,
          quantity: totalParticipants,
          unitPriceCents: unit,
          totalCents: unit * totalParticipants,
          preferredDate: item.preferredDate,
          timeSlot: item.timeSlot,
          durationHours: journey.durationDays * 8,
          minAge: 0,
          childAges: item.childAges,
        });
      }
    }

    const conflicts = detectBasketConflicts(
      resolvedItems.map((it, idx) => ({
        id: String(idx),
        slug: items[idx].slug,
        title: it.title,
        preferredDate: it.preferredDate,
        timeSlot: it.timeSlot,
        durationHours: it.durationHours,
        minAge: it.minAge,
        childAges: it.childAges,
      }))
    );

    const blockingErrors = conflicts.filter((c) => c.severity === "ERROR");
    if (blockingErrors.length > 0) {
      return NextResponse.json(
        { error: blockingErrors[0].message, conflicts },
        { status: 422 }
      );
    }

    const subtotalCents = resolvedItems.reduce((acc, it) => acc + it.totalCents, 0);
    const startDate =
      earliestDates.length > 0
        ? new Date(Math.min(...earliestDates.map((d) => d.getTime())))
        : null;

    const { effectiveDepositPercent } = resolveEffectiveDepositPercent(
      baseDepositPercent,
      startDate
    );
    const { depositCents } = computeDepositAndBalance(
      subtotalCents,
      effectiveDepositPercent
    );

    const customer = await db.customer.upsert({
      where: { email: traveller.email.toLowerCase() },
      update: {
        fullName,
        phone: traveller.phone,
        whatsapp: traveller.phone,
        ...(traveller.country ? { country: traveller.country } : {}),
      },
      create: {
        email: traveller.email.toLowerCase(),
        fullName,
        phone: traveller.phone,
        whatsapp: traveller.phone,
        country: traveller.country,
      },
    });

    const defaultSpecialist = await db.user.findFirst({
      where: { role: "SPECIALIST", isActive: true },
      select: { id: true },
    });

    const bookingRef = `RAS-${new Date().getFullYear()}-${Date.now()
      .toString(36)
      .toUpperCase()
      .slice(-4)}${Math.floor(10 + Math.random() * 89)}`;
    const enquiryRef = `RAS-E-${Date.now().toString(36).toUpperCase().slice(-5)}`;
    const rawStatusToken = generateHighEntropyToken(24);
    const rawResumeToken = generateHighEntropyToken(20);

    const pickupText = traveller.accommodationNotBooked
      ? "Accommodation not yet booked"
      : traveller.accommodationLocation || "To be confirmed";

    const travelDateLabel =
      earliestDates.length > 0
        ? earliestDates
            .sort((a, b) => a.getTime() - b.getTime())[0]
            .toISOString()
            .slice(0, 10)
        : "Flexible Dates";

    const created = await db.$transaction(async (tx) => {
      const enquiry = await tx.enquiry.create({
        data: {
          referenceCode: enquiryRef,
          customerId: customer.id,
          assignedUserId: defaultSpecialist?.id,
          fullName,
          email: customer.email,
          phone: traveller.phone,
          whatsapp: traveller.phone,
          contactChannel: "MY_SAFARI_BASKET",
          leadSource: "BASKET_CHECKOUT_REQUEST",
          stage: EnquiryStage.NEW_ENQUIRY,
          adultsCount: maxAdults,
          childrenCount: maxChildren,
          startDate,
          selectedSlugs: items.map((i) => i.slug),
          estimatedValueCents: subtotalCents,
          message: [
            `Pickup / Lodge: ${pickupText}`,
            traveller.specialRequirements
              ? `Notes: ${traveller.specialRequirements}`
              : null,
          ]
            .filter(Boolean)
            .join(" | "),
          resumeTokenHash: hashToken(rawResumeToken),
        },
      });

      const booking = await tx.booking.create({
        data: {
          referenceCode: bookingRef,
          customerId: customer.id,
          assignedUserId: defaultSpecialist?.id,
          bookingMode: BookingMode.ASSISTED,
          bookingStatus: BookingStatus.AVAILABILITY_PENDING,
          paymentStatus: PaymentStatus.NOT_REQUESTED,
          title:
            resolvedItems.length === 1
              ? resolvedItems[0].title
              : `Custom Victoria Falls Safari (${resolvedItems.length} items)`,
          travelDateLabel,
          startDate,
          adultsCount: maxAdults,
          childrenCount: maxChildren,
          currency: "USD",
          subtotalCents,
          feesCents: 0,
          discountCents: 0,
          totalCents: subtotalCents,
          depositPercent: effectiveDepositPercent,
          depositRequiredCents: depositCents,
          cancellationTerms:
            "Subject to individual supplier availability and operator cancellation rules confirmed in your personalised safari quotation.",
          pickupDetails: pickupText,
          itinerarySnapshot: resolvedItems.map((it, idx) => ({
            day: idx + 1,
            title: it.title,
            pickup: pickupText,
            notes: it.description,
          })),
          passportTokenHash: hashToken(rawStatusToken),
          passportExpiresAt: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000),
          items: {
            create: resolvedItems.map((it) => ({
              experienceId: it.experienceId,
              title: it.title,
              description: it.description,
              quantity: it.quantity,
              unitPriceCents: it.unitPriceCents,
              totalCents: it.totalCents,
              supplierStatus: "PENDING",
            })),
          },
        },
      });

      await tx.auditLog.create({
        data: {
          action: "BOOKING_REQUEST_SUBMITTED",
          entityType: "Booking",
          entityId: booking.id,
          details: {
            referenceCode: booking.referenceCode,
            enquiryRef: enquiry.referenceCode,
            itemCount: resolvedItems.length,
            subtotalCents,
          },
        },
      });

      return { booking, enquiry };
    });

    const appUrl = getAppUrl();
    const statusUrl = `/booking/request/${encodeURIComponent(
      created.booking.referenceCode
    )}?token=${encodeURIComponent(rawStatusToken)}`;

    await logAndDispatchTransactionalEmail({
      recipient: customer.email,
      subject: `Your safari request has been received (${created.booking.referenceCode})`,
      templateKey: "REQUEST_ACKNOWLEDGEMENT",
      bodyPreview: renderBrandedEmailText(
        `Request Received — ${created.booking.referenceCode}`,
        `Thank you for planning with Roaming Africa Safaris. Our Victoria Falls desk is verifying operator availability for your ${resolvedItems.length} selected item(s). Track progress here: ${appUrl}${statusUrl}`
      ),
      enquiryId: created.enquiry.id,
      bookingId: created.booking.id,
    });

    await logAndDispatchTransactionalEmail({
      recipient: getAdminNotificationRecipient(),
      replyTo: customer.email,
      subject: `[New Booking Request] ${created.booking.referenceCode} — ${fullName}`,
      templateKey: "ADMIN_BOOKING_ALERT",
      bodyPreview: renderBrandedEmailText(
        `New Booking Request (${created.booking.referenceCode})`,
        [
          `Guest: ${fullName} (${customer.email} · ${traveller.phone})`,
          `Travel Date: ${travelDateLabel}`,
          `Pickup / Lodge: ${pickupText}`,
          `Estimated Subtotal: USD ${(subtotalCents / 100).toFixed(2)}`,
          `Items (${resolvedItems.length}):\n${resolvedItems
            .map((it) => `- ${it.title}: ${it.description}`)
            .join("\n")}`,
          traveller.specialRequirements
            ? `Special Requirements: ${traveller.specialRequirements}`
            : null,
        ]
          .filter(Boolean)
          .join("\n\n")
      ),
      enquiryId: created.enquiry.id,
      bookingId: created.booking.id,
    });

    await recordAnalyticsEvent({
      eventName: "submit_booking_request",
      properties: {
        itemCount: resolvedItems.length,
        estimatedCents: subtotalCents,
      },
    });

    const whatsappUrl = buildWhatsAppUrl(
      `Hello Roaming Africa Safaris, I just submitted booking request ${created.booking.referenceCode} (${resolvedItems.length} item(s), estimated activity subtotal USD ${(subtotalCents / 100).toFixed(2)}).`
    );

    return NextResponse.json(
      {
        ok: true,
        referenceCode: created.booking.referenceCode,
        statusUrl,
        whatsappUrl,
        conflicts,
      },
      { status: 201 }
    );
  } catch (err) {
    if (err instanceof PricingValidationError) {
      return NextResponse.json({ error: err.message }, { status: 422 });
    }
    console.error("Booking request error:", err);
    return NextResponse.json(
      { error: "Unable to submit booking request right now." },
      { status: 500 }
    );
  }
}
