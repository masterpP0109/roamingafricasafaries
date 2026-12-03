import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { generateHighEntropyToken, hashToken } from "@/lib/auth";
import { getAppUrl } from "@/lib/brand";
import {
  getAdminNotificationRecipient,
  logAndDispatchTransactionalEmail,
  renderBrandedEmailText,
} from "@/lib/communications";
import { recordAnalyticsEvent } from "@/lib/analytics";
import { checkRateLimit, getClientIpFromHeaders } from "@/lib/rate-limit";
import { TURNSTILE_ACTIONS, verifyTurnstileFromRequest } from "@/lib/turnstile";

const enquirySchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(180),
  phone: z.string().trim().max(40).optional(),
  whatsapp: z.string().trim().max(40).optional(),
  contactChannel: z.enum(["WEB", "WHATSAPP", "EMAIL", "EXPERIENCE_PAGE", "PLANNER"]).default("WEB"),
  leadSource: z.string().max(60).default("WEBSITE"),
  motivation: z.string().max(80).optional(),
  travellerType: z.string().max(80).optional(),
  adultsCount: z.number().int().min(1).max(50).default(2),
  childrenCount: z.number().int().min(0).max(30).default(0),
  childAges: z.array(z.number().int().min(0).max(17)).default([]),
  accessibilityNeeds: z.string().max(300).optional(),
  travelDateMode: z.enum(["SPECIFIC", "FLEXIBLE", "MONTH", "UNDECIDED"]).default("FLEXIBLE"),
  preferredMonth: z.string().max(60).optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  durationDays: z.number().int().min(1).max(60).optional(),
  budgetTier: z.string().max(60).optional(),
  preferredStyle: z.string().max(80).optional(),
  selectedSlugs: z.array(z.string()).default([]),
  message: z.string().max(2000).optional(),
  marketingConsent: z.boolean().default(false),
});

