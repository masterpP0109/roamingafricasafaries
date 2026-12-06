import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { hashToken } from "@/lib/auth";
import { getClientIpFromHeaders } from "@/lib/rate-limit";

export const TURNSTILE_SITEVERIFY_URL =
  "https://challenges.cloudflare.com/turnstile/v0/siteverify";

// Official Cloudflare Turnstile dummy test secrets (used solely in automated tests)
const DUMMY_TEST_SECRETS = new Set([
  "1x0000000000000000000000000000000AA",
  "2x0000000000000000000000000000000AA",
  "3x0000000000000000000000000000000AA",
]);

export const TURNSTILE_ACTIONS = {
  CONTACT_ENQUIRY: "contact_enquiry",
  ACCOMMODATION_ENQUIRY: "accommodation_enquiry",
  EXPERIENCE_ENQUIRY: "experience_enquiry",
  SAFARI_PLANNER: "safari_planner",
  BOOKING_REQUEST: "booking_request",
  ADMIN_LOGIN: "admin_login",
  ADMIN_REGISTER: "admin_register",
  ADMIN_FORGOT_PASSWORD: "admin_forgot_password",
  DIRECT_PAYMENT: "direct_payment",
  FIND_BOOKING: "find_booking",
  PAYMENT_INITIATE: "payment_initiate",
  CHECKOUT_INITIATE: "checkout_initiate",
} as const;

export type TurnstileVerifyResult =
  | {
      ok: true;
      hostname: string;
      action: string;
      challengeTs?: string;
    }
  | {
      ok: false;
      status: number;
      code: string;
      error: string;
      retryable: boolean;
    };

const REPLAY_TTL_MS = 6 * 60 * 1000;
const usedTokenHashes = new Map<string, number>();

export function clearTurnstileReplayCacheForTests(): void {
  usedTokenHashes.clear();
}

function pruneExpiredReplayEntries(now: number): void {
  if (usedTokenHashes.size < 250) return;
  for (const [key, exp] of usedTokenHashes.entries()) {
    if (exp <= now) {
      usedTokenHashes.delete(key);
    }
  }
}

export function normalizeHostname(host: string | null | undefined): string | null {
  if (!host) return null;
  let cleaned = host.trim().toLowerCase();
  if (!cleaned) return null;

  if (cleaned.startsWith("http://") || cleaned.startsWith("https://")) {
    try {
      cleaned = new URL(cleaned).hostname.toLowerCase();
    } catch {
      return null;
    }
  }

  if (cleaned.startsWith("[")) {
    const endBracket = cleaned.indexOf("]");
    if (endBracket !== -1) {
      cleaned = cleaned.slice(1, endBracket);
    }
  } else if (cleaned.includes(":")) {
    cleaned = cleaned.split(":")[0] || "";
  }

  cleaned = cleaned.replace(/\.+$/, "");
  return cleaned || null;
}

export function getAllowedTurnstileHostnames(
  requestHost?: string | null
): Set<string> {
  const allowed = new Set<string>([
    "roamingafricasafaries.vercel.app",
    "roamingafricansafaris.co.zw",
    "www.roamingafricansafaris.co.zw",
  ]);

  const envCandidates = [
    process.env.APP_URL,
    process.env.VERCEL_URL,
    process.env.VERCEL_BRANCH_URL,
    process.env.VERCEL_PROJECT_PRODUCTION_URL,
  ];
  for (const candidate of envCandidates) {
    const host = normalizeHostname(candidate);
    if (host) allowed.add(host);
  }

  const extra = process.env.TURNSTILE_ALLOWED_HOSTNAMES || "";
  for (const entry of extra.split(",")) {
    const host = normalizeHostname(entry);
    if (host) allowed.add(host);
  }

  if (process.env.NODE_ENV !== "production") {
    allowed.add("localhost");
    allowed.add("127.0.0.1");
  }

  void requestHost;
  return allowed;
}

type CloudflareSiteverifyResponse = {
  success?: boolean;
  "error-codes"?: string[];
  challenge_ts?: string;
  hostname?: string;
  action?: string;
};

