import { NextRequest, NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { UserRole } from "@prisma/client";
import { z } from "zod";
import { requireStaffRole } from "@/lib/auth";
import { getAppUrl } from "@/lib/brand";
import { db } from "@/lib/db";
import { getGlobalSeoSocialConfig, getRouteSeoOverrides, getSitemapConfig } from "@/lib/seo";
import {
  buildLiveSchemaSamples,
  CANONICAL_STATIC_ROUTES,
  normalizeRoutePath,
  scorePublishedContentSeo,
  type SeoAuditResult,
} from "@/lib/seo-center";

const actionSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("SAVE_GLOBAL_OG"),
    siteName: z.string().trim().min(2).max(120),
    defaultSeoTitle: z.string().trim().min(5).max(160),
    defaultSeoDescription: z.string().trim().min(10).max(320),
    defaultOgTitle: z.string().trim().min(5).max(160),
    defaultOgDescription: z.string().trim().min(10).max(320),
    defaultOgImage: z.string().trim().min(1).max(500),
    ogAssetVersion: z.string().trim().min(1).max(40),
  }),
  z.object({
    action: z.literal("SAVE_ROUTE_OVERRIDE"),
    path: z.string().trim().min(1).max(200),
    seoTitle: z.string().trim().max(160).optional(),
    seoDescription: z.string().trim().max(320).optional(),
    focusKeyword: z.string().trim().max(80).optional(),
    ogTitle: z.string().trim().max(160).optional(),
    ogDescription: z.string().trim().max(320).optional(),
    ogImage: z.string().trim().max(500).optional(),
    noIndex: z.boolean().optional(),
  }),
  z.object({
    action: z.literal("SAVE_SITEMAP_CONFIG"),
    groups: z.object({
      static: z.boolean(),
      destinations: z.boolean(),
      accommodations: z.boolean(),
      experiences: z.boolean(),
      journeys: z.boolean(),
      articles: z.boolean(),
    }),
    excludedPaths: z.array(z.string().trim().max(200)).max(200),
  }),
  z.object({
    action: z.literal("BULK_UPDATE_SEO"),
    entityType: z.enum(["EXPERIENCE", "ACCOMMODATION", "JOURNEY", "DESTINATION", "ARTICLE"]),
    id: z.string().min(1),
    seoTitle: z.string().trim().max(160).optional().nullable(),
    seoDescription: z.string().trim().max(320).optional().nullable(),
    ogImage: z.string().trim().max(500).optional().nullable(),
  }),
  z.object({
    action: z.literal("AUTO_FILL_EMPTY_SEO"),
  }),
  z.object({
    action: z.literal("UPDATE_IMAGE_ALT"),
    id: z.string().min(1),
    altText: z.string().trim().min(2).max(300),
  }),
]);