export async function POST(request: NextRequest) {
  const ip = getClientIpFromHeaders(request.headers);
  const rl = checkRateLimit(`enquiries:${ip}`, 12, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many enquiry attempts. Please wait a minute and retry." },
      { status: 429 }
    );
  }

  try {
    const json = await request.json();
    const turnstile = await verifyTurnstileFromRequest(request, json, [
      TURNSTILE_ACTIONS.CONTACT_ENQUIRY,
      TURNSTILE_ACTIONS.ACCOMMODATION_ENQUIRY,
      TURNSTILE_ACTIONS.EXPERIENCE_ENQUIRY,
      TURNSTILE_ACTIONS.SAFARI_PLANNER,
    ]);
    if (!turnstile.ok) return turnstile.response;

    const parsed = enquirySchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please check the required fields.", issues: parsed.error.issues },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const referenceCode = `RAS-E-${Date.now().toString(36).toUpperCase()}-${Math.floor(
      100 + Math.random() * 900
    )}`;
    const rawResumeToken = generateHighEntropyToken(24);

    // Upsert customer record safely without overwriting existing phone if blank
    const customer = await db.customer.upsert({
      where: { email: d.email.toLowerCase() },
      update: {
        fullName: d.fullName,
        ...(d.phone ? { phone: d.phone } : {}),
        ...(d.whatsapp ? { whatsapp: d.whatsapp } : {}),
        marketingOptIn: d.marketingConsent,
      },
      create: {
        email: d.email.toLowerCase(),
        fullName: d.fullName,
        phone: d.phone,
        whatsapp: d.whatsapp,
        marketingOptIn: d.marketingConsent,
      },
    });

    // Estimate indicative value from selected experience prices on server
    let estimatedValueCents: number | null = null;
    if (d.selectedSlugs.length > 0) {
      const exps = await db.experience.findMany({
        where: { slug: { in: d.selectedSlugs } },
        select: { priceCents: true },
      });
      const sum = exps.reduce((acc, item) => acc + (item.priceCents ?? 0), 0);
      if (sum > 0) {
        estimatedValueCents = sum * (d.adultsCount + d.childrenCount);
      }
    }

    const defaultSpecialist = await db.user.findFirst({
      where: { role: "SPECIALIST", isActive: true },
      select: { id: true },
    });

    const enquiry = await db.enquiry.create({
      data: {
        referenceCode,
        customerId: customer.id,
        assignedUserId: defaultSpecialist?.id,
        fullName: d.fullName,
        email: d.email.toLowerCase(),
        phone: d.phone,
        whatsapp: d.whatsapp,
        contactChannel: d.contactChannel,
        leadSource: d.leadSource,
        motivation: d.motivation,
        travellerType: d.travellerType,
        adultsCount: d.adultsCount,
        childrenCount: d.childrenCount,
        childAges: d.childAges,
        accessibilityNeeds: d.accessibilityNeeds,
        travelDateMode: d.travelDateMode,
        preferredMonth: d.preferredMonth,
        startDate: d.startDate ? new Date(d.startDate) : null,
        endDate: d.endDate ? new Date(d.endDate) : null,
        durationDays: d.durationDays,
        budgetTier: d.budgetTier,
        preferredStyle: d.preferredStyle,
        selectedSlugs: d.selectedSlugs,
        message: d.message,
        estimatedValueCents,
        resumeTokenHash: hashToken(rawResumeToken),
        marketingConsent: d.marketingConsent,
      },
    });

    await logAndDispatchTransactionalEmail({
      recipient: customer.email,
      subject: `We received your safari enquiry (${enquiry.referenceCode})`,
      templateKey: "ENQUIRY_ACKNOWLEDGEMENT",
      bodyPreview: renderBrandedEmailText(
        `Thank you, ${d.fullName}`,
        `Our Victoria Falls travel specialists have received your enquiry (${enquiry.referenceCode}) for ${d.adultsCount} adult(s)${
          d.childrenCount > 0 ? ` and ${d.childrenCount} child(ren)` : ""
        }. A specialist will confirm availability and respond with your personalised safari quotation.`
      ),
      enquiryId: enquiry.id,
    });

    await logAndDispatchTransactionalEmail({
      recipient: getAdminNotificationRecipient(),
      replyTo: customer.email,
      subject: `[New Safari Enquiry] ${enquiry.referenceCode} — ${d.fullName}`,
      templateKey: "ADMIN_ENQUIRY_ALERT",
      bodyPreview: renderBrandedEmailText(
        `New Enquiry ${enquiry.referenceCode}`,
        [
          `Guest: ${d.fullName}`,
          `Email: ${customer.email}`,
          `Phone / WhatsApp: ${d.phone || d.whatsapp || "Not provided"}`,
          `Channel / Source: ${d.contactChannel} (${d.leadSource})`,
          `Party Size: ${d.adultsCount} adult(s)${d.childrenCount > 0 ? `, ${d.childrenCount} child(ren)` : ""}`,
          `Travel Dates: ${d.startDate || d.preferredMonth || d.travelDateMode}`,
          d.selectedSlugs.length > 0
            ? `Selected Items: ${d.selectedSlugs.join(", ")}`
            : null,
          d.message ? `Message: ${d.message}` : null,
        ]
          .filter(Boolean)
          .join("\n")
      ),
      enquiryId: enquiry.id,
    });

    await recordAnalyticsEvent({
      eventName: "submit_enquiry",
      properties: {
        channel: d.contactChannel,
        adultsCount: d.adultsCount,
        childrenCount: d.childrenCount,
        selectedCount: d.selectedSlugs.length,
      },
    });

    const appUrl = getAppUrl();
    return NextResponse.json(
      {
        ok: true,
        referenceCode: enquiry.referenceCode,
        resumeToken: rawResumeToken,
        resumeUrl: `${appUrl}/plan-my-safari?resume=${rawResumeToken}`,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Enquiry creation error:", err);
    return NextResponse.json(
      { error: "Unable to submit enquiry right now." },
      { status: 500 }
    );
  }
}
