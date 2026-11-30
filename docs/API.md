# API Documentation

## Public & Customer Endpoints
- `POST /api/compass/recommend`: Deterministic Roaming Compass filtering & scoring (respects child ages, accessibility, budget, intensity, and category).
- `POST /api/pricing/calculate`: Server-side USD integer-cent calculation (`adultsCount`, `childrenCount`, `childAges`, statutory fees, configurable deposit %).
- `POST /api/enquiries`: Creates CRM `Enquiry` + `Customer`, generates high-entropy resume token, logs acknowledgement email.
- `GET /api/enquiries/resume?token=...`: Restores saved planner preferences without mandatory login.
- `GET /api/quotes/[reference]?token=...`: Returns private Safari Storybook (requires SHA-256 matched token; omits `supplierNetCents`).
- `POST /api/quotes/[reference]/respond`: Handles `REQUEST_REVISION` or `ACCEPT` (atomically locks `QuotationVersion` snapshot & creates `Booking`).
- `GET /api/payments/methods`: Returns available payment adapters and whether gateway merchant keys are configured.
- `POST /api/checkout/initiate`: Idempotent server-recalculated checkout initiation (`Quote`, `Balance`, or eligible `INSTANT` experience).
- `POST /api/payments/webhook/paynow` & `POST /api/payments/webhook/pesepay`: Gateway callback handlers verifying cryptographic signatures, amount/currency, and reservation validity.
- `POST /api/passport`: Unlocks **My Safari — Journey Passport** using both Booking Reference and private Passport Token.
- `POST /api/analytics/event`: Stores PII-scrubbed funnel telemetry with optional `dedupeKey`.

## Staff & Administrative Endpoints (Cookie Session + RBAC Required)
- `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`
- `GET /api/admin/dashboard`
- `GET/POST /api/admin/experiences`, `PATCH /api/admin/experiences/[id]` (revalidates `experiences` cache tag)
- `GET /api/admin/destinations`, `PATCH /api/admin/destinations/[id]` (revalidates `destinations` cache tag)
- `GET /api/admin/journeys`
- `GET/POST /api/admin/suppliers` (Finance/Admin/Booking staff; commercial notes hidden from non-finance)
- `GET /api/admin/enquiries`, `PATCH /api/admin/enquiries/[id]`
- `GET/POST /api/admin/quotations` (issues versioned Storybook + private link)
- `GET /api/admin/bookings`, `PATCH /api/admin/bookings/[id]` (enforces `ALLOWED_BOOKING_TRANSITIONS`)
- `GET/POST /api/admin/payments` (Finance/Admin only: reconciles pending Bank Transfers & processes Refunds)
- `GET/POST /api/admin/reviews`, `GET/POST /api/admin/journal`, `GET/PUT /api/admin/settings`, `GET /api/admin/audit-logs`
