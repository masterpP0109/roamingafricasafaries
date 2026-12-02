import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { NextRequest, NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { z } from "zod";
import { UserRole } from "@prisma/client";
import { requireStaffRole } from "@/lib/auth";
import { db } from "@/lib/db";

const ALLOWED_EXTENSIONS = new Set([".jpg", ".jpeg", ".png", ".webp", ".avif"]);
const MAX_UPLOAD_BYTES = 6 * 1024 * 1024;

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

const createGallerySchema = z.object({
  url: z.string().trim().min(2),
  title: z.string().trim().max(160).optional().nullable(),
  altText: z.string().trim().min(3).max(240),
  caption: z.string().trim().max(500).optional().nullable(),
  category: z.string().trim().max(80).optional().nullable(),
  destinationSlug: z.string().trim().max(120).optional().nullable(),
  experienceSlug: z.string().trim().max(120).optional().nullable(),
  accommodationSlug: z.string().trim().max(120).optional().nullable(),
  imageSource: z.string().trim().max(200).optional().nullable(),
  licenseInfo: z.string().trim().max(200).optional().nullable(),
  isPublished: z.boolean().default(true),
  isFeatured: z.boolean().default(false),
  sortOrder: z.number().int().default(100),
});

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
          { error: "Image file is required" },
          { status: 400 }
        );
      }

      if (file.size > MAX_UPLOAD_BYTES) {
        return NextResponse.json(
          { error: "Image exceeds 6 MB maximum upload size" },
          { status: 400 }
        );
      }

      const ext = path.extname(file.name).toLowerCase();
      if (!ALLOWED_EXTENSIONS.has(ext)) {
        return NextResponse.json(
          { error: "Only JPG, PNG, WebP, or AVIF images are permitted" },
          { status: 400 }
        );
      }

      const safeBase = path
        .basename(file.name, ext)
        .toLowerCase()
        .replace(/[^a-z0-9-]+/g, "-")
        .slice(0, 48);
      const filename = `${safeBase || "gallery"}-${crypto.randomBytes(4).toString("hex")}${ext}`;
      const uploadDir = path.join(
        process.cwd(),
        "public",
        "images",
        "gallery",
        "uploads"
      );
      await fs.mkdir(uploadDir, { recursive: true });
      const buffer = Buffer.from(await file.arrayBuffer());
      await fs.writeFile(path.join(uploadDir, filename), buffer);

      const url = `/images/gallery/uploads/${filename}`;
      const altText =
        String(formData.get("altText") || "").trim() ||
        String(formData.get("title") || "").trim() ||
        "Roaming Africa Safaris photograph";

      const asset = await db.mediaAsset.create({
        data: {
          url,
          title: String(formData.get("title") || "").trim() || null,
          altText,
          caption: String(formData.get("caption") || "").trim() || null,
          category: String(formData.get("category") || "").trim() || "Victoria Falls",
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

      revalidateTag("gallery", "max");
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
    revalidateTag("gallery", "max");
    return NextResponse.json({ asset }, { status: 201 });
  } catch (err) {
    console.error("Create gallery asset error:", err);
    return NextResponse.json(
      { error: "Unable to save gallery asset" },
      { status: 500 }
    );
  }
}
