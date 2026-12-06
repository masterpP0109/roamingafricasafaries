import crypto from "node:crypto";
import path from "node:path";
import { NextRequest, NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { z } from "zod";
import { UserRole } from "@prisma/client";
import { requireStaffRole } from "@/lib/auth";
import { db } from "@/lib/db";

const IMAGE_EXTENSIONS = new Set([".jpg", ".jpeg", ".png", ".webp", ".avif"]);
const VIDEO_EXTENSIONS = new Set([".mp4", ".webm"]);
const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;

function isDirectVideoUrl(value: string) {
  try {
    const url = new URL(value, "https://gallery.invalid");
    return (
      (url.protocol === "https:" || url.protocol === "http:") &&
      VIDEO_EXTENSIONS.has(path.extname(url.pathname).toLowerCase())
    );
  } catch {
    return false;
  }
}

export async function GET() {
  const auth = await requireStaffRole();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const assets = await db.mediaAsset.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
  });

  return NextResponse.json({ assets });
}

const createGallerySchema = z
  .object({
    url: z.string().trim().min(2),
    title: z.string().trim().max(160).optional().nullable(),
    altText: z.string().trim().min(3).max(240),
    caption: z.string().trim().max(500).optional().nullable(),
    category: z.string().trim().max(80).optional().nullable(),
    mediaType: z.enum(["IMAGE", "VIDEO"]).default("IMAGE"),
    destinationSlug: z.string().trim().max(120).optional().nullable(),
    experienceSlug: z.string().trim().max(120).optional().nullable(),
    accommodationSlug: z.string().trim().max(120).optional().nullable(),
    imageSource: z.string().trim().max(200).optional().nullable(),
    licenseInfo: z.string().trim().max(200).optional().nullable(),
    isPublished: z.boolean().default(true),
    isFeatured: z.boolean().default(false),
    sortOrder: z.number().int().default(100),
  })
  .refine(
    (asset) => asset.mediaType !== "VIDEO" || isDirectVideoUrl(asset.url),
    { message: "Videos must use a direct MP4 or WebM file URL", path: ["url"] }
  );

export async function POST(request: NextRequest) {
  const auth = await requireStaffRole([UserRole.ADMIN, UserRole.EDITOR]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const contentType = request.headers.get("content-type") || "";
    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      const file = formData.get("file");
      if (!(file instanceof File)) {
        return NextResponse.json(
          { error: "A media file is required" },
          { status: 400 }
        );
      }

      const mediaType = String(formData.get("mediaType") || "IMAGE");
      if (mediaType !== "IMAGE" && mediaType !== "VIDEO") {
        return NextResponse.json(
          { error: "Media type must be IMAGE or VIDEO" },
          { status: 400 }
        );
      }

      const allowedExtensions =
        mediaType === "VIDEO" ? VIDEO_EXTENSIONS : IMAGE_EXTENSIONS;
      if (file.size > MAX_UPLOAD_BYTES) {
        return NextResponse.json(
          {
            error:
              mediaType === "VIDEO"
                ? "Direct video uploads are limited to 4 MB on serverless hosting. For larger MP4/WebM files, paste a direct video URL instead."
                : "Image exceeds 4 MB maximum upload size.",
          },
          { status: 400 }
        );
      }

      const ext = path.extname(file.name).toLowerCase();
      if (!allowedExtensions.has(ext)) {
        return NextResponse.json(
          {
            error:
              mediaType === "VIDEO"
                ? "Only MP4 or WebM videos are permitted"
                : "Only JPG, PNG, WebP, or AVIF images are permitted",
          },
          { status: 400 }
        );
      }

      const safeBase = path
        .basename(file.name, ext)
        .toLowerCase()
        .replace(/[^a-z0-9-]+/g, "-")
        .slice(0, 48);
      const filename = `${safeBase || "gallery"}-${crypto.randomBytes(4).toString("hex")}${ext}`;
      const buffer = Buffer.from(await file.arrayBuffer());
      const defaultMime =
        mediaType === "VIDEO"
          ? ext === ".webm"
            ? "video/webm"
            : "video/mp4"
          : ext === ".png"
            ? "image/png"
            : ext === ".webp"
              ? "image/webp"
              : ext === ".avif"
                ? "image/avif"
                : "image/jpeg";

      const blob = await db.mediaBlob.create({
        data: {
          filename,
          mimeType: file.type || defaultMime,
          sizeBytes: buffer.byteLength,
          data: buffer,
        },
        select: { id: true },
      });

      const url = `/api/media/${blob.id}${ext}`;
      const altText =
        String(formData.get("altText") || "").trim() ||
        String(formData.get("title") || "").trim() ||
        "Roaming Africa Safaris gallery media";

      const asset = await db.mediaAsset.create({
        data: {
          url,
          title: String(formData.get("title") || "").trim() || null,
          altText,
          caption: String(formData.get("caption") || "").trim() || null,
          category:
            String(formData.get("category") || "").trim() || "Victoria Falls",
          mediaType,
          destinationSlug:
            String(formData.get("destinationSlug") || "").trim() || null,
          experienceSlug:
            String(formData.get("experienceSlug") || "").trim() || null,
          accommodationSlug:
            String(formData.get("accommodationSlug") || "").trim() || null,
          imageSource:
            String(formData.get("imageSource") || "").trim() || "CMS Upload",
          licenseInfo:
            String(formData.get("licenseInfo") || "").trim() ||
            "Confirmed by staff upload",
          fileSizeBytes: file.size,
          isPublished: formData.get("isPublished") !== "false",
          isFeatured: formData.get("isFeatured") === "true",
          sortOrder: Number(formData.get("sortOrder") || 100),
        },
      });

      revalidateTag("gallery", { expire: 0 });
      revalidateTag("site-cms", { expire: 0 });
      return NextResponse.json({ asset }, { status: 201 });
    }

    const json = await request.json();
    const parsed = createGallerySchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid gallery metadata", issues: parsed.error.issues },
        { status: 400 }
      );
    }

    const asset = await db.mediaAsset.create({ data: parsed.data });
    revalidateTag("gallery", { expire: 0 });
    revalidateTag("site-cms", { expire: 0 });
    return NextResponse.json({ asset }, { status: 201 });
  } catch (err) {
    console.error("Create gallery asset error:", err);
    return NextResponse.json(
      { error: "Unable to save gallery asset" },
      { status: 500 }
    );
  }
}
