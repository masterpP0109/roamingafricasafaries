import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  hashPassword,
  requireStaffRole,
  validatePasswordStrength,
  verifyPassword,
} from "@/lib/auth";
import { db } from "@/lib/db";

const changeSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(8).max(128),
  confirmPassword: z.string().min(1),
});

export async function POST(request: NextRequest) {
  const auth = await requireStaffRole();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const json = await request.json();
  const parsed = changeSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please fill in all password fields." },
      { status: 400 }
    );
  }

  const strength = validatePasswordStrength(parsed.data.newPassword);
  if (!strength.ok) {
    return NextResponse.json({ error: strength.error }, { status: 400 });
  }

  if (parsed.data.newPassword !== parsed.data.confirmPassword) {
    return NextResponse.json(
      { error: "New passwords do not match." },
      { status: 400 }
    );
  }

  const user = await db.user.findUnique({
    where: { id: auth.user.id },
    select: { id: true, email: true, passwordHash: true },
  });
  if (!user) {
    return NextResponse.json({ error: "Account not found." }, { status: 404 });
  }

  const valid = await verifyPassword(parsed.data.currentPassword, user.passwordHash);
  if (!valid) {
    return NextResponse.json(
      { error: "Current password is incorrect." },
      { status: 400 }
    );
  }

  const nextHash = await hashPassword(parsed.data.newPassword);
  await db.$transaction([
    db.user.update({
      where: { id: user.id },
      data: { passwordHash: nextHash },
    }),
    db.auditLog.create({
      data: {
        actorId: user.id,
        actorEmail: user.email,
        action: "PASSWORD_CHANGED",
        entityType: "User",
        entityId: user.id,
      },
    }),
  ]);

  return NextResponse.json({ ok: true, message: "Password updated." });
}