export async function GET() {
  const auth = await requireStaffRole([UserRole.ADMIN, UserRole.EDITOR]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const [
    globalConfig,
    routeOverrides,
    sitemapConfig,
    experiences,
    accommodations,
    journeys,
    destinations,
    articles,
    mediaAssets,
  ] = await Promise.all([
    getGlobalSeoSocialConfig(),
    getRouteSeoOverrides(),
    getSitemapConfig(),
    db.experience.findMany({
      orderBy: { sortOrder: "asc" },
      select: {
        id: true,
        slug: true,
        title: true,
        shortDescription: true,
        overview: true,
        highlights: true,
        featuredImage: true,
        seoTitle: true,
        seoDescription: true,
        ogImage: true,
        status: true,
      },
    }),
    db.accommodation.findMany({
      orderBy: { sortOrder: "asc" },
      select: {
        id: true,
        slug: true,
        name: true,
        description: true,
        amenities: true,
        featuredImage: true,
        seoTitle: true,
        seoDescription: true,
        ogImage: true,
        status: true,
      },
    }),
    db.safariJourney.findMany({
      orderBy: { sortOrder: "asc" },
      select: {
        id: true,
        slug: true,
        title: true,
        overview: true,
        highlights: true,
        featuredImage: true,
        seoTitle: true,
        seoDescription: true,
        ogImage: true,
        status: true,
      },
    }),
    db.destination.findMany({
      orderBy: { sortOrder: "asc" },
      select: {
        id: true,
        slug: true,
        name: true,
        editorialOverview: true,
        reasonsToVisit: true,
        featuredImage: true,
        seoTitle: true,
        seoDescription: true,
        ogImage: true,
        status: true,
      },
    }),
    db.journalArticle.findMany({
      orderBy: { publishedAt: "desc" },
      select: {
        id: true,
        slug: true,
        title: true,
        excerpt: true,
        content: true,
        featuredImage: true,
        seoTitle: true,
        seoDescription: true,
        ogImage: true,
        status: true,
      },
    }),
    db.mediaAsset.findMany({
      where: { mediaType: "IMAGE" },
      orderBy: { sortOrder: "asc" },
      take: 120,
      select: { id: true, url: true, title: true, altText: true, category: true },
    }),
  ]);

  const audits: SeoAuditResult[] = [
    ...experiences.map((e) =>
      scorePublishedContentSeo({
        entityType: "EXPERIENCE",
        slug: e.slug,
        title: e.title,
        seoTitle: e.seoTitle,
        seoDescription: e.seoDescription,
        ogImage: e.ogImage,
        featuredImage: e.featuredImage,
        bodyText: `${e.shortDescription} ${e.overview}`,
        structuredCount: e.highlights.length,
      })
    ),
    ...accommodations.map((a) =>
      scorePublishedContentSeo({
        entityType: "ACCOMMODATION",
        slug: a.slug,
        title: a.name,
        seoTitle: a.seoTitle,
        seoDescription: a.seoDescription,
        ogImage: a.ogImage,
        featuredImage: a.featuredImage,
        bodyText: a.description,
        structuredCount: a.amenities.length,
      })
    ),
    ...journeys.map((j) =>
      scorePublishedContentSeo({
        entityType: "JOURNEY",
        slug: j.slug,
        title: j.title,
        seoTitle: j.seoTitle,
        seoDescription: j.seoDescription,
        ogImage: j.ogImage,
        featuredImage: j.featuredImage,
        bodyText: j.overview,
        structuredCount: j.highlights.length,
      })
    ),
  ];

  // Health diagnostics on static routes
  const seenTitles = new Map<string, string[]>();
  const routeHealth = CANONICAL_STATIC_ROUTES.map((r) => {
    const ov = routeOverrides[r.path];
    const effectiveTitle = ov?.seoTitle || r.defaultTitle;
    const effectiveDesc = ov?.seoDescription || r.defaultDescription;
    const list = seenTitles.get(effectiveTitle.toLowerCase()) || [];
    list.push(r.path);
    seenTitles.set(effectiveTitle.toLowerCase(), list);
    return {
      ...r,
      override: ov || null,
      effectiveTitle,
      effectiveDesc,
      titleTooLong: effectiveTitle.length > 65,
      descTooLong: effectiveDesc.length > 165,
    };
  });

  const duplicateTitles = Array.from(seenTitles.entries())
    .filter(([, paths]) => paths.length > 1)
    .map(([title, paths]) => ({ title, paths }));

  const baseUrl = getAppUrl();
  const schemaSamples = buildLiveSchemaSamples(baseUrl, globalConfig.siteName);

  return NextResponse.json({
    globalConfig,
    routeOverrides,
    routeHealth,
    duplicateTitles,
    sitemapConfig,
    entities: {
      experiences,
      accommodations,
      journeys,
      destinations,
      articles,
    },
    mediaAssets,
    audits,
    schemaSamples,
  });
}

export async function PUT(request: NextRequest) {
  const auth = await requireStaffRole([UserRole.ADMIN, UserRole.EDITOR]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const parsed = actionSchema.safeParse(await request.json().catch(() => ({})));
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid SEO payload", issues: parsed.error.issues },
      { status: 400 }
    );
  }

  const d = parsed.data;
  if (d.action === "SAVE_GLOBAL_OG") {
    const value = {
      siteName: d.siteName,
      defaultSeoTitle: d.defaultSeoTitle,
      defaultSeoDescription: d.defaultSeoDescription,
      defaultOgTitle: d.defaultOgTitle,
      defaultOgDescription: d.defaultOgDescription,
      defaultOgImage: d.defaultOgImage,
      ogAssetVersion: d.ogAssetVersion,
    };
    await db.siteSetting.upsert({
      where: { key: "seo_social_settings" },
      update: { value },
      create: {
        key: "seo_social_settings",
        value,
        description: "Global SEO title, description, and Open Graph card configuration.",
      },
    });
    revalidateTag("seo-settings", { expire: 0 });
    return NextResponse.json({ ok: true });
  }

  if (d.action === "SAVE_ROUTE_OVERRIDE") {
    const existing = await getRouteSeoOverrides();
    const key = normalizeRoutePath(d.path);
    existing[key] = {
      path: key,
      ...(d.seoTitle ? { seoTitle: d.seoTitle } : {}),
      ...(d.seoDescription ? { seoDescription: d.seoDescription } : {}),
      ...(d.focusKeyword ? { focusKeyword: d.focusKeyword } : {}),
      ...(d.ogTitle ? { ogTitle: d.ogTitle } : {}),
      ...(d.ogDescription ? { ogDescription: d.ogDescription } : {}),
      ...(d.ogImage ? { ogImage: d.ogImage } : {}),
      noIndex: Boolean(d.noIndex),
    };
    await db.siteSetting.upsert({
      where: { key: "route_seo_overrides" },
      update: { value: existing as object },
      create: {
        key: "route_seo_overrides",
        value: existing as object,
        description: "Unified per-route SEO titles, descriptions, OG overrides & noindex flags.",
      },
    });
    revalidateTag("seo-settings", { expire: 0 });
    return NextResponse.json({ ok: true, routeOverrides: existing });
  }

  if (d.action === "SAVE_SITEMAP_CONFIG") {
    const value = {
      groups: d.groups,
      excludedPaths: d.excludedPaths.map(normalizeRoutePath),
    };
    await db.siteSetting.upsert({
      where: { key: "seo_sitemap_config" },
      update: { value },
      create: {
        key: "seo_sitemap_config",
        value,
        description: "Dynamic /sitemap.xml group toggles and path exclusions.",
      },
    });
    revalidateTag("seo-settings", { expire: 0 });
    return NextResponse.json({ ok: true });
  }

  if (d.action === "BULK_UPDATE_SEO") {
    const updateData = {
      seoTitle: d.seoTitle || null,
      seoDescription: d.seoDescription || null,
      ogImage: d.ogImage || null,
    };
    if (d.entityType === "EXPERIENCE") {
      await db.experience.update({ where: { id: d.id }, data: updateData });
      revalidateTag("experiences", { expire: 0 });
    } else if (d.entityType === "ACCOMMODATION") {
      await db.accommodation.update({ where: { id: d.id }, data: updateData });
      revalidateTag("accommodations", { expire: 0 });
    } else if (d.entityType === "JOURNEY") {
      await db.safariJourney.update({ where: { id: d.id }, data: updateData });
      revalidateTag("journeys", { expire: 0 });
    } else if (d.entityType === "DESTINATION") {
      await db.destination.update({ where: { id: d.id }, data: updateData });
      revalidateTag("destinations", { expire: 0 });
    } else {
      await db.journalArticle.update({ where: { id: d.id }, data: updateData });
      revalidateTag("journal", { expire: 0 });
    }
    return NextResponse.json({ ok: true });
  }

  if (d.action === "AUTO_FILL_EMPTY_SEO") {
    let filled = 0;
    const exps = await db.experience.findMany({
      where: { OR: [{ seoTitle: null }, { seoDescription: null }] },
      select: { id: true, title: true, shortDescription: true, seoTitle: true, seoDescription: true },
    });
    for (const e of exps) {
      await db.experience.update({
        where: { id: e.id },
        data: {
          seoTitle: e.seoTitle || `${e.title} in Victoria Falls | Roaming Africa Safaris`,
          seoDescription: e.seoDescription || e.shortDescription.slice(0, 155),
        },
      });
      filled += 1;
    }
    const accs = await db.accommodation.findMany({
      where: { OR: [{ seoTitle: null }, { seoDescription: null }] },
      select: { id: true, name: true, description: true, seoTitle: true, seoDescription: true },
    });
    for (const a of accs) {
      await db.accommodation.update({
        where: { id: a.id },
        data: {
          seoTitle: a.seoTitle || `${a.name} — Victoria Falls Stay | Roaming Africa Safaris`,
          seoDescription: a.seoDescription || a.description.slice(0, 155),
        },
      });
      filled += 1;
    }
    revalidateTag("experiences", { expire: 0 });
    revalidateTag("accommodations", { expire: 0 });
    return NextResponse.json({ ok: true, filledCount: filled });
  }

  // UPDATE_IMAGE_ALT
  await db.mediaAsset.update({
    where: { id: d.id },
    data: { altText: d.altText },
  });
  revalidateTag("gallery", { expire: 0 });
  return NextResponse.json({ ok: true });
}
