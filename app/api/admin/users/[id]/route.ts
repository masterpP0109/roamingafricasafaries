import { NextRequest, NextResponse } from "next/server";
import { UserRole } from "@prisma/client";
import { z } from "zod";
import {
  generateHighEntropyToken,
  hashToken,
  requireStaffRole,
} from "@/lib/auth";
import { getAppUrl } from "@/lib/brand";
import { logAndDispatchTransactionalEmail } from "@/lib/communications";
import { db } from "@/lib/db";

const patchUserSchema = z.object({
  action: z.enum(["UPDATE", "SEND_RESET_EMAIL"]).optional().default("UPDATE"),
  name: z.string().trim().min(2).max(120).optional(),
  title: z.string().trim().max(100).optional().nullable(),
  role: z
    .enum([
      UserRole.ADMIN,
      UserRole.EDITOR,
      UserRole.SPECIALIST,
      UserRole.BOOKING_STAFF,
      UserRole.FINANCE,
    ])
    .optional(),
  isActive: z.boolean().optional(),
  isPublicGuide: z.boolean().optional(),
});

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireStaffRole([UserRole.ADMIN]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { id } = await params;
  const json = await request.json();
  const parsed = patchUserSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid user update" }, { status: 400 });
  }

  const target = await db.user.findUnique({ where: { id } });
  if (!target || target.role === UserRole.CUSTOMER) {
    return NextResponse.json({ error: "Staff account not found" }, { status: 404 });
  }

  if (parsed.data.action === "SEND_RESET_EMAIL") {
    const rawToken = generateHighEntropyToken(32);
    const tokenHash = hashToken(rawToken);
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000);

    await db.$transaction([
      db.passwordResetToken.deleteMany({
        where: { userId: target.id, usedAt: null },
      }),
      db.passwordResetToken.create({
        data: { userId: target.id, tokenHash, expiresAt },
      }),
      db.auditLog.create({
        data: {
          actorId: auth.user.id,
          actorEmail: auth.user.email,
          action: "ADMIN_SENT_PASSWORD_RESET",
          entityType: "User",
          entityId: target.id,
        },
      }),
    ]);

    const resetUrl = `${getAppUrl()}/admin/reset-password?token=${rawToken}`;
    await logAndDispatchTransactionalEmail({
      recipient: target.email,
      templateKey: "PASSWORD_RESET",
      subject: "Reset your Roaming Africa Safaris CMS Password",
      heading: "CMS Password Reset Link",
      bodyPreview: [
        `Hello ${target.name},`,
        ``,
        `An administrator sent you a password reset link for the Operations CMS (valid for 60 minutes):`,
        resetUrl,
        ``,
        `Token code: ${rawToken}`,
      ].join("\n"),
    }).catch(() => {});

    return NextResponse.json({
      ok: true,
      message: `Password reset email queued for ${target.email}.`,
    });
  }

  if (target.id === auth.user.id) {
    if (parsed.data.isActive === false) {
      return NextResponse.json(
        { error: "You cannot deactivate your own active administrator session." },
        { status: 400 }
      );
    }
    if (parsed.data.role && parsed.data.role !== UserRole.ADMIN) {
      return NextResponse.json(
        { error: "You cannot demote your own administrator role." },
        { status: 400 }
      );
    }
  }

  const updated = await db.user.update({
    where: { id },
    data: {
      ...(parsed.data.name !== undefined ? { name: parsed.data.name } : {}),
      ...(parsed.data.title !== undefined ? { title: parsed.data.title } : {}),
      ...(parsed.data.role !== undefined ? { role: parsed.data.role } : {}),
      ...(parsed.data.isActive !== undefined ? { isActive: parsed.data.isActive } : {}),
      ...(parsed.data.isPublicGuide !== undefined
        ? { isPublicGuide: parsed.data.isPublicGuide }
        : {}),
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

  if (updated.isActive === false) {
    await db.session.deleteMany({ where: { userId: updated.id } });
  }

  await db.auditLog.create({
    data: {
      actorId: auth.user.id,
      actorEmail: auth.user.email,
      action: "STAFF_USER_UPDATED",
      entityType: "User",
      entityId: updated.id,
      details: {
        role: updated.role,
        isActive: updated.isActive,
      },
    },
  });

  return NextResponse.json({ user: updated });
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireStaffRole([UserRole.ADMIN]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { id } = await params;
  if (id === auth.user.id) {
    return NextResponse.json(
      { error: "You cannot delete your own account." },
      { status: 400 }
    );
  }

  await db.user.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
