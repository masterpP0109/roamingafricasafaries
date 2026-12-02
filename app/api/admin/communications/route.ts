import { NextRequest, NextResponse } from "next/server";
import { UserRole } from "@prisma/client";
import { z } from "zod";
import { requireStaffRole } from "@/lib/auth";
import { db } from "@/lib/db";
import {
  getSmtpConfig,
  isSmtpConfigured,
  logAndDispatchTransactionalEmail,
  renderBrandedEmailText,
  retryCommunicationLog,
  verifySmtpConnection,
} from "@/lib/communications";

export async function GET() {
  const auth = await requireStaffRole();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const [logs, cfg] = await Promise.all([
    db.communicationLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 60,
    }),
    Promise.resolve(getSmtpConfig()),
  ]);

  return NextResponse.json({
    logs,
    smtp: {
      configured: isSmtpConfigured(),
      host: cfg.host,
      port: cfg.port,
      secure: cfg.secure,
      from: cfg.from,
    },
  });
}

const postSchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("VERIFY_SMTP") }),
  z.object({
    action: z.literal("SEND_TEST"),
    recipient: z.string().trim().email().max(180),
  }),
  z.object({
    action: z.literal("RETRY"),
    logId: z.string().trim().min(1),
  }),
]);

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
    const parsed = postSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid email action payload.", issues: parsed.error.issues },
        { status: 400 }
      );
    }

    const data = parsed.data;

    if (data.action === "VERIFY_SMTP") {
      const result = await verifySmtpConnection();
      return NextResponse.json(result, { status: result.ok ? 200 : 502 });
    }

    if (data.action === "SEND_TEST") {
      const timestamp = new Date().toISOString();
      const log = await logAndDispatchTransactionalEmail({
        recipient: data.recipient,
        subject: `SMTP Test — Roaming Africa Safaris (${timestamp.slice(0, 19)}Z)`,
        templateKey: "SMTP_TEST",
        heading: "SMTP Configuration Test",
        bodyPreview: renderBrandedEmailText(
          "SMTP Configuration Test",
          [
            `Triggered by: ${auth.user.name} (${auth.user.email})`,
            `Timestamp (UTC): ${timestamp}`,
            "This test message confirms live transactional email delivery from Roaming Africa Safaris.",
          ].join("\n\n")
        ),
      });

      return NextResponse.json(
        { ok: log.status === "SENT", log },
        { status: log.status === "SENT" ? 200 : 502 }
      );
    }

    const updated = await retryCommunicationLog(data.logId);
    if (!updated) {
      return NextResponse.json(
        { error: "Communication log not found." },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { ok: updated.status === "SENT", log: updated },
      { status: updated.status === "SENT" ? 200 : 502 }
    );
  } catch (err) {
    console.error("Admin communications action error:", err);
    return NextResponse.json(
      { error: "Unable to process email action." },
      { status: 500 }
    );
  }
}
