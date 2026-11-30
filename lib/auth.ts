import crypto from "node:crypto";
import { cookies } from "next/headers";
import bcrypt from "bcryptjs";
import { UserRole } from "@prisma/client";
import { db } from "@/lib/db";

export const SESSION_COOKIE_NAME = "ras_session";
const SESSION_DURATION_MS = 7 * 24 * 60 * 60 * 1000;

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

export async function createUserSession(
  userId: string,
  meta?: { ipAddress?: string; userAgent?: string }
): Promise<{ rawToken: string; expiresAt: Date }> {
  const rawToken = generateHighEntropyToken(32);
  const tokenHash = hashToken(rawToken);
  const expiresAt = new Date(Date.now() + SESSION_DURATION_MS);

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
