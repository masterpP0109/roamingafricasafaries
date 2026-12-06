import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  BookingMode,
  BookingStatus,
  PaymentAttemptStatus,
  PaymentProvider,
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
  isWithin30DaysOfTravel,
  PricingValidationError,
  resolveEffectiveDepositPercent,
} from "@/lib/pricing";
import { computeDepositAndBalance, computeRemainingBalance } from "@/lib/money";
import { getAppUrl } from "@/lib/brand";
import { getPaymentAdapter } from "@/lib/payments/registry";
import {
  getAdminNotificationRecipient,
  logAndDispatchTransactionalEmail,
  renderBrandedEmailText,
} from "@/lib/communications";
import { recordAnalyticsEvent } from "@/lib/analytics";
import { checkRateLimit, getClientIpFromHeaders } from "@/lib/rate-limit";
import { TURNSTILE_ACTIONS, verifyTurnstileFromRequest } from "@/lib/turnstile";
import { getSiteWorkflowControls } from "@/lib/site-cms";

const checkoutSchema = z.object({
  idempotencyKey: z.string().min(8).max(120),
  provider: z.nativeEnum(PaymentProvider),
  paymentChoice: z.enum(["DEPOSIT", "FULL", "BALANCE"]),
  acceptedTerms: z.literal(true),

  // Mode A: Quotation Checkout
  quoteReference: z.string().optional(),
  quoteToken: z.string().optional(),

  // Mode B: Booking Balance Checkout
  bookingReference: z.string().optional(),
  passportToken: z.string().optional(),

  // Mode C: Instant Experience Checkout (only when experience.bookingMode === INSTANT & approved/verified)
  experienceSlug: z.string().optional(),
  adultsCount: z.number().int().min(1).max(50).optional(),
  childrenCount: z.number().int().min(0).max(30).optional(),
  childAges: z.array(z.number().int().min(0).max(17)).optional(),
  variantId: z.string().optional(),
  residencyTier: z.enum(["ZIMBABWEAN", "SADC", "INTERNATIONAL"]).optional(),
  travelDate: z.string().optional(),

  traveller: z.object({
    fullName: z.string().trim().min(2).max(120),
    email: z.string().trim().email().max(180),
    phone: z.string().trim().min(5).max(40),
    country: z.string().trim().max(80).optional(),
    dietaryOrNotes: z.string().max(600).optional(),
  }),
});

