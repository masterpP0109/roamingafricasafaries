# Security, Accessibility & Performance Assessment

## 1. Security Controls
- **Transport & Security Headers (`proxy.ts`)**: `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`.
- **Private Route Protection**: `/admin`, `/checkout`, `/quote`, `/my-safari`, `/booking`, and `/api` send `X-Robots-Tag: noindex, nofollow` and `Cache-Control: private, no-store, max-age=0`.
- **Authentication & RBAC**: Bcrypt password hashing, HTTP-only `SameSite=Lax` (`Secure` in production) session cookies backed by PostgreSQL `Session` records, and server-side `requireStaffRole()` checks on every `/api/admin/*` route.
- **Token Security**: Quotation Storybooks and Journey Passports require high-entropy bearer tokens verified via SHA-256 + `crypto.timingSafeEqual` and expiry checks.
- **Commercial Integrity**: Public queries never select `supplierNetCents` or supplier `internalNotes`. Accepted `QuotationVersion` snapshots remain immutable even if catalogue prices change later.

## 2. Accessibility (WCAG 2.2 AA Targets)
- High-contrast Wild Forest (`#23392B`) / Charcoal (`#222622`) on Ivory (`#F4F0E7` / `#FAF8F3`).
- Keyboard-accessible controls, visible focus outlines, semantic landmarks, `<details>` FAQs, and `prefers-reduced-motion` CSS support.

## 3. Performance Architecture
- Next.js 16 `cacheComponents: true` + `partialPrefetching: true` prerenders public shells with `'use cache'` (`cacheLife('hours')`) and isolates dynamic reads behind `<Suspense>`.
- All 12 hero/editorial images served via `next/image` with `formats: ['image/avif', 'image/webp']` and explicit `sizes`.
- Core Web Vitals targets (`LCP <= 2.5s`, `INP <= 200ms`, `CLS <= 0.1`) require production CDN/real-user monitoring (CrUX/GA4) verification after deployment.
