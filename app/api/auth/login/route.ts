import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import {
  createUserSession,
  SESSION_COOKIE_NAME,
  verifyPassword,
} from "@/lib/auth";
import { checkRateLimit, getClientIpFromHeaders } from "@/lib/rate-limit";
import { TURNSTILE_ACTIONS, verifyTurnstileFromRequest } from "@/lib/turnstile";

const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(6),
  rememberMe: z.boolean().optional().default(false),
});

export async function POST(request: NextRequest) {
  const ip = getClientIpFromHeaders(request.headers);
  const rl = checkRateLimit(`auth-login:${ip}`, 10, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many sign-in attempts. Please wait a minute and retry." },
      { status: 429 }
    );
  }

  try {
    const json = await request.json();
    const turnstile = await verifyTurnstileFromRequest(request, json, [
      TURNSTILE_ACTIONS.ADMIN_LOGIN,
    ]);
    if (!turnstile.ok) return turnstile.response;

    const parsed = loginSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid email or password format." }, { status: 400 });
    }

    const user = await db.user.findUnique({
      where: { email: parsed.data.email.toLowerCase() },
    });

    if (!user || user.role === "CUSTOMER") {
      return NextResponse.json({ error: "Invalid credentials." }, { status: 401 });
    }

    const valid = await verifyPassword(parsed.data.password, user.passwordHash);
    if (!valid) {
      return NextResponse.json({ error: "Invalid credentials." }, { status: 401 });
    }

    if (!user.isActive) {
      return NextResponse.json(
        {
          error:
            "Your staff account is pending administrator approval. Please ask an admin to activate your account in the CMS.",
        },
        { status: 403 }
      );
    }

    const { rawToken, expiresAt } = await createUserSession(user.id, {
      userAgent: request.headers.get("user-agent") || undefined,
      rememberMe: parsed.data.rememberMe,
    });

    await db.auditLog.create({
      data: {
        actorId: user.id,
        actorEmail: user.email,
        action: "STAFF_LOGIN",
        entityType: "User",
        entityId: user.id,
      },
    });

    const res = NextResponse.json({
      ok: true,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        title: user.title,
      },
    });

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
    console.error("Login error:", err);
    return NextResponse.json({ error: "Login failed" }, { status: 500 });
  }
}
