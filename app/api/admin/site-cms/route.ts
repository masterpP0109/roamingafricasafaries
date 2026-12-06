import { NextRequest, NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { UserRole } from "@prisma/client";
import { z } from "zod";
import { requireStaffRole } from "@/lib/auth";
import { db } from "@/lib/db";
import {
  DEFAULT_SITE_WORKFLOW_CONTROLS,
  getSiteCmsConfig,
  getSiteImageSourceInventory,
  getSiteWorkflowControls,
} from "@/lib/site-cms";
import { siteFrontendContentSchema } from "@/lib/site-content";

const updateSchema = z.object({
  mediaOverrides: z.record(z.string().max(600), z.string().max(600)),
  workflow: z.object({
    bookingRequestsEnabled: z.boolean(),
    onlinePaymentsEnabled: z.boolean(),
    defaultDepositPercent: z.number().int().min(0).max(100),
  }),
  content: siteFrontendContentSchema.optional(),
});

function isAllowedTargetUrl(url: string, libraryUrls: Set<string>): boolean {
  if (libraryUrls.has(url)) return true;
  if (url.startsWith("/images/") || url.startsWith("/api/media/")) return true;
  return url.startsWith("https://");
}

export async function GET() {
  const auth = await requireStaffRole([UserRole.ADMIN]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const [imageSources, mediaAssets, siteWorkflow, siteCms] = await Promise.all([
    getSiteImageSourceInventory(),
    db.mediaAsset.findMany({
      where: { mediaType: "IMAGE", isPublished: true },
      orderBy: [{ category: "asc" }, { title: "asc" }],
      select: { url: true, title: true, altText: true, category: true },
    }),
    getSiteWorkflowControls(),
    getSiteCmsConfig(),
  ]);
  const mediaSetting = await db.siteSetting.findUnique({
    where: { key: "frontend_media_overrides" },
    select: { value: true },
  });
  const mediaOverrides =
    typeof mediaSetting?.value === "object" &&
    mediaSetting.value !== null &&
    !Array.isArray(mediaSetting.value)
      ? mediaSetting.value
      : {};

  return NextResponse.json({
    imageSources,
    mediaAssets,
    mediaOverrides,
    workflow: siteWorkflow || DEFAULT_SITE_WORKFLOW_CONTROLS,
    content: siteCms.content,
  });
}

export async function PUT(request: NextRequest) {
  const auth = await requireStaffRole([UserRole.ADMIN]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return NextResponse.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }
  const parsed = updateSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid CMS settings.", issues: parsed.error.issues },
      { status: 400 }
    );
  }

  const [imageSources, mediaAssets] = await Promise.all([
    getSiteImageSourceInventory(),
    db.mediaAsset.findMany({
      where: { mediaType: "IMAGE", isPublished: true },
      select: { url: true },
    }),
  ]);
  const allowedSources = new Set(imageSources.map((source) => source.url));
  const allowedTargets = new Set(mediaAssets.map((asset) => asset.url));
  const overrides = parsed.data.mediaOverrides;

  for (const [source, target] of Object.entries(overrides)) {
    if (!allowedSources.has(source)) {
      return NextResponse.json(
        { error: `Unknown frontend image source: ${source}` },
        { status: 400 }
      );
    }
    if (!isAllowedTargetUrl(target, allowedTargets)) {
      return NextResponse.json(
        {
          error:
            "Image assignments must use a published media library asset, uploaded image, or HTTPS URL.",
        },
        { status: 400 }
      );
    }
  }

  await db.$transaction(async (tx) => {
    await tx.siteSetting.upsert({
      where: { key: "frontend_media_overrides" },
      update: {
        value: overrides,
        description: "CMS-managed image assignments for frontend image sources.",
      },
      create: {
        key: "frontend_media_overrides",
        value: overrides,
        description: "CMS-managed image assignments for frontend image sources.",
      },
    });
    await tx.siteSetting.upsert({
      where: { key: "workflow_controls" },
      update: {
        value: parsed.data.workflow,
        description: "Validated public booking and online payment controls.",
      },
      create: {
        key: "workflow_controls",
        value: parsed.data.workflow,
        description: "Validated public booking and online payment controls.",
      },
    });
    if (parsed.data.content) {
      await tx.siteSetting.upsert({
        where: { key: "frontend_content" },
        update: {
          value: parsed.data.content as object,
          description: "Complete CMS-managed frontend copy, headings, images, and brand contact details.",
        },
        create: {
          key: "frontend_content",
          value: parsed.data.content as object,
          description: "Complete CMS-managed frontend copy, headings, images, and brand contact details.",
        },
      });
    }
    await tx.auditLog.create({
      data: {
        actorId: auth.user.id,
        actorEmail: auth.user.email,
        action: "SITE_CMS_UPDATED",
        entityType: "SiteSetting",
        entityId: parsed.data.content
          ? "frontend_media_overrides,workflow_controls,frontend_content"
          : "frontend_media_overrides,workflow_controls",
        details: {
          assignedImageCount: Object.keys(overrides).length,
          workflow: parsed.data.workflow,
          updatedFrontendContent: Boolean(parsed.data.content),
        },
      },
    });
  });

  revalidateTag("site-cms", { expire: 0 });

  return NextResponse.json({ ok: true });
}
