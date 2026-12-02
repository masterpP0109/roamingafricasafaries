import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

/**
 * Append Neon PgBouncer and generous timeout defaults for pooled endpoints so
 * scale-to-zero cold starts and concurrent Next.js workers do not drop connections.
 */
export function buildNeonRuntimeUrl(rawUrl?: string): string | undefined {
  if (!rawUrl || !rawUrl.trim()) return undefined;
  try {
    const parsed = new URL(rawUrl);
    if (parsed.hostname.includes("-pooler.")) {
      if (!parsed.searchParams.has("pgbouncer")) {
        parsed.searchParams.set("pgbouncer", "true");
      }
      if (!parsed.searchParams.has("connection_limit")) {
        parsed.searchParams.set("connection_limit", "5");
      }
      if (!parsed.searchParams.has("pool_timeout")) {
        parsed.searchParams.set("pool_timeout", "30");
      }
    }
    if (!parsed.searchParams.has("connect_timeout")) {
      parsed.searchParams.set("connect_timeout", "30");
    }
    return parsed.toString();
  } catch {
    return rawUrl;
  }
}

const runtimeUrl = buildNeonRuntimeUrl(process.env.DATABASE_URL);

/**
 * Shared PrismaClient singleton configured for Neon Lakebase Postgres.
 * Runtime traffic uses the pooled `DATABASE_URL` (-pooler endpoint pulled by `neon deploy`),
 * while `prisma/schema.prisma` binds `directUrl` to `DATABASE_URL_UNPOOLED` for migrations.
 */
export const db =
  globalForPrisma.prisma ??
  new PrismaClient({
    ...(runtimeUrl ? { datasources: { db: { url: runtimeUrl } } } : {}),
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = db;
}
