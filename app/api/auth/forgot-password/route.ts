import { NextRequest, NextResponse } from "next/server";
import { UserRole } from "@prisma/client";
import { z } from "zod";
import { db } from "@/lib/db";
import { generateHighEntropyToken, hashToken } from "@/lib/auth";
import { getAppUrl } from "@/lib/brand";
import { logAndDispatchTransactionalEmail } from "@/lib/communications";
import { checkRateLimit, getClientIpFromHeaders } from "@/lib/rate-limit";
import { TURNSTILE_ACTIONS, verifyTurnstileFromRequest } from "@/lib/turnstile";

const forgotSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address."),
});

const RESET_TTL_MS = 60 * 60 * 1000;

export async function POST(request: NextRequest) {
  const ip = getClientIpFromHeaders(request.headers);
  const rl = checkRateLimit(`auth-forgot:${ip}`, 5, 15 * 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many reset requests. Please wait 15 minutes and retry." },
      { status: 429 }
    );
  }

  try {
    const json = await request.json();
    const turnstile = await verifyTurnstileFromRequest(request, json, [
      TURNSTILE_ACTIONS.ADMIN_FORGOT_PASSWORD,
    ]);
    if (!turnstile.ok) return turnstile.response;

    const parsed = forgotSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please provide a valid email address." },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase();
    const user = await db.user.findUnique({
      where: { email },
      select: { id: true, email: true, name: true, role: true },
    });

    if (user && user.role !== UserRole.CUSTOMER) {
      const rawToken = generateHighEntropyToken(32);
      const tokenHash = hashToken(rawToken);
      const expiresAt = new Date(Date.now() + RESET_TTL_MS);

      await db.$transaction([
        db.passwordResetToken.deleteMany({
          where: { userId: user.id, usedAt: null },
        }),
        db.passwordResetToken.create({
          data: {
            userId: user.id,
            tokenHash,
            expiresAt,
          },
        }),
        db.auditLog.create({
          data: {
            actorId: user.id,
            actorEmail: user.email,
            action: "PASSWORD_RESET_REQUESTED",
            entityType: "User",
            entityId: user.id,
          },
        }),
      ]);

      const resetUrl = `${getAppUrl()}/admin/reset-password?token=${rawToken}`;
      await logAndDispatchTransactionalEmail({
        recipient: user.email,
        templateKey: "PASSWORD_RESET",
        subject: "Reset your Roaming Africa Safaris CMS Password",
        heading: "CMS Password Reset Request",
        bodyPreview: [
          `Hello ${user.name},`,
          ``,
          `We received a request to reset the password for your Roaming Africa Safaris Operations CMS account.`,
          ``,
          `Reset your password using the link below (valid for 60 minutes):`,
          resetUrl,
          ``,
          `Reset token (if entering manually in the Reset modal): ${rawToken}`,
          ``,
          `If you did not request a password reset, you can safely ignore this email.`,
        ].join("\n"),
      }).catch(() => {});
    }

    return NextResponse.json({
      ok: true,
      message:
        "If a staff account matches that email, password reset instructions have been sent. Check your inbox and spam folder.",
    });
  } catch (err) {
    console.error("Forgot password error:", err);
    return NextResponse.json(
      { error: "Unable to process password reset request." },
      { status: 500 }
    );
  }
}
