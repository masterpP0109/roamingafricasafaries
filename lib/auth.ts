import crypto from "node:crypto";
import { cookies } from "next/headers";
import bcrypt from "bcryptjs";
import { UserRole } from "@prisma/client";
import { db } from "@/lib/db";

export const SESSION_COOKIE_NAME = "ras_session";
const SESSION_DURATION_MS = 7 * 24 * 60 * 60 * 1000;
const REMEMBER_ME_DURATION_MS = 30 * 24 * 60 * 60 * 1000;

export function hashToken(rawToken: string): string {
  return crypto.createHash("sha256").update(rawToken).digest("hex");
}

export function generateHighEntropyToken(bytes = 32): string {
  return crypto.randomBytes(bytes).toString("hex");
}

export function timingSafeTokenMatch(rawToken: string, storedHash: string): boolean {
  if (!rawToken || !storedHash) return false;
  const candidate = hashToken(rawToken);
  const a = Buffer.from(candidate, "hex");
  const b = Buffer.from(storedHash, "hex");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export function validatePasswordStrength(
  password: string
): { ok: true } | { ok: false; error: string } {
  if (typeof password !== "string" || password.length < 8) {
    return { ok: false, error: "Password must be at least 8 characters long." };
  }
  if (password.length > 128) {
    return { ok: false, error: "Password must not exceed 128 characters." };
  }
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    return {
      ok: false,
      error: "Password must include at least one letter and one number.",
    };
  }
  return { ok: true };
}

export async function createUserSession(
  userId: string,
  meta?: { ipAddress?: string; userAgent?: string; rememberMe?: boolean }
): Promise<{ rawToken: string; expiresAt: Date }> {
  const rawToken = generateHighEntropyToken(32);
  const tokenHash = hashToken(rawToken);
  const ttlMs = meta?.rememberMe ? REMEMBER_ME_DURATION_MS : SESSION_DURATION_MS;
  const expiresAt = new Date(Date.now() + ttlMs);

  await db.session.create({
    data: {
      userId,
      tokenHash,
      expiresAt,
      ipAddress: meta?.ipAddress,
      userAgent: meta?.userAgent,
    },
  });

  return { rawToken, expiresAt };
}

export async function getAuthenticatedUser() {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!rawToken) return null;

  const session = await db.session.findUnique({
    where: { tokenHash: hashToken(rawToken) },
    include: {
      user: {
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          title: true,
          isActive: true,
        },
      },
    },
  });

  if (!session || session.expiresAt < new Date() || !session.user.isActive) {
    return null;
  }

  return session.user;
}

export async function requireStaffRole(allowedRoles?: UserRole[]) {
  const user = await getAuthenticatedUser();
  if (!user) {
    return { ok: false as const, status: 401 as const, error: "Authentication required" };
  }
  if (user.role === UserRole.CUSTOMER) {
    return { ok: false as const, status: 403 as const, error: "Staff access required" };
  }
  if (allowedRoles && allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    return { ok: false as const, status: 403 as const, error: "Insufficient role permissions" };
  }
  return { ok: true as const, user };
}

export function canAccessFinance(role: UserRole): boolean {
  return role === UserRole.ADMIN || role === UserRole.FINANCE;
}

export function canManageCatalogue(role: UserRole): boolean {
  return role === UserRole.ADMIN || role === UserRole.EDITOR;
}
