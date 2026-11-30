import { db } from "@/lib/db";

const BLOCKED_PII_KEYS = new Set([
  "email",
  "fullname",
  "name",
  "phone",
  "whatsapp",
  "passport",
  "passportnumber",
  "address",
  "travellername",
]);

export function sanitizeAnalyticsProperties(
  props: Record<string, unknown> | undefined
): Record<string, string | number | boolean> {
  if (!props) return {};
  const clean: Record<string, string | number | boolean> = {};
  for (const [k, v] of Object.entries(props)) {
    if (BLOCKED_PII_KEYS.has(k.toLowerCase())) continue;
    if (typeof v === "string" || typeof v === "number" || typeof v === "boolean") {
      clean[k] = typeof v === "string" ? v.slice(0, 160) : v;
    }
  }
  return clean;
}

export async function recordAnalyticsEvent(params: {
  eventName: string;
  path?: string;
  sessionToken?: string;
  dedupeKey?: string;
  properties?: Record<string, unknown>;
}) {
  const safeProps = sanitizeAnalyticsProperties(params.properties);

  try {
    if (params.dedupeKey) {
      await db.analyticsEvent.upsert({
        where: { dedupeKey: params.dedupeKey },
        update: {},
        create: {
          eventName: params.eventName,
          dedupeKey: params.dedupeKey,
          path: params.path,
          sessionToken: params.sessionToken,
          properties: safeProps,
        },
      });
    } else {
      await db.analyticsEvent.create({
        data: {
          eventName: params.eventName,
          path: params.path,
          sessionToken: params.sessionToken,
          properties: safeProps,
        },
      });
    }
  } catch (err) {
    console.warn("Analytics recording skipped:", err);
  }
}
