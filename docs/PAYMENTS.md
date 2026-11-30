# Payment Architecture & Zimbabwe Gateway Assessment

## 1. Payment Provider Evaluation
- **Stripe (Legacy Public Site Mention)**: Zimbabwe is not on Stripe's standard merchant-country list. Stripe is **excluded** unless Roaming Africa Safaris holds an approved corporate merchant entity in a supported jurisdiction.
- **Paynow Zimbabwe (`lib/payments/paynow.ts`)**: Primary local + international Visa/Mastercard/EcoCash/InnBucks/Zimswitch candidate. Adapter implements hosted redirect initiation (`initiatetransaction`), SHA-512 hash signing/verification, and webhook processing. Requires `PAYNOW_INTEGRATION_ID` and `PAYNOW_INTEGRATION_KEY` plus merchant review of Paynow escrow release rules for advance safari deposits.
- **Pesepay Zimbabwe (`lib/payments/pesepay.ts`)**: Alternative Zimbabwe gateway adapter implementing AES-256-CBC encrypted initiation and callback verification. Requires `PESEPAY_INTEGRATION_KEY` and `PESEPAY_ENCRYPTION_KEY`.
- **ZB Merchant Gateway / Zimswitch Online**: Documented as bank-hosted regional candidates pending merchant onboarding if direct bank acquiring is preferred.
- **Bank Transfer / EFT (`lib/payments/bank-transfer.ts`)**: Active immediately for high-value USD safari bookings. Generates unique `RAS-PAY-*` server references and routes settlement through Finance reconciliation (`/admin` → Payments & Refunds) before issuing receipts.

## 2. Security Controls Implemented
- Zero raw card numbers or CVC codes collected, stored, or logged.
- All prices and deposit amounts calculated strictly on the server in integer USD cents.
- Idempotency keys (`idempotencyKey`) prevent duplicate charges on double-clicks/retries.
- Separate `BookingStatus` and `PaymentStatus` state machines ensure payments received after reservation expiry route to `RECONCILIATION_REQUIRED` rather than false confirmation.
- Browser return pages (`/booking/confirmation`) read verified server state from PostgreSQL and never mark a booking paid from URL parameters.
