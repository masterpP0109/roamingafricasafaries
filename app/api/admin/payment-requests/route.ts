import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { PaymentRequestStatus, UserRole } from "@prisma/client";
import { generateHighEntropyToken, hashToken, requireStaffRole } from "@/lib/auth";
import {
  isUnallocatedPaymentRequest,
  parseDirectPaymentMeta,
} from "@/lib/customer-portal-token";
import { db } from "@/lib/db";
import {
  buildPaymentRequestWhatsAppUrl,
  buildPublicPaymentUrl,
  computePaymentRequestTotals,
  decryptPaymentToken,
  encryptPaymentToken,
  formatMoney,
  SUPPORTED_PAYMENT_CURRENCIES,
} from "@/lib/payment-requests";
import {
  logAndDispatchTransactionalEmail,
  renderBrandedEmailText,
} from "@/lib/communications";

export async function GET(request: NextRequest) {
  const auth = await requireStaffRole([
    UserRole.ADMIN,
    UserRole.FINANCE,
    UserRole.SPECIALIST,
    UserRole.BOOKING_STAFF,
  ]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { searchParams } = request.nextUrl;
  const statusParam = searchParams.get("status")?.trim() || "";
  const scopeParam = searchParams.get("scope")?.trim() || "";
  const q = searchParams.get("q")?.trim() || "";

  const where: Record<string, unknown> = {};
  if (
    statusParam &&
    Object.values(PaymentRequestStatus).includes(
      statusParam as PaymentRequestStatus
    )
  ) {
    where.status = statusParam as PaymentRequestStatus;
  }
  if (scopeParam === "unallocated") {
    where.bookingId = null;
    where.quotationId = null;
    if (!statusParam) {
      where.status = {
        notIn: [PaymentRequestStatus.DRAFT, PaymentRequestStatus.CANCELLED],
      };
    }
  }
  if (q) {
    where.OR = [
      { referenceCode: { contains: q, mode: "insensitive" } },
      { clientName: { contains: q, mode: "insensitive" } },
      { clientEmail: { contains: q, mode: "insensitive" } },
      { title: { contains: q, mode: "insensitive" } },
    ];
  }

  const [requests, summaryRows] = await Promise.all([
    db.paymentRequest.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: 100,
      include: {
        items: { orderBy: { sortOrder: "asc" } },
        allocations: { orderBy: { createdAt: "desc" } },
        booking: { select: { id: true, referenceCode: true, title: true } },
      },
    }),
    db.paymentRequest.findMany({
      where: { status: { not: PaymentRequestStatus.CANCELLED } },
      select: {
        bookingId: true,
        quotationId: true,
        totalCents: true,
        paidCents: true,
        refundedCents: true,
        status: true,
        currency: true,
      },
    }),
  ]);

  const enriched = requests.map((r) => {
    const rawToken = decryptPaymentToken(r.encryptedToken);
    const paymentUrl = rawToken ? buildPublicPaymentUrl(rawToken) : null;
    const outstandingCents = Math.max(0, r.totalCents - r.paidCents);
    const payableCents = Math.min(r.amountDueCents, outstandingCents);
    const meta = parseDirectPaymentMeta(r.internalNotes);
    const whatsappUrl = paymentUrl
      ? buildPaymentRequestWhatsAppUrl({
          phone: r.clientPhone,
          referenceCode: r.referenceCode,
          title: r.title,
          amountFormatted: formatMoney(payableCents, r.currency),
          paymentUrl,
        })
      : null;

    return {
      ...r,
      encryptedToken: undefined,
      tokenHash: undefined,
      outstandingCents,
      paymentUrl,
      whatsappUrl,
      isUnallocated: isUnallocatedPaymentRequest(r),
      isDirectPayment:
        meta.isDirectPayment || r.referenceCode.startsWith("RAS-DIR-"),
      customerSuppliedRef: meta.customerReference,
    };
  });

  const unallocatedRows = summaryRows.filter(
    (r) =>
      r.status !== PaymentRequestStatus.DRAFT &&
      isUnallocatedPaymentRequest(r)
  );

  const kpis = {
    totalCount: summaryRows.length,
    activeLinksCount: summaryRows.filter((r) =>
      (
        [
          PaymentRequestStatus.PENDING,
          PaymentRequestStatus.AWAITING_PAYMENT,
          PaymentRequestStatus.PROCESSING,
          PaymentRequestStatus.PARTIALLY_PAID,
        ] as PaymentRequestStatus[]
      ).includes(r.status)
    ).length,
    totalRequestedUsdCents: summaryRows
      .filter((r) => r.currency === "USD")
      .reduce((acc, r) => acc + r.totalCents, 0),
    totalCollectedUsdCents: summaryRows
      .filter((r) => r.currency === "USD")
      .reduce((acc, r) => acc + r.paidCents, 0),
    totalOutstandingUsdCents: summaryRows
      .filter((r) => r.currency === "USD")
      .reduce((acc, r) => acc + Math.max(0, r.totalCents - r.paidCents), 0),
    unallocatedCount: unallocatedRows.length,
    unallocatedPaidUsdCents: unallocatedRows
      .filter((r) => r.currency === "USD")
      .reduce((acc, r) => acc + r.paidCents, 0),
  };

  return NextResponse.json({ paymentRequests: enriched, kpis });
}

