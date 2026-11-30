import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { recordAnalyticsEvent } from "@/lib/analytics";

const eventSchema = z.object({
  eventName: z.string().min(2).max(64),
  path: z.string().max(240).optional(),
  dedupeKey: z.string().max(120).optional(),
  properties: z.record(z.string(), z.unknown()).optional(),
});

export async function POST(request: NextRequest) {
  try {
    const json = await request.json();
    const parsed = eventSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json({ ok: false }, { status: 400 });
    }

    await recordAnalyticsEvent({
      eventName: parsed.data.eventName,
      path: parsed.data.path,
      dedupeKey: parsed.data.dedupeKey,
      properties: parsed.data.properties,
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
}
