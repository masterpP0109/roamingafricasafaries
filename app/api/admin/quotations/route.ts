import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { BookingStatus, EnquiryStage, QuotationStatus, UserRole } from "@prisma/client";
import {
  generateHighEntropyToken,
  hashToken,
  requireStaffRole,
} from "@/lib/auth";
import { db } from "@/lib/db";
import { getAppUrl } from "@/lib/brand";
import { logAndDispatchTransactionalEmail, renderBrandedEmailText } from "@/lib/communications";
import { recordAnalyticsEvent } from "@/lib/analytics";
import { getSiteWorkflowControls } from "@/lib/site-cms";

export async function GET() {
  const auth = await requireStaffRole();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const quotations = await db.quotation.findMany({
    orderBy: { createdAt: "desc" },
    take: 50,
    include: {
      customer: { select: { fullName: true, email: true } },
      versions: {
        orderBy: { versionNumber: "desc" },
        take: 1,
        select: {
          versionNumber: true,
          totalCents: true,
          depositPercent: true,
          isAcceptedSnapshot: true,
        },
      },
    },
  });

  const safe = quotations.map(({ accessTokenHash: _h, ...q }) => {
    void _h;
    return q;
  });

  return NextResponse.json({ quotations: safe });
}

const createQuoteSchema = z.object({
  enquiryId: z.string().optional(),
  bookingId: z.string().optional(),
  customerEmail: z.string().email(),
  travellerName: z.string().min(2).max(120),
  title: z.string().min(3).max(160),
  travelDateLabel: z.string().min(2).max(120),
  adultsCount: z.number().int().min(1).max(50).default(2),
  childrenCount: z.number().int().min(0).max(30).default(0),
  welcomeMessage: z.string().min(10).max(2000),
  routeSummary: z.string().min(3).max(400),
  depositPercent: z.number().int().min(10).max(100).optional(),
  validDays: z.number().int().min(1).max(60).default(14),
  items: z
    .array(
      z.object({
        title: z.string().min(2),
        quantity: z.number().int().min(1),
        unitPriceCents: z.number().int().min(0),
      })
    )
    .min(1),
});

export async function POST(request: NextRequest) {
  const auth = await requireStaffRole([
    UserRole.ADMIN,
    UserRole.SPECIALIST,
    UserRole.BOOKING_STAFF,
  ]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const json = await request.json();
    const parsed = createQuoteSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid quotation data", issues: parsed.error.issues },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const depositPercent =
      d.depositPercent ?? (await getSiteWorkflowControls()).defaultDepositPercent;
    const customer = await db.customer.upsert({
      where: { email: d.customerEmail.toLowerCase() },
      update: { fullName: d.travellerName },
      create: { email: d.customerEmail.toLowerCase(), fullName: d.travellerName },
    });

    const subtotalCents = d.items.reduce(
      (sum, item) => sum + item.quantity * item.unitPriceCents,
      0
    );

    const rawToken = generateHighEntropyToken(24);
    const referenceCode = `RAS-Q-${Date.now().toString(36).toUpperCase().slice(-5)}${Math.floor(
      10 + Math.random() * 89
    )}`;

    const quote = await db.quotation.create({
      data: {
        referenceCode,
        enquiryId: d.enquiryId || null,
        customerId: customer.id,
        assignedUserId: auth.user.id,
        title: d.title,
        travellerName: d.travellerName,
        travelDateLabel: d.travelDateLabel,
        adultsCount: d.adultsCount,
        childrenCount: d.childrenCount,
        status: QuotationStatus.SENT,
        accessTokenHash: hashToken(rawToken),
        tokenExpiresAt: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
        validUntil: new Date(Date.now() + d.validDays * 24 * 60 * 60 * 1000),
        versions: {
          create: {
            versionNumber: 1,
            welcomeMessage: d.welcomeMessage,
            routeSummary: d.routeSummary,
            dayByDaySnapshot: [
              {
                day: 1,
                title: d.title,
                details: d.routeSummary,
              },
            ],
            accommodationNotes: "Tailored accommodation & transfers per specialist notes.",
            transportNotes: "Victoria Falls coordinated road transfers included where stated.",
            inclusions: d.items.map((i) => `${i.title} (×${i.quantity})`),
            exclusions: ["International flights and travel insurance unless itemized"],
            cancellationTerms:
              "Operator cancellation conditions apply per confirmed services.",
            paymentSchedule: `${depositPercent}% deposit on acceptance; remaining balance 30 days prior to travel.`,
            depositPercent,
            subtotalCents,
            totalCents: subtotalCents,
            currency: "USD",
            items: {
              create: d.items.map((it, idx) => ({
                itemType: "EXPERIENCE",
                title: it.title,
                quantity: it.quantity,
                unitPriceCents: it.unitPriceCents,
                totalCents: it.quantity * it.unitPriceCents,
                sortOrder: idx + 1,
              })),
            },
          },
        },
      },
    });

    if (d.enquiryId) {
      await db.enquiry.update({
        where: { id: d.enquiryId },
        data: { stage: EnquiryStage.PROPOSAL_SENT },
      });
    }

    if (d.bookingId) {
      await db.booking.update({
        where: { id: d.bookingId },
        data: {
          quotationId: quote.id,
          bookingStatus: BookingStatus.QUOTE_SENT,
          totalCents: subtotalCents,
          subtotalCents,
        },
      });
    }

    const appUrl = getAppUrl();
    const storybookUrl = `${appUrl}/quote/${encodeURIComponent(
      quote.referenceCode
    )}?token=${encodeURIComponent(rawToken)}`;

    await logAndDispatchTransactionalEmail({
      recipient: customer.email,
      subject: `Your Personalised Safari Storybook — ${quote.referenceCode}`,
      templateKey: "QUOTATION_DELIVERY",
      bodyPreview: renderBrandedEmailText(
        `Your Safari Storybook (${quote.referenceCode})`,
        `Dear ${d.travellerName}, view and accept your tailored proposal at: ${storybookUrl}`
      ),
      quotationId: quote.id,
      enquiryId: d.enquiryId,
    });

    await recordAnalyticsEvent({
      eventName: "quote_sent",
      properties: { itemCount: d.items.length },
    });

    return NextResponse.json(
      {
        quotation: { id: quote.id, referenceCode: quote.referenceCode },
        storybookUrl,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Create quotation error:", err);
    return NextResponse.json({ error: "Unable to create quotation" }, { status: 500 });
  }
}
