import { NextResponse, connection } from "next/server";
import { db } from "@/lib/db";

/**
 * Read-only Neon Lakebase Postgres connectivity & non-sensitive content count check.
 */
export async function GET() {
  await connection();
  try {
    const ping = await db.$queryRaw<Array<{ ok: number; db: string }>>`
      SELECT 1 AS ok, current_database() AS db
    `;

    const [
      destinations,
      experiences,
      accommodations,
      galleryAssets,
      paymentRequests,
    ] = await Promise.all([
      db.destination.count({ where: { status: "PUBLISHED" } }),
      db.experience.count({ where: { status: "PUBLISHED" } }),
      db.accommodation.count({ where: { status: "PUBLISHED" } }),
      db.mediaAsset.count({ where: { isPublished: true } }),
      db.paymentRequest.count(),
    ]);

    return NextResponse.json(
      {
        ok: ping[0]?.ok === 1,
        database: ping[0]?.db ?? "unknown",
        branch: process.env.NEON_BRANCH ?? null,
        counts: {
          destinations,
          experiences,
          accommodations,
          galleryAssets,
          paymentRequests,
        },
      },
      {
        status: 200,
        headers: {
          "Cache-Control": "no-store",
          "X-Robots-Tag": "noindex, nofollow",
        },
      }
    );
  } catch {
    return NextResponse.json(
      { ok: false, error: "Database connectivity check failed." },
      {
        status: 500,
        headers: {
          "Cache-Control": "no-store",
          "X-Robots-Tag": "noindex, nofollow",
        },
      }
    );
  }
}