export async function POST(request: NextRequest) {
  const ip = getClientIpFromHeaders(request.headers);
  const rl = checkRateLimit(`checkout-init:${ip}`, 12, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many checkout attempts. Please wait a minute and retry." },
      { status: 429 }
    );
  }

  try {
    const json = await request.json();
    const turnstile = await verifyTurnstileFromRequest(request, json, [
      TURNSTILE_ACTIONS.CHECKOUT_INITIATE,
    ]);
    if (!turnstile.ok) return turnstile.response;

    const parsed = checkoutSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please complete all required checkout fields and accept booking terms.", issues: parsed.error.issues },
        { status: 400 }
      );
    }

    const d = parsed.data;

    // 1. Idempotency check
    const existingAttempt = await db.paymentAttempt.findUnique({
      where: { idempotencyKey: d.idempotencyKey },
      include: { booking: { select: { referenceCode: true } } },
    });
    if (existingAttempt) {
      return NextResponse.json({
        ok: true,
        deduped: true,
        bookingReference: existingAttempt.booking.referenceCode,
        merchantReference: existingAttempt.merchantReference,
        provider: existingAttempt.provider,
        redirectUrl: existingAttempt.redirectUrl,
        instructions: existingAttempt.instructions,
      });
    }

    const workflow = await getSiteWorkflowControls();
    if (!workflow.onlinePaymentsEnabled) {
      return NextResponse.json(
        { error: "Online payment initiation is temporarily unavailable." },
        { status: 503 }
      );
    }

    const adapter = getPaymentAdapter(d.provider);
    if (!adapter.isConfigured()) {
      return NextResponse.json(
        {
          error: `${adapter.displayName} is awaiting merchant credentials and is not active yet. Please select Bank Transfer / EFT or request a specialist payment link.`,
          notConfigured: true,
        },
        { status: 400 }
      );
    }

    let bookingId = "";
    let bookingReference = "";
    let rawPassportTokenForResponse: string | undefined;
    let amountCents = 0;
    let paymentType = "DEPOSIT";
    let description = "Roaming Africa Safaris Booking";

    // Path A: Paying an accepted/valid Quotation Storybook
    if (d.quoteReference && d.quoteToken) {
      const quotation = await db.quotation.findUnique({
        where: { referenceCode: d.quoteReference },
        include: {
          versions: {
            orderBy: { versionNumber: "desc" },
            include: { items: true },
          },
          bookings: { orderBy: { createdAt: "desc" }, take: 1 },
        },
      });

      if (
        !quotation ||
        !timingSafeTokenMatch(d.quoteToken, quotation.accessTokenHash) ||
        quotation.tokenExpiresAt < new Date()
      ) {
        return NextResponse.json(
          { error: "Invalid or expired quotation token." },
          { status: 403 }
        );
      }

      const activeVersion =
        quotation.versions.find((v) => v.isAcceptedSnapshot) || quotation.versions[0];
      if (!activeVersion) {
        return NextResponse.json({ error: "Quotation has no version." }, { status: 409 });
      }

      const { effectiveDepositPercent } = resolveEffectiveDepositPercent(
        activeVersion.depositPercent,
        quotation.startDate
      );
      const { depositCents } = computeDepositAndBalance(
        activeVersion.totalCents,
        effectiveDepositPercent
      );

      let booking = quotation.bookings[0];
      if (!booking) {
        const rawPassportToken = generateHighEntropyToken(24);
        rawPassportTokenForResponse = rawPassportToken;
        booking = await db.booking.create({
          data: {
            referenceCode: `RAS-B-${Date.now().toString(36).toUpperCase().slice(-5)}${Math.floor(
              10 + Math.random() * 89
            )}`,
            customerId: quotation.customerId,
            quotationId: quotation.id,
            assignedUserId: quotation.assignedUserId,
            bookingMode: BookingMode.ASSISTED,
            bookingStatus: BookingStatus.QUOTE_ACCEPTED,
            paymentStatus: PaymentStatus.AWAITING_PAYMENT,
            title: quotation.title,
            travelDateLabel: quotation.travelDateLabel,
            startDate: quotation.startDate,
            endDate: quotation.endDate,
            adultsCount: quotation.adultsCount,
            childrenCount: quotation.childrenCount,
            currency: activeVersion.currency,
            subtotalCents: activeVersion.subtotalCents,
            feesCents: activeVersion.feesCents,
            discountCents: activeVersion.discountCents,
            totalCents: activeVersion.totalCents,
            depositPercent: effectiveDepositPercent,
            depositRequiredCents: depositCents,
            cancellationTerms: activeVersion.cancellationTerms,
            itinerarySnapshot: activeVersion.dayByDaySnapshot as object,
            passportTokenHash: hashToken(rawPassportToken),
            passportExpiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
            items: {
              create: activeVersion.items.map((it) => ({
                title: it.title,
                description: it.description,
                quantity: it.quantity,
                unitPriceCents: it.unitPriceCents,
                totalCents: it.totalCents,
              })),
            },
          },
        });
      }

      const remaining = computeRemainingBalance(booking.totalCents, booking.paidCents);
      if (remaining <= 0) {
        return NextResponse.json(
          { error: "This booking is already fully paid." },
          { status: 409 }
        );
      }

      bookingId = booking.id;
      bookingReference = booking.referenceCode;
      description = booking.title;
      const mustPayFull =
        isWithin30DaysOfTravel(booking.startDate) ||
        booking.depositPercent >= 100 ||
        d.paymentChoice === "FULL" ||
        remaining <= booking.depositRequiredCents;

      if (mustPayFull) {
        amountCents = remaining;
        paymentType = booking.paidCents > 0 ? "BALANCE" : "FULL";
      } else {
        amountCents = Math.min(remaining, booking.depositRequiredCents);
        paymentType = "DEPOSIT";
      }
    }
    // Path B: Paying remaining balance on an existing Booking (via Journey Passport)
    else if (d.bookingReference && d.passportToken) {
      const booking = await db.booking.findUnique({
        where: { referenceCode: d.bookingReference },
      });
      if (
        !booking ||
        !timingSafeTokenMatch(d.passportToken, booking.passportTokenHash) ||
        booking.passportExpiresAt < new Date()
      ) {
        return NextResponse.json({ error: "Invalid Journey Passport credentials." }, { status: 403 });
      }
      const remaining = computeRemainingBalance(booking.totalCents, booking.paidCents);
      if (remaining <= 0) {
        return NextResponse.json({ error: "No balance remains on this booking." }, { status: 409 });
      }
      bookingId = booking.id;
      bookingReference = booking.referenceCode;
      amountCents = remaining;
      paymentType = "BALANCE";
      description = `${booking.title} — Balance Payment`;
    }
    // Path C: Instant Booking (ONLY if experience.bookingMode === INSTANT, pricing APPROVED, fees confirmed & not expired)
    else if (d.experienceSlug) {
      const exp = await db.experience.findUnique({
        where: { slug: d.experienceSlug },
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
        return NextResponse.json({ error: "Experience not found" }, { status: 404 });
      }
      if (exp.bookingMode !== BookingMode.INSTANT) {
        return NextResponse.json(
          {
            error:
              "This experience requires specialist availability confirmation before payment. Please submit an availability request instead.",
          },
          { status: 409 }
        );
      }

      const calc = calculateExperiencePrice(exp, {
        adultsCount: d.adultsCount ?? 2,
        childrenCount: d.childrenCount ?? 0,
        childAges: d.childAges,
        variantId: d.variantId,
        residencyTier: d.residencyTier,
        travelDate: d.travelDate,
      });
      if (!calc.autoCheckoutEligibility.eligible || calc.isQuoteOnly || calc.totalCents <= 0) {
        return NextResponse.json(
          {
            error:
              calc.autoCheckoutEligibility.reasons[0] ||
              "This product requires a custom quotation before payment.",
            reasons: calc.autoCheckoutEligibility.reasons,
          },
          { status: 409 }
        );
      }

      const customer = await db.customer.upsert({
        where: { email: d.traveller.email.toLowerCase() },
        update: {
          fullName: d.traveller.fullName,
          phone: d.traveller.phone,
          country: d.traveller.country,
        },
        create: {
          email: d.traveller.email.toLowerCase(),
          fullName: d.traveller.fullName,
          phone: d.traveller.phone,
          country: d.traveller.country,
        },
      });

      const rawPassportToken = generateHighEntropyToken(24);
      rawPassportTokenForResponse = rawPassportToken;

      const createdBooking = await db.booking.create({
        data: {
          referenceCode: `RAS-B-${Date.now().toString(36).toUpperCase().slice(-5)}${Math.floor(
            10 + Math.random() * 89
          )}`,
          customerId: customer.id,
          bookingMode: BookingMode.INSTANT,
          bookingStatus: BookingStatus.RESERVATION_HELD,
          paymentStatus: PaymentStatus.AWAITING_PAYMENT,
          title: exp.title,
          travelDateLabel: d.travelDate || "Date to be confirmed",
          adultsCount: calc.adultsCount,
          childrenCount: calc.childrenCount,
          currency: "USD",
          subtotalCents: calc.subtotalCents,
          feesCents: calc.statutoryFeesCents,
          totalCents: calc.totalCents,
          depositPercent: calc.depositPercent,
          depositRequiredCents: calc.depositCents,
          cancellationTerms:
            "Standard Victoria Falls operator cancellation conditions apply.",
          passportTokenHash: hashToken(rawPassportToken),
          passportExpiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
          expiresAt: new Date(Date.now() + 30 * 60 * 1000),
          items: {
            create: calc.lineItems.map((li) => ({
              experienceId: exp.id,
              title: li.title,
              quantity: li.quantity,
              unitPriceCents: li.unitPriceCents,
              totalCents: li.totalCents,
            })),
          },
        },
      });

      bookingId = createdBooking.id;
      bookingReference = createdBooking.referenceCode;
      amountCents = d.paymentChoice === "FULL" ? calc.totalCents : calc.depositCents;
      paymentType = d.paymentChoice === "FULL" ? "FULL" : "DEPOSIT";
      description = exp.title;
    } else {
      return NextResponse.json(
        { error: "Missing quotation, booking passport, or instant experience reference." },
        { status: 400 }
      );
    }

    const appUrl = getAppUrl();
    const merchantReference = `RAS-PAY-${Date.now().toString(36).toUpperCase()}-${Math.floor(
      100 + Math.random() * 900
    )}`;

    const webhookSlugMap: Record<PaymentProvider, string> = {
      PAYNOW: "paynow",
      PESEPAY: "pesepay",
      DPO_PAY: "dpo",
      ZB_SMILE_PAY: "zb-smilepay",
      BANK_TRANSFER: "manual",
    };
    const webhookSlug = webhookSlugMap[d.provider];

    const initResult = await adapter.initiatePayment({
      merchantReference,
      amountCents,
      currency: "USD",
      description,
      customerEmail: d.traveller.email,
      customerName: d.traveller.fullName,
      returnUrl: `${appUrl}/booking/confirmation?ref=${encodeURIComponent(
        bookingReference
      )}&attempt=${encodeURIComponent(merchantReference)}`,
      resultUrl: `${appUrl}/api/payments/webhook/${webhookSlug}`,
    });

    if (!initResult.ok) {
      return NextResponse.json(
        { error: initResult.reason, notConfigured: initResult.notConfigured },
        { status: 400 }
      );
    }

    await db.$transaction([
      db.paymentAttempt.create({
        data: {
          bookingId,
          merchantReference,
          idempotencyKey: d.idempotencyKey,
          provider: d.provider,
          paymentType,
          amountCents,
          currency: "USD",
          status: PaymentAttemptStatus.PENDING,
          gatewayRef: initResult.gatewayRef,
          pollUrl: initResult.pollUrl,
          redirectUrl: initResult.redirectUrl,
          instructions: initResult.instructions,
          rawInitResponse: (initResult.rawResponse || {}) as object,
        },
      }),
      db.booking.update({
        where: { id: bookingId },
        data: { paymentStatus: PaymentStatus.PROCESSING },
      }),
      db.auditLog.create({
        data: {
          action: "CHECKOUT_PAYMENT_INITIATED",
          entityType: "Booking",
          entityId: bookingId,
          details: {
            merchantReference,
            provider: d.provider,
            amountCents,
            paymentType,
          },
        },
      }),
    ]);

    if (initResult.mode === "MANUAL_INSTRUCTION" && initResult.instructions) {
      await logAndDispatchTransactionalEmail({
        recipient: d.traveller.email,
        subject: `Bank Transfer Instructions — ${bookingReference} (${merchantReference})`,
        templateKey: "PAYMENT_INSTRUCTIONS",
        bodyPreview: renderBrandedEmailText(
          `Payment Instructions (${bookingReference})`,
          [
            `Dear ${d.traveller.fullName},`,
            `Please complete your ${paymentType.toLowerCase()} transfer for ${description}.`,
            initResult.instructions,
          ].join("\n\n")
        ),
        bookingId,
      });

      await logAndDispatchTransactionalEmail({
        recipient: getAdminNotificationRecipient(),
        replyTo: d.traveller.email,
        subject: `[Bank Transfer Initiated] ${bookingReference} — ${merchantReference}`,
        templateKey: "ADMIN_PAYMENT_ALERT",
        bodyPreview: renderBrandedEmailText(
          `Bank Transfer Initiated (${bookingReference})`,
          [
            `Guest: ${d.traveller.fullName} (${d.traveller.email})`,
            `Payment Reference: ${merchantReference}`,
            `Amount Due: USD ${(amountCents / 100).toFixed(2)} (${paymentType})`,
            `Description: ${description}`,
          ].join("\n")
        ),
        bookingId,
      });
    }

    await recordAnalyticsEvent({
      eventName: "begin_checkout",
      properties: {
        provider: d.provider,
        paymentType,
      },
    });

    return NextResponse.json({
      ok: true,
      bookingReference,
      merchantReference,
      provider: d.provider,
      mode: initResult.mode,
      amountCents,
      redirectUrl: initResult.redirectUrl,
      instructions: initResult.instructions,
      confirmationUrl: `/booking/confirmation?ref=${encodeURIComponent(
        bookingReference
      )}&attempt=${encodeURIComponent(merchantReference)}${
        rawPassportTokenForResponse
          ? `&passportToken=${encodeURIComponent(rawPassportTokenForResponse)}`
          : ""
      }`,
    });
  } catch (err) {
    if (err instanceof PricingValidationError) {
      return NextResponse.json({ error: err.message }, { status: 422 });
    }
    console.error("Checkout initiation error:", err);
    return NextResponse.json(
      { error: "Unable to initiate checkout." },
      { status: 500 }
    );
  }
}
