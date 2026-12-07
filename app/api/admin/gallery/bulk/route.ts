import { NextRequest, NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { z } from "zod";
import { UserRole } from "@prisma/client";
import { requireStaffRole } from "@/lib/auth";
import { db } from "@/lib/db";

const bulkGallerySchema = z.object({
  ids: z.array(z.string().min(1)).min(1),
  action: z.enum(["PUBLISH", "UNPUBLISH", "FEATURE", "UNFEATURE", "SET_CATEGORY"]),
  category: z.string().trim().max(80).optional().nullable(),
});

export async function POST(request: NextRequest) {
  const auth = await requireStaffRole([UserRole.ADMIN, UserRole.EDITOR]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const json = await request.json();
  const parsed = bulkGallerySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid gallery bulk action", issues: parsed.error.issues },
      { status: 400 }
    );
  }

  const { ids, action, category } = parsed.data;
  const data =
    action === "PUBLISH"
      ? { isPublished: true }
      : action === "UNPUBLISH"
        ? { isPublished: false }
        : action === "FEATURE"
          ? { isFeatured: true }
          : action === "UNFEATURE"
            ? { isFeatured: false }
            : { category: category || null };

  const result = await db.mediaAsset.updateMany({
    where: { id: { in: ids } },
    data,
  });

  revalidateTag("gallery", { expire: 0 });
  revalidateTag("site-cms", { expire: 0 });
  return NextResponse.json({ updatedCount: result.count });
}
