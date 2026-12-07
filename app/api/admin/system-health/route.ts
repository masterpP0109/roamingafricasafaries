import { NextResponse } from "next/server";
import { UserRole } from "@prisma/client";
import { requireStaffRole } from "@/lib/auth";
import { isSmtpConfigured } from "@/lib/communications";
import { db } from "@/lib/db";
import { CANONICAL_STATIC_ROUTES } from "@/lib/seo-center";

export async function GET() {
  const auth = await requireStaffRole([UserRole.ADMIN]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const [
    experiences,
    accommodations,
    rooms,
    destinations,
    journeys,
    articles,
    mediaAssets,
    enquiries,
    supplierRates,
    costings,
    quotations,
  ] = await Promise.all([
    db.experience.count(),
    db.accommodation.count(),
    db.accommodationRoom.count(),
    db.destination.count(),
    db.safariJourney.count(),
    db.journalArticle.count(),
    db.mediaAsset.count(),
    db.enquiry.count(),
    db.supplierRate.count(),
    db.packageCosting.count(),
    db.costingQuotation.count(),
  ]);

  return NextResponse.json({
    healthy: true,
    counts: {
      experiences,
      accommodations,
      rooms,
      destinations,
      journeys,
      articles,
      mediaAssets,
      enquiries,
      supplierRates,
      costings,
      quotations,
    },
    integrations: {
      databaseConnected: true,
      smtpConfigured: isSmtpConfigured(),
      turnstileConfigured: Boolean(process.env.TURNSTILE_SECRET_KEY?.trim()),
      paynowConfigured: Boolean(process.env.PAYNOW_INTEGRATION_ID?.trim()),
    },
    routes: CANONICAL_STATIC_ROUTES.map((r) => ({ path: r.path, label: r.label })),
  });
}

/**
 * Full CMS JSON Backup Export — fixes the Outbound audit bug by exporting live Prisma tables
 * and active SiteSetting keys cleanly.
 */
export async function POST() {
  const auth = await requireStaffRole([UserRole.ADMIN]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const [
    destinations,
    experiences,
    accommodations,
    journeys,
    articles,
    mediaAssets,
    reviews,
    siteSettings,
  ] = await Promise.all([
    db.destination.findMany({ orderBy: { sortOrder: "asc" } }),
    db.experience.findMany({
      orderBy: { sortOrder: "asc" },
      include: { variants: true, ageBands: true },
    }),
    db.accommodation.findMany({
      orderBy: { sortOrder: "asc" },
      include: { rooms: { orderBy: { sortOrder: "asc" } } },
    }),
    db.safariJourney.findMany({
      orderBy: { sortOrder: "asc" },
      include: { days: { include: { items: true } } },
    }),
    db.journalArticle.findMany({ orderBy: { publishedAt: "desc" } }),
    db.mediaAsset.findMany({ orderBy: { sortOrder: "asc" } }),
    db.review.findMany({ orderBy: { createdAt: "desc" } }),
    db.siteSetting.findMany(),
  ]);

  const backup = {
    exportedAt: new Date().toISOString(),
    platform: "Roaming Africa Safaris Next.js CMS",
    destinations,
    experiences,
    accommodations,
    journeys,
    articles,
    mediaAssets,
    reviews,
    siteSettings,
  };

  return new NextResponse(JSON.stringify(backup, null, 2), {
    status: 200,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="roaming-africa-cms-backup-${new Date()
        .toISOString()
        .slice(0, 10)}.json"`,
    },
  });
}
