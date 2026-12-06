import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { UserRole } from "@prisma/client";
import { z } from "zod";
import { db } from "@/lib/db";
import {
  createUserSession,
  hashPassword,
  SESSION_COOKIE_NAME,
  validatePasswordStrength,
} from "@/lib/auth";
import {
  getAdminNotificationRecipient,
  logAndDispatchTransactionalEmail,
} from "@/lib/communications";
import { getAppUrl } from "@/lib/brand";
import { checkRateLimit, getClientIpFromHeaders } from "@/lib/rate-limit";
import { TURNSTILE_ACTIONS, verifyTurnstileFromRequest } from "@/lib/turnstile";

const registerSchema = z.object({
  name: z.string().trim().min(2, "Full name must be at least 2 characters.").max(120),
  email: z.string().trim().email("Please provide a valid staff email address.").max(160),
  title: z.string().trim().max(100).optional(),
  password: z.string().min(8).max(128),
  confirmPassword: z.string().min(1),
  inviteCode: z.string().trim().max(120).optional(),
});

function timingSafeInviteMatch(candidate: string, configured: string): boolean {
  const a = crypto.createHash("sha256").update(candidate).digest();
  const b = crypto.createHash("sha256").update(configured).digest();
  return crypto.timingSafeEqual(a, b);
}

export async function POST(request: NextRequest) {
  const ip = getClientIpFromHeaders(request.headers);
  const rl = checkRateLimit(`auth-register:${ip}`, 5, 15 * 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many sign-up attempts. Please wait 15 minutes and retry." },
      { status: 429 }
    );
  }

  try {
    const json = await request.json();
    const turnstile = await verifyTurnstileFromRequest(request, json, [
      TURNSTILE_ACTIONS.ADMIN_REGISTER,
    ]);
    if (!turnstile.ok) return turnstile.response;

    const parsed = registerSchema.safeParse(json);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0]?.message || "Invalid sign-up details.";
      return NextResponse.json({ error: firstIssue }, { status: 400 });
    }

    const strength = validatePasswordStrength(parsed.data.password);
    if (!strength.ok) {
      return NextResponse.json({ error: strength.error }, { status: 400 });
    }

    if (parsed.data.password !== parsed.data.confirmPassword) {
      return NextResponse.json(
        { error: "Passwords do not match." },
        { status: 400 }
      );
    }

    const normalizedEmail = parsed.data.email.toLowerCase();
    const existing = await db.user.findUnique({
      where: { email: normalizedEmail },
      select: { id: true },
    });
    if (existing) {
      return NextResponse.json(
        {
          error:
            "An account with this email already exists. Try signing in or using Forgot Password.",
        },
        { status: 409 }
      );
    }

    const activeStaffCount = await db.user.count({
      where: {
        isActive: true,
        role: { not: UserRole.CUSTOMER },
      },
    });

    const configuredInvite = process.env.CMS_SIGNUP_INVITE_CODE?.trim() || "";
    const providedInvite = parsed.data.inviteCode?.trim() || "";

    let assignedRole: UserRole = UserRole.EDITOR;
    let activateNow = false;

    if (activeStaffCount === 0) {
      assignedRole = UserRole.ADMIN;
      activateNow = true;
    } else if (configuredInvite) {
      if (!providedInvite || !timingSafeInviteMatch(providedInvite, configuredInvite)) {
        return NextResponse.json(
          {
            error:
              "A valid staff invite code is required to activate immediately. Request one from an administrator.",
          },
          { status: 403 }
        );
      }
      assignedRole = UserRole.EDITOR;
      activateNow = true;
    } else {
      assignedRole = UserRole.EDITOR;
      activateNow = false;
    }

    const passwordHash = await hashPassword(parsed.data.password);
    const created = await db.user.create({
      data: {
        email: normalizedEmail,
        name: parsed.data.name,
        title: parsed.data.title?.trim() || "CMS Content Editor",
        role: assignedRole,
        passwordHash,
        isActive: activateNow,
      },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        title: true,
        isActive: true,
      },
    });

    await db.auditLog.create({
      data: {
        actorId: created.id,
        actorEmail: created.email,
        action: activateNow ? "STAFF_SIGNUP_ACTIVATED" : "STAFF_SIGNUP_REQUESTED",
        entityType: "User",
        entityId: created.id,
        details: {
          role: created.role,
          isActive: created.isActive,
        },
      },
    });

    if (!activateNow) {
      const adminUrl = `${getAppUrl()}/admin`;
      await logAndDispatchTransactionalEmail({
        recipient: getAdminNotificationRecipient(),
        templateKey: "STAFF_ACCOUNT_ALERT",
        subject: `CMS Staff Account Approval Request — ${created.name}`,
        heading: "New CMS Staff Account Pending Approval",
        bodyPreview: [
          `A new team member has registered for CMS access and is awaiting administrator approval:`,
          ``,
          `Name: ${created.name}`,
          `Email: ${created.email}`,
          `Title: ${created.title || "CMS Content Editor"}`,
          `Requested Role: ${created.role}`,
          ``,
          `Review and activate this account in the Staff & Accounts tab: ${adminUrl}`,
        ].join("\n"),
      }).catch(() => {});

      return NextResponse.json(
        {
          ok: true,
          pendingApproval: true,
          message:
            "Account created! An administrator has been notified to approve and activate your CMS access.",
        },
        { status: 201 }
      );
    }

    const { rawToken, expiresAt } = await createUserSession(created.id, {
      userAgent: request.headers.get("user-agent") || undefined,
    });

    const res = NextResponse.json(
      {
        ok: true,
        pendingApproval: false,
        user: created,
        message: "Account created and activated. Redirecting to Operations Console...",
      },
      { status: 201 }
    );

    const isHttps =
      request.nextUrl.protocol === "https:" ||
      request.headers.get("x-forwarded-proto") === "https";

    res.cookies.set(SESSION_COOKIE_NAME, rawToken, {
      httpOnly: true,
      sameSite: "lax",
      secure: isHttps,
      path: "/",
      expires: expiresAt,
    });

    return res;
  } catch (err) {
    console.error("Staff registration error:", err);
    return NextResponse.json(
      { error: "Unable to create account right now." },
      { status: 500 }
    );
  }
}
