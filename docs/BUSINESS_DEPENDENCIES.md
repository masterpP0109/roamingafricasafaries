# Business Dependencies & Implementation Status Matrix

## 1. Fully Implemented & Tested in This Build
- Complete Next.js 16 + TypeScript + Tailwind v4 + Neon PostgreSQL + Prisma 6 modular monolith.
- All 12-section editorial homepage, 3 Destinations, 17 Verified Experiences (with published USD rates), 2 Indicative Safari Journeys, Safari Intelligence Hub, Saved Journeys, and Legal pages.
- **The Roaming Compass** deterministic rule engine (`lib/recommendations.ts` + `/api/compass/recommend`).
- **Personalised Safari Planner** (6-stage wizard with local persistence & bookmarkable resume links).
- **The Safari Storybook** (`/quote/[reference]`) with SHA-256 token security, revision requests, and immutable accepted snapshots.
- **Checkout, Pricing & State Machines** (integer-cent calculations, idempotent checkout, 12-state booking & payment lifecycles).
- **My Safari — Journey Passport** (`/my-safari`) with vouchers, payment history, receipts, and balance payment flow.
- **Administrative CMS & RBAC** (`/admin`) covering Dashboard, CRM, Storybooks, Bookings, Finance reconciliation/refunds, Catalogue, Suppliers, Journal, Reviews, and Audit Logs.
- Unit test suite (`tests/core.test.ts`), `sitemap.xml`, `robots.txt`, and PII-free analytics.

## 2. Features Ready at Integration Boundary (Pending Merchant Credentials / Config)
- **Paynow Zimbabwe & Pesepay Zimbabwe**: Adapters and cryptographic webhook verification implemented; requires `PAYNOW_INTEGRATION_ID`/`KEY` or `PESEPAY_INTEGRATION_KEY`/`ENCRYPTION_KEY` after merchant approval and Paynow escrow review.
- **Bank Transfer Details**: Requires confirmed company bank name, account number, and SWIFT code in `.env`.
- **Transactional Email (SMTP)**: Branded templates & `CommunicationLog` implemented; requires `SMTP_HOST`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` plus DNS SPF/DKIM/DMARC setup.
- **GA4 / GTM**: Requires `NEXT_PUBLIC_GA4_MEASUREMENT_ID`.

## 3. Features Pending Company Verification / Operational Content
- **Legal Trading Name Confirmation**: Reconcile *Roaming Africa Safaris* (brief) vs *Roaming African Safaris* (existing site).
- **Zimbabwe Tourism Authority (ZTA) License & Corporate Registration**: Add official registration numbers in Footer & About settings.
- **Named Guide & Specialist Profiles**: Add approved photos, names, and bios via CMS `User` records (`isPublicGuide: true`).
- **Verified Customer Reviews**: Add genuine reviews with platform attribution via `/admin` → Reviews.
- **Supplier Contracts & Net Rates**: Populate `Supplier` contracts and `supplierNetCents` in CMS.
- **Eligible Instant Booking Slots**: Populate `AvailabilitySlot` and toggle `bookingMode: "INSTANT"` only for operators with confirmed live allocation.

## 4. Deferred / Future Phase Items
- Automated WhatsApp Business Cloud API two-way sync (requires Meta Business verification; deep-linked prefilled WhatsApp handoff is live now).
- Live third-party supplier reservation API webhooks.
- Automated conversion experiments & marketing drip sequences.