const createPaymentRequestSchema = z.object({
  referenceCode: z.string().trim().min(3).max(40).optional(),
  clientName: z.string().trim().min(2).max(150),
  clientEmail: z.string().trim().email(),
  clientPhone: z.string().trim().max(40).optional().nullable(),
  clientCountry: z.string().trim().max(80).optional().nullable(),
  bookingReference: z.string().trim().max(40).optional().nullable(),
  quotationReference: z.string().trim().max(40).optional().nullable(),
  title: z.string().trim().min(3).max(200),
  description: z.string().trim().max(1500).optional().nullable(),
  serviceDateLabel: z.string().trim().max(120).optional().nullable(),
  notesToClient: z.string().trim().max(1500).optional().nullable(),
  internalNotes: z.string().trim().max(1500).optional().nullable(),
  paymentMode: z
    .enum(["FULL", "DEPOSIT", "PARTIAL", "BALANCE"])
    .default("FULL"),
  currency: z.enum(SUPPORTED_PAYMENT_CURRENCIES).default("USD"),
  discountCents: z.number().int().min(0).default(0),
  taxCents: z.number().int().min(0).default(0),
  amountDueCents: z.number().int().min(100).optional(),
  allowPartialPayment: z.boolean().default(false),
  status: z
    .enum([PaymentRequestStatus.DRAFT, PaymentRequestStatus.PENDING])
    .default(PaymentRequestStatus.PENDING),
  paymentDeadline: z.string().optional().nullable(),
  expiresAt: z.string().optional().nullable(),
  sendEmailNow: z.boolean().default(false),
  items: z
    .array(
      z.object({
        title: z.string().trim().min(1).max(200),
        description: z.string().trim().max(400).optional().nullable(),
        quantity: z.number().int().min(1).max(500),
        unitPriceCents: z.number().int().min(0),
      })
    )
    .min(1),
});

