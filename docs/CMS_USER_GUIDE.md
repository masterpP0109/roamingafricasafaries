# Administrative CMS & Operations Guide

## 1. Staff Access & Roles (`/admin/login`)
Seeded staging accounts (change passwords immediately before production):
- **ADMIN**: `admin@roamingafricansafaris.co.zw` / `Admin!Roaming2026` — Full access across CMS, CRM, Bookings, Finance, Settings, and Audit Logs.
- **SPECIALIST**: `specialist@roamingafricansafaris.co.zw` / `Specialist!Roaming2026` — CRM enquiries, Safari Storybook quotations, and Booking coordination (cannot view supplier net rates or process refunds).
- **FINANCE**: `finance@roamingafricansafaris.co.zw` / `Finance!Roaming2026` — Bank transfer reconciliation, receipt issuance, refunds, supplier net costs, and audit logs.

## 2. Core Workflows
1. **CRM & Enquiries**: Review incoming requests from Contact, Experience pages, and Safari Planner; update pipeline stage (`NEW_ENQUIRY` → `TRAVEL_COMPLETED`).
2. **Create Safari Storybook**: Click **Create Storybook** on an enquiry to issue a versioned private proposal link (`/quote/RAS-Q-...?token=...`).
3. **Bookings & Supplier Confirmation**: Advance booking status using validated state-machine transitions (`UNDER_REVIEW` → `CONFIRMED` → `COMPLETED`).
4. **Payments & Refunds**: Under **Payments & Refunds**, click **Reconcile & Issue Receipt** on pending Bank Transfers after confirming funds in the company bank account.
5. **Catalogue Updates**: Edit USD experience prices or descriptions under **Experiences**; public caches automatically revalidate via `revalidateTag(..., 'max')` and preserve `ContentRevision` history.
