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

## 3. Gallery Media
In the admin **Gallery** tab, choose **Add Media** to add an image or video. Images accept JPG, PNG, WebP, or AVIF uploads up to 6 MB. Videos accept MP4 or WebM uploads up to 50 MB, or a direct URL/path to an MP4 or WebM file; YouTube and Vimeo page links are not supported. Add a title and descriptive alt text/description, then assign a category and destination. Published videos play directly in the gallery, and can also be opened in the full-screen viewer.

## 4. Website Images & Workflows
ADMIN users can open **Website & Workflows** to manage the public site's image assignments and booking/payment controls.

- Upload images in **Gallery**, publish them, then select them for image slots grouped by page or catalogue item. The image library covers the public page heroes, homepage feature images, brand mark, and images used by published destinations, experiences, accommodation, journeys, and journal articles. Choosing **Use original image** clears an assignment.
- Published video assets are not offered as image replacements. Existing public gallery videos remain playable in the Gallery.
- **Accept booking requests** blocks new booking requests when disabled; it does not remove existing bookings.
- **Allow online payment initiation** blocks new payment attempts and direct payment links when disabled. Existing payment records, receipts, and provider callbacks remain available.
- **Default deposit (%)** is used when calculating a new public booking price and when a staff member creates a Storybook without entering a deposit percentage. An explicit percentage entered for a quotation takes precedence. Existing quotations are unchanged.
- Save changes to apply them. Staff authentication and authorization cannot be disabled in this panel.
