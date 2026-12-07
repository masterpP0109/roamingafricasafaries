import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { UserRole } from "@prisma/client";
import { requireStaffRole } from "@/lib/auth";
import { db } from "@/lib/db";
import {
  countSharedLibraryDependencies,
  normalizeSharedLibraries,
  type SharedLibraryKind,
} from "@/lib/shared-libraries";

const KIND_ENUM = z.enum([
  "property_amenities",
  "room_amenities",
  "rate_templates",
  "offer_templates",
]);

const upsertSchema = z.object({
  id: z.string().optional(),
  kind: KIND_ENUM,
  name: z.string().trim().min(2).max(120),
  category: z.string().trim().max(80).optional(),
  description: z.string().trim().max(400).optional(),
  defaultPriceCents: z.number().int().min(0).optional().nullable(),
});

async function loadStore() {
  const setting = await db.siteSetting.findUnique({
    where: { key: "cms_shared_libraries" },
    select: { value: true },
  });
  return normalizeSharedLibraries(setting?.value);
}

export async function GET() {
  const auth = await requireStaffRole();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const [libraries, accommodations] = await Promise.all([
    loadStore(),
    db.accommodation.findMany({
      select: {
        amenities: true,
        rooms: { select: { amenities: true } },
      },
    }),
  ]);

  const dependencies: Record<string, number> = {};
  (Object.keys(libraries) as SharedLibraryKind[]).forEach((kind) => {
    for (const item of libraries[kind]) {
      dependencies[item.id] = countSharedLibraryDependencies(
        item.name,
        kind,
        accommodations
      );
    }
  });

  return NextResponse.json({ libraries, dependencies });
}

export async function POST(request: NextRequest) {
  const auth = await requireStaffRole([UserRole.ADMIN, UserRole.EDITOR]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const parsed = upsertSchema.safeParse(await request.json().catch(() => ({})));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid library item" }, { status: 400 });
  }

  const store = await loadStore();
  const { kind, id, name, category, description, defaultPriceCents } = parsed.data;
  const entryId = id?.trim() || `${kind}-${Date.now()}`;
  const existingIdx = store[kind].findIndex((e) => e.id === entryId);
  const entry = { id: entryId, kind, name, category, description, defaultPriceCents };
  if (existingIdx >= 0) store[kind][existingIdx] = entry;
  else store[kind].push(entry);

  await db.siteSetting.upsert({
    where: { key: "cms_shared_libraries" },
    update: { value: store as object, description: "Shared CMS amenity, rate, and offer libraries." },
    create: {
      key: "cms_shared_libraries",
      value: store as object,
      description: "Shared CMS amenity, rate, and offer libraries.",
    },
  });

  return NextResponse.json({ libraries: store, entry });
}

export async function DELETE(request: NextRequest) {
  const auth = await requireStaffRole([UserRole.ADMIN, UserRole.EDITOR]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const kind = request.nextUrl.searchParams.get("kind") as SharedLibraryKind | null;
  const id = request.nextUrl.searchParams.get("id");
  if (!kind || !id || !KIND_ENUM.safeParse(kind).success) {
    return NextResponse.json({ error: "Valid kind and id required" }, { status: 400 });
  }

  const store = await loadStore();
  const target = store[kind].find((e) => e.id === id);
  if (!target) {
    return NextResponse.json({ error: "Library item not found" }, { status: 404 });
  }

  const accommodations = await db.accommodation.findMany({
    select: { amenities: true, rooms: { select: { amenities: true } } },
  });
  const inUseCount = countSharedLibraryDependencies(target.name, kind, accommodations);
  store[kind] = store[kind].filter((e) => e.id !== id);

  await db.siteSetting.upsert({
    where: { key: "cms_shared_libraries" },
    update: { value: store as object },
    create: { key: "cms_shared_libraries", value: store as object },
  });

  return NextResponse.json({ ok: true, inUseCount, libraries: store });
}
