import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { hashToken } from "@/lib/auth";

export async function GET(request: NextRequest) {
  const token = request.nextUrl.searchParams.get("token");
  if (!token) {
    return NextResponse.json({ error: "Missing resume token" }, { status: 400 });
  }

  const enquiry = await db.enquiry.findUnique({
    where: { resumeTokenHash: hashToken(token) },
    select: {
      referenceCode: true,
      motivation: true,
      travellerType: true,
      adultsCount: true,
      childrenCount: true,
      childAges: true,
      accessibilityNeeds: true,
      travelDateMode: true,
      preferredMonth: true,
      durationDays: true,
      budgetTier: true,
      preferredStyle: true,
      selectedSlugs: true,
      stage: true,
    },
  });

  if (!enquiry) {
    return NextResponse.json({ error: "Resume link not found or expired" }, { status: 404 });
  }

  return NextResponse.json({ enquiry });
}
