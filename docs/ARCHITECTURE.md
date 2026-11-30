# System Architecture, Sitemap & Database Design

## 1. Software Architecture (Modular Monolith)
- **Framework**: Next.js `16.4.6` (App Router, `cacheComponents: true`, `partialPrefetching: true`), React `19.3`, TypeScript `5`.
- **Styling**: Tailwind CSS `4.3.3` with custom design tokens (`Wild Forest #23392B`, `Savannah #967B52`, `Golden Sand #D0B78B`, `Ivory #F4F0E7`, `Charcoal #222622`) + `Cormorant Garamond` & `Inter` via `next/font/google`.
- **Database & ORM**: Neon PostgreSQL 18 + Prisma `6.19.3` (`prisma/schema.prisma`, `lib/db.ts`).
- **Logical Application Modules (`lib/`)**:
  - `lib/data/public.ts`: Public-safe `'use cache'` (`cacheLife('hours')`, tagged invalidation via `revalidateTag(..., 'max')`) omitting supplier net costs and internal notes.
  - `lib/recommendations.ts`: Deterministic rules-based **Roaming Compass** matching engine.
  - `lib/pricing.ts`: Server-side integer-cent pricing engine + age/group validation.
  - `lib/state-machines.ts`: Controlled 12-state `BookingStatus` & 12-state `PaymentStatus` transitions.
  - `lib/payments/*`: Hosted payment gateway adapter registry (`PaynowAdapter`, `PesepayAdapter`, `BankTransferAdapter`).
  - `lib/auth.ts`: SHA-256 token hashing, timing-safe comparisons, bcrypt password hashing, DB-backed staff `Session` cookies, and RBAC guards.
  - `lib/communications.ts` & `lib/analytics.ts`: Branded email logging & PII-scrubbed analytics with `purchase` deduplication.

## 2. Sitemap
- **Public Indexable Routes**: `/`, `/destinations`, `/destinations/[slug]`, `/experiences`, `/experiences/[slug]`, `/safaris`, `/safaris/[slug]`, `/compass`, `/plan-my-safari`, `/about`, `/our-guides`, `/travel-guide`, `/journal`, `/journal/[slug]`, `/responsible-travel`, `/contact`, `/saved-journeys`, `/privacy-policy`, `/booking-terms`, `/cancellation-policy`, `/sitemap.xml`, `/robots.txt`.
- **Private Non-Indexed Routes (`noindex, nofollow`, `Cache-Control: private, no-store` via `proxy.ts` + metadata)**: `/quote/[reference]`, `/checkout`, `/booking/confirmation`, `/my-safari`, `/admin`, `/admin/login`.

## 3. Relational Schema Summary
Implemented in `prisma/schema.prisma` across 33 models covering Users/Sessions, Customers/Travellers, Destinations, Suppliers, Experiences (with Variants, SeasonalRates, AgeBands, AvailabilitySlots, ReservationHolds), Accommodation, SafariJourneys/ItineraryDays/ItineraryItems, Enquiries, Quotations/QuotationVersions/QuotationItems (immutable accepted snapshots), Bookings/BookingItems, PaymentAttempts/Payments/Refunds/Invoices, TravelDocuments, Reviews, JournalArticles, SiteSettings, ContentRevisions, AuditLogs, and AnalyticsEvents.
