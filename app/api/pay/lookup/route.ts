import { NextRequest, NextResponse } from "next/server";
import { PaymentRequestStatus } from "@prisma/client";
import { z } from "zod";
import { hashToken } from "@/lib/auth";
import { db } from "@/lib/db";
import { decryptPaymentToken } from "@/lib/payment-requests";
import { checkRateLimit, getClientIpFromHeaders } from "@/lib/rate-limit";

const lookupSchema = z.discriminatedUnion("mode", [
  z.object({
    mode: z.literal("REFERENCE"),
    referenceCode: z.string().trim().min(3).max(80),
    email: z.string().trim().email().max(180),
  }),
  z.object({
    mode: z.literal("TOKEN"),
    tokenOrUrl: z.string().trim().min(8).max(600),
  }),
]);

function extractPaymentToken(input: string): string {
  const trimmed = input.trim();
  if (!trimmed) return "";
  const match = trimmed.match(/\/pay\/([^/?#]+)/i);
  if (match && match[1]) {
    try {
      return decodeURIComponent(match[1]);
    } catch {
      return match[1];
    }
  }
  return trimmed;
}

export async function POST(request: NextRequest) {
  const ip = getClientIpFromHeaders(request.headers);
  const rl = checkRateLimit(`pay-lookup:${ip}`, 12, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many lookup attempts. Please wait a minute and retry." },
      { status: 429 }
    );
  }

  try {
    const json = await request.json();
    const parsed = lookupSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please provide valid payment lookup details." },
        { status: 400 }
      );
    }

    const d = parsed.data;

    if (d.mode === "REFERENCE") {
      const req = await db.paymentRequest.findFirst({
        where: {
          referenceCode: d.referenceCode.toUpperCase(),
          clientEmail: { equals: d.email, mode: "insensitive" },
          status: { not: PaymentRequestStatus.DRAFT },
        },
        select: {
          referenceCode: true,
          encryptedToken: true,
        },
      });

      const rawToken = req ? decryptPaymentToken(req.encryptedToken) : null;
      if (!req || !rawToken) {
        return NextResponse.json(
          {
            error:
              "No active payment request matched that reference code and email address.",
          },
          { status: 404 }
        );
      }

      return NextResponse.json({
        ok: true,
        referenceCode: req.referenceCode,
        redirectUrl: `/pay/${encodeURIComponent(rawToken)}`,
      });
    }

    const rawToken = extractPaymentToken(d.tokenOrUrl);
    if (!rawToken) {
      return NextResponse.json(
        { error: "Invalid or unavailable payment link/token." },
        { status: 404 }
      );
    }

    const req = await db.paymentRequest.findUnique({
      where: { tokenHash: hashToken(rawToken) },
      select: {
        referenceCode: true,
        status: true,
      },
    });

    if (!req || req.status === PaymentRequestStatus.DRAFT) {
      return NextResponse.json(
        { error: "Invalid or unavailable payment link/token." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      ok: true,
      referenceCode: req.referenceCode,
      redirectUrl: `/pay/${encodeURIComponent(rawToken)}`,
    });
  } catch (err) {
    console.error("Payment lookup error:", err);
    return NextResponse.json(
      { error: "Unable to look up payment request right now." },
      { status: 500 }
    );
  }
}

