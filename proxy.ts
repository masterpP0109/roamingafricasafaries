import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const PRIVATE_PREFIXES = [
  "/admin",
  "/checkout",
  "/quote",
  "/my-safari",
  "/booking",
  "/pay",
  "/api",
];

const SAFE_IMAGE_PATH_RE = /\.(jpg|jpeg|png|webp|avif|gif|svg|mp4|webm|pdf)$/i;

const DEV_EVAL_DIRECTIVE =
  process.env.NODE_ENV === "production" ? "" : " 'unsafe-eval'";

const CSP_HEADER = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${DEV_EVAL_DIRECTIVE} https://challenges.cloudflare.com https://www.googletagmanager.com https://vercel.live`,
  "style-src 'self' 'unsafe-inline' https://vercel.live",
  "img-src 'self' data: blob: https:",
  "media-src 'self' blob: https:",
  "font-src 'self' data: https://fonts.gstatic.com https://assets.vercel.com",
  "frame-src 'self' https://challenges.cloudflare.com https://vercel.live",
  "connect-src 'self' https://challenges.cloudflare.com https://www.google-analytics.com https://region1.google-analytics.com https://vercel.live wss://ws-us3.pusher.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self' https://www.paynow.co.zw https://secure.3gdirectpay.com",
  "frame-ancestors 'none'",
].join("; ");

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith("/images/")) {
    if (!SAFE_IMAGE_PATH_RE.test(pathname)) {
      return new NextResponse("Not Found", { status: 404 });
    }
    return NextResponse.next();
  }

  if (
    pathname.startsWith("/admin") &&
    !pathname.startsWith("/admin/login") &&
    !pathname.startsWith("/admin/reset-password")
  ) {
    const sessionCookie = request.cookies.get("ras_session")?.value;
    if (!sessionCookie) {
      const loginUrl = new URL("/admin/login", request.url);
      loginUrl.searchParams.set("next", pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  const response = NextResponse.next();

  response.headers.set("Content-Security-Policy", CSP_HEADER);
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  response.headers.set(
    "Permissions-Policy",
    "camera=(), microphone=(), geolocation=()"
  );

  if (
    PRIVATE_PREFIXES.some((prefix) => pathname.startsWith(prefix)) &&
    !pathname.startsWith("/api/media/")
  ) {
    response.headers.set("X-Robots-Tag", "noindex, nofollow");
    response.headers.set("Cache-Control", "private, no-store, max-age=0");
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|manifest.webmanifest).*)",
  ],
};