export async function POST(request: NextRequest) {
  const auth = await requireStaffRole([
    UserRole.ADMIN,
    UserRole.FINANCE,
    UserRole.SPECIALIST,
  ]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const json = await request.json();
    const parsed = createPaymentRequestSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Invalid payment request details",
          issues: parsed.error.issues,
        },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const totals = computePaymentRequestTotals(
      d.items,
      d.discountCents,
      d.taxCents
    );

    const amountDueCents =
      d.paymentMode === "FULL"
        ? totals.totalCents
        : Math.min(d.amountDueCents ?? totals.totalCents, totals.totalCents);

    if (amountDueCents <= 0) {
      return NextResponse.json(
        { error: "Payable amount due must be greater than zero." },
        { status: 400 }
      );
    }

    let bookingId: string | null = null;
    if (d.bookingReference) {
      const booking = await db.booking.findUnique({
        where: { referenceCode: d.bookingReference },
        select: { id: true },
      });
      if (booking) bookingId = booking.id;
    }

    let quotationId: string | null = null;
    if (d.quotationReference) {
      const quote = await db.quotation.findUnique({
        where: { referenceCode: d.quotationReference },
        select: { id: true },
      });
      if (quote) quotationId = quote.id;
    }

    const customer = await db.customer.upsert({
      where: { email: d.clientEmail.toLowerCase() },
      update: {
        fullName: d.clientName,
        ...(d.clientPhone ? { phone: d.clientPhone } : {}),
        ...(d.clientCountry ? { country: d.clientCountry } : {}),
      },
      create: {
        email: d.clientEmail.toLowerCase(),
        fullName: d.clientName,
        phone: d.clientPhone || null,
        country: d.clientCountry || null,
      },
    });

    const rawToken = generateHighEntropyToken(24);
    const tokenHash = hashToken(rawToken);
    const encryptedToken = encryptPaymentToken(rawToken);

    const referenceCode =
      d.referenceCode ||
      `RAS-PR-${Date.now().toString(36).toUpperCase().slice(-6)}`;

    const paymentDeadline = d.paymentDeadline
      ? new Date(d.paymentDeadline)
      : null;
    const expiresAt = d.expiresAt
      ? new Date(d.expiresAt)
      : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

    const created = await db.paymentRequest.create({
      data: {
        referenceCode,
        tokenHash,
        encryptedToken,
        createdById: auth.user.id,
        customerId: customer.id,
        bookingId,
        quotationId,
        clientName: d.clientName,
        clientEmail: d.clientEmail.toLowerCase(),
        clientPhone: d.clientPhone || null,
        clientCountry: d.clientCountry || null,
        title: d.title,
        description: d.description || null,
        serviceDateLabel: d.serviceDateLabel || null,
        notesToClient: d.notesToClient || null,
        internalNotes: d.internalNotes || null,
        paymentMode: d.paymentMode,
        currency: d.currency,
        subtotalCents: totals.subtotalCents,
        discountCents: totals.discountCents,
        taxCents: totals.taxCents,
        totalCents: totals.totalCents,
        amountDueCents,
        paidCents: 0,
        refundedCents: 0,
        allowPartialPayment: d.allowPartialPayment,
        status: d.status,
        paymentDeadline,
        expiresAt,
        items: {
          create: totals.normalizedItems,
        },
      },
      include: {
        items: { orderBy: { sortOrder: "asc" } },
      },
    });

    await db.auditLog.create({
      data: {
        actorId: auth.user.id,
        actorEmail: auth.user.email,
        action: "PAYMENT_REQUEST_CREATED",
        entityType: "PaymentRequest",
        entityId: created.id,
        details: {
          referenceCode: created.referenceCode,
          currency: created.currency,
          totalCents: created.totalCents,
          amountDueCents: created.amountDueCents,
          paymentMode: created.paymentMode,
        },
      },
    });

    const paymentUrl = buildPublicPaymentUrl(rawToken);
    const whatsappUrl = buildPaymentRequestWhatsAppUrl({
      phone: created.clientPhone,
      referenceCode: created.referenceCode,
      title: created.title,
      amountFormatted: formatMoney(created.amountDueCents, created.currency),
      paymentUrl,
    });

    if (d.sendEmailNow && created.status !== PaymentRequestStatus.DRAFT) {
      await logAndDispatchTransactionalEmail({
        recipient: created.clientEmail,
        subject: `Payment Request ${created.referenceCode} — ${created.title}`,
        templateKey: "PAYMENT_REQUEST",
        bodyPreview: renderBrandedEmailText(
          `Payment Request (${created.referenceCode})`,
          [
            `Dear ${created.clientName},`,
            `Your payment request for "${created.title}" is ready.`,
            `Total Booking Value: ${formatMoney(created.totalCents, created.currency)}`,
            `Amount Requested Now: ${formatMoney(created.amountDueCents, created.currency)}`,
            `Secure Payment Link: ${paymentUrl}`,
          ].join("\n\n")
        ),
        paymentRequestId: created.id,
      });
    }

    return NextResponse.json(
      {
        paymentRequest: {
          ...created,
          encryptedToken: undefined,
          tokenHash: undefined,
        },
        paymentUrl,
        whatsappUrl,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Create payment request error:", err);
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Unable to create payment request",
      },
      { status: 400 }
    );
  }
}
