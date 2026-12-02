import { NextRequest, NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { z } from "zod";
import { UserRole } from "@prisma/client";
import { requireStaffRole } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET() {
  const auth = await requireStaffRole();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  const settings = await db.siteSetting.findMany({ orderBy: { key: "asc" } });
  return NextResponse.json({ settings });
}

const updateSettingSchema = z.object({
  key: z.string().min(2).max(80),
  value: z.record(z.string(), z.unknown()),
  description: z.string().max(300).optional(),
});

export async function PUT(request: NextRequest) {
  const auth = await requireStaffRole([UserRole.ADMIN]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const json = await request.json();
  const parsed = updateSettingSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid site setting" }, { status: 400 });
  }

  const setting = await db.siteSetting.upsert({
    where: { key: parsed.data.key },
    update: {
      value: parsed.data.value as object,
      description: parsed.data.description,
    },
    create: {
      key: parsed.data.key,
      value: parsed.data.value as object,
      description: parsed.data.description,
    },
  });

  await db.auditLog.create({
    data: {
      actorId: auth.user.id,
      actorEmail: auth.user.email,
      action: "SITE_SETTING_UPDATED",
      entityType: "SiteSetting",
      entityId: setting.key,
    },
  });

  if (setting.key === "seo_social_settings") {
    revalidateTag("seo-settings", "max");
  }

  return NextResponse.json({ setting });
}
