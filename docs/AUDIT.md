# Roaming Africa Safaris — Initial Website & Repository Audit

## 1. Repository Audit (Initial State)
- **Workspace**: `c:\Users\user\Desktop\roamingafrica`
- **Initial Stack**: Fresh Next.js `16.4.6` (`App Router` with `cacheComponents: true` & `partialPrefetching: true`), React `19.3.0`, TypeScript `5`, Tailwind CSS `4.3.3` (`@tailwindcss/turbopack`).
- **Existing Database / CMS / Checkout Code in Repo**: None prior to this implementation (starter `create-next-app` files only).

## 2. Live Website Audit (`https://roamingafricansafaris.co.zw/`)
Based on public web indexing of `roamingafricansafaris.co.zw` (note: unrelated Kenyan operator `roamingafricasafaris.com` was explicitly excluded):
- **Trading Name**: *Roaming African Safaris* (user brief refers to *Roaming Africa Safaris*; reconciled in UI header/footer with both trading style and prompt brand name documented for confirmation).
- **Location**: Victoria Falls, Zimbabwe.
- **Verified Contacts**:
  - Email: `bookings@roamingafricansafaris.co.zw`
  - Phone / WhatsApp: `+263 71 755 9739` and `+263 77 273 2580`
- **Discovery Concept**: Air, Land & Water adventures centred on Victoria Falls, Zambezi National Park, and cross-border Chobe National Park (Botswana).
- **Verified Catalogue & Published USD Rates (17 Products)**:
  - **Air**: 12–13 min Helicopter Flight (`$210`), 25 min Helicopter Flight (`$370`).
  - **Water**: White Water Rafting (`$210`), Jetboat (`$170`), Sunset Cruise (`$70`), Luxury Cruise (`$120`), Dinner Cruise (`$135`).
  - **Land**: Full Day Chobe Trip (`$210`), Cheetah Walk (`$200`), Lion Walk (`$200`), Elephant Encounter (`$210`), Game Drive (Zambezi National Park) (`$105`), Guided Victoria Falls Tour (`$70`), Bird Watching (`$125`), Gorge Swing (`$160`), Zipline (`$120`), Boma Dinner (`$80`).
- **Existing Payment & Booking Findings**:
  - Public site displays Stripe checkout branding, yet Zimbabwe is not on Stripe's supported merchant-country list. Accordingly, Stripe is **not** assumed operational; a Zimbabwe-compatible payment abstraction (Paynow, Pesepay, and Finance-reconciled USD Bank Transfers) was implemented instead.
  - No public evidence of live supplier inventory APIs, ZTA license numbers, named guide profiles, or verified third-party review feeds; all such items are CMS-driven and explicitly marked pending company verification rather than fabricated.