export async function verifyTurnstileToken(params: {
  token?: unknown;
  expectedActions: readonly string[];
  remoteIp?: string | null;
  requestHost?: string | null;
  secretKeyOverride?: string;
  fetchImpl?: typeof fetch;
}): Promise<TurnstileVerifyResult> {
  const rawToken = typeof params.token === "string" ? params.token.trim() : "";
  if (!rawToken || rawToken.length > 2048) {
    return {
      ok: false,
      status: 400,
      code: "MISSING_TOKEN",
      error: "Please complete the security verification check before submitting.",
      retryable: true,
    };
  }

  const secret = (
    params.secretKeyOverride ??
    process.env.TURNSTILE_SECRET_KEY ??
    ""
  ).trim();
  if (!secret) {
    return {
      ok: false,
      status: 503,
      code: "TURNSTILE_NOT_CONFIGURED",
      error:
        "Security verification is temporarily unavailable. Please try again shortly or contact our reservations team.",
      retryable: true,
    };
  }

  const isDummySecret = DUMMY_TEST_SECRETS.has(secret);
  const isCloudflareDummyToken =
    isDummySecret && rawToken === "XXXX.DUMMY.TOKEN.XXXX";

  const now = Date.now();
  pruneExpiredReplayEntries(now);
  const tokenHash = hashToken(rawToken);
  const seenUntil = usedTokenHashes.get(tokenHash);
  if (!isCloudflareDummyToken && seenUntil && seenUntil > now) {
    return {
      ok: false,
      status: 403,
      code: "TOKEN_REUSED",
      error:
        "Security verification has already been used. Please complete the check again.",
      retryable: true,
    };
  }

  const formBody = new URLSearchParams();
  formBody.set("secret", secret);
  formBody.set("response", rawToken);
  if (
    params.remoteIp &&
    params.remoteIp !== "unknown" &&
    params.remoteIp.trim().length > 0
  ) {
    formBody.set("remoteip", params.remoteIp.trim());
  }

  const fetcher = params.fetchImpl ?? fetch;
  let data: CloudflareSiteverifyResponse;

  try {
    const res = await fetcher(TURNSTILE_SITEVERIFY_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: formBody.toString(),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) {
      return {
        ok: false,
        status: 503,
        code: "VERIFICATION_NETWORK_ERROR",
        error: "Unable to complete security verification right now. Please try again.",
        retryable: true,
      };
    }
    data = (await res.json()) as CloudflareSiteverifyResponse;
  } catch {
    return {
      ok: false,
      status: 503,
      code: "VERIFICATION_NETWORK_ERROR",
      error: "Unable to complete security verification right now. Please try again.",
      retryable: true,
    };
  }

  if (data.success !== true) {
    const codes = Array.isArray(data["error-codes"]) ? data["error-codes"] : [];
    if (codes.includes("timeout-or-duplicate")) {
      return {
        ok: false,
        status: 403,
        code: "TOKEN_EXPIRED_OR_USED",
        error:
          "Security verification expired or was already used. Please complete the check again.",
        retryable: true,
      };
    }
    return {
      ok: false,
      status: 403,
      code: "VERIFICATION_FAILED",
      error: "Security verification failed. Please complete the check and try again.",
      retryable: true,
    };
  }

  const returnedHost = normalizeHostname(data.hostname);
  const allowedHosts = getAllowedTurnstileHostnames(params.requestHost);
  if (isDummySecret) {
    allowedHosts.add("example.com");
    allowedHosts.add("dummy-site.example.com");
  }
  const reqHost = normalizeHostname(params.requestHost);

  const hostMismatch =
    !returnedHost ||
    !allowedHosts.has(returnedHost) ||
    (!isDummySecret &&
      Boolean(reqHost) &&
      allowedHosts.has(reqHost!) &&
      returnedHost !== reqHost);

  if (hostMismatch) {
    return {
      ok: false,
      status: 403,
      code: "HOSTNAME_MISMATCH",
      error: "Security verification failed hostname validation. Please refresh and try again.",
      retryable: true,
    };
  }

  const returnedAction = typeof data.action === "string" ? data.action.trim() : "";
  const actionValid =
    params.expectedActions.includes(returnedAction) ||
    (isDummySecret && returnedAction === "");

  if (!actionValid) {
    return {
      ok: false,
      status: 403,
      code: "ACTION_MISMATCH",
      error: "Security verification did not match this form action. Please retry.",
      retryable: true,
    };
  }

  if (!isCloudflareDummyToken) {
    usedTokenHashes.set(tokenHash, now + REPLAY_TTL_MS);
  }

  return {
    ok: true,
    hostname: returnedHost,
    action: returnedAction || params.expectedActions[0],
    challengeTs: data.challenge_ts,
  };
}

export async function verifyTurnstileFromRequest(
  request: NextRequest,
  body: unknown,
  expectedActions: readonly string[]
): Promise<{ ok: true } | { ok: false; response: NextResponse }> {
  const obj =
    body && typeof body === "object"
      ? (body as Record<string, unknown>)
      : undefined;
  const token = obj?.turnstileToken ?? obj?.["cf-turnstile-response"];
  const remoteIp = getClientIpFromHeaders(request.headers);
  const requestHost =
    request.headers.get("x-forwarded-host")?.split(",")[0]?.trim() ||
    request.headers.get("host") ||
    request.nextUrl.hostname;

  const result = await verifyTurnstileToken({
    token,
    expectedActions,
    remoteIp,
    requestHost,
  });

  if (!result.ok) {
    return {
      ok: false,
      response: NextResponse.json(
        {
          error: result.error,
          code: result.code,
          turnstileError: true,
          retryable: result.retryable,
        },
        { status: result.status }
      ),
    };
  }

  return { ok: true };
}
