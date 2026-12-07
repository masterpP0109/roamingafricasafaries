import { NextRequest, NextResponse } from "next/server";
import { UserRole } from "@prisma/client";
import { requireStaffRole } from "@/lib/auth";

export async function POST(request: NextRequest) {
  const auth = await requireStaffRole([UserRole.ADMIN]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  let enabled = true;
  try {
    const body = (await request.json()) as { enabled?: boolean };
    if (typeof body.enabled === "boolean") enabled = body.enabled;
  } catch {
    enabled = true;
  }

  const res = NextResponse.json({ ok: true, previewEnabled: enabled });
  if (enabled) {
    res.cookies.set("ras_cms_preview", "1", {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 2,
    });
  } else {
    res.cookies.delete("ras_cms_preview");
  }
  return res;
}
