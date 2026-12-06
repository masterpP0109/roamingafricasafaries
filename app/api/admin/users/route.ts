import { NextRequest, NextResponse } from "next/server";
import { UserRole } from "@prisma/client";
import { z } from "zod";
import {
  hashPassword,
  requireStaffRole,
  validatePasswordStrength,
} from "@/lib/auth";
import { db } from "@/lib/db";

const createUserSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(160),
  role: z.enum([
    UserRole.ADMIN,
    UserRole.EDITOR,
    UserRole.SPECIALIST,
    UserRole.BOOKING_STAFF,
    UserRole.FINANCE,
  ]),
  title: z.string().trim().max(100).optional(),
  password: z.string().min(8).max(128),
  isPublicGuide: z.boolean().optional().default(false),
});

export async function GET() {
  const auth = await requireStaffRole([UserRole.ADMIN]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const users = await db.user.findMany({
    where: { role: { not: UserRole.CUSTOMER } },
    orderBy: [{ isActive: "asc" }, { createdAt: "desc" }],
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      title: true,
      isActive: true,
      isPublicGuide: true,
      createdAt: true,
    },
  });

  return NextResponse.json({ users });
}

export async function POST(request: NextRequest) {
  const auth = await requireStaffRole([UserRole.ADMIN]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const json = await request.json();
  const parsed = createUserSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid staff user fields." },
      { status: 400 }
    );
  }

  const strength = validatePasswordStrength(parsed.data.password);
  if (!strength.ok) {
    return NextResponse.json({ error: strength.error }, { status: 400 });
  }

  const email = parsed.data.email.toLowerCase();
  const exists = await db.user.findUnique({ where: { email }, select: { id: true } });
  if (exists) {
    return NextResponse.json(
      { error: "A user with this email already exists." },
      { status: 409 }
    );
  }

  const passwordHash = await hashPassword(parsed.data.password);
  const user = await db.user.create({
    data: {
      email,
      name: parsed.data.name,
      role: parsed.data.role,
      title: parsed.data.title?.trim() || null,
      passwordHash,
      isActive: true,
      isPublicGuide: parsed.data.isPublicGuide,
    },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      title: true,
      isActive: true,
      isPublicGuide: true,
      createdAt: true,
    },
  });

  await db.auditLog.create({
    data: {
      actorId: auth.user.id,
      actorEmail: auth.user.email,
      action: "STAFF_USER_CREATED",
      entityType: "User",
      entityId: user.id,
      details: { email: user.email, role: user.role },
    },
  });

  return NextResponse.json({ user }, { status: 201 });
}
