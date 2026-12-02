# Payment Architecture, Gateway Comparison & Standalone Payment Links

## 1. Payment Provider Evaluation (Zimbabwe & International Tourism)

| Provider | Eligibility & Region | Currencies | Card & Local Methods | Hosted Checkout & Verification | Current Status |
|---|---|---|---|---|---|
| **DPO Pay by Network** (`lib/payments/dpo.ts`) | Registered African & Zimbabwean tourism merchants (KYC required) | USD, ZAR, GBP, EUR | International Visa, Mastercard, regional wallets | XML API v6 `createToken` + hosted redirect `payv3.php?ID=`; server-to-server `verifyToken` | Implemented (awaiting `DPO_COMPANY_TOKEN` & `DPO_SERVICE_TYPE`) |
| **Paynow Zimbabwe** (`lib/payments/paynow.ts`) | Zimbabwean registered merchants | USD, ZWG | Visa/Mastercard, EcoCash, InnBucks, Zimswitch | Hosted redirect (`initiatetransaction`), SHA-512 signing & verification, `pollUrl` verification | Implemented (awaiting `PAYNOW_INTEGRATION_ID` & `PAYNOW_INTEGRATION_KEY`) |
| **Pesepay Zimbabwe** (`lib/payments/pesepay.ts`) | Zimbabwean registered merchants | USD, ZWG | Visa/Mastercard, EcoCash, Zimswitch | AES-256-CBC encrypted initiation + encrypted webhook verification | Implemented (awaiting `PESEPAY_INTEGRATION_KEY` & `PESEPAY_ENCRYPTION_KEY`) |
| **ZB Smile&Pay** (`lib/payments/zb-smilepay.ts`) | ZB Bank merchant account / KYC | USD (840), ZWG (924) | EcoCash, InnBucks, OMari, Zimswitch, Visa/Mastercard | REST API hosted redirect + `check-status` server verification | Implemented (awaiting `SMILE_PAY_API_KEY` & `SMILE_PAY_API_SECRET`) |
| **Bank Transfer / EFT** (`lib/payments/bank-transfer.ts`) | Immediate | USD (and agreed EFT currencies) | Direct corporate bank transfer | Unique server-generated reference (`RAS-PR-*` / `RAS-PAY-*`), Finance reconciliation in Admin CMS | **Active immediately** (confirm bank details in env) |

*Note on Stripe*: Zimbabwe is outside Stripe's standard merchant country list and is excluded unless Roaming Africa Safaris registers a corporate entity in a supported jurisdiction.

---

## 2. Standalone Custom Payment Link System (`/pay/[secure-token]`)

Supports clients who receive personalized quotations via WhatsApp, email, or telephone without creating an account or using the shopping cart:

1. **Creation (`/admin` → Payment Links)**: Staff enter customer details, custom line items, quantities, unit prices, discounts, taxes, currency (`USD`, `ZAR`, `ZWG`, `GBP`, `EUR`), request mode (`FULL`, `DEPOSIT`, `PARTIAL`, `BALANCE`), payable amount, deadline, and expiry.
2. **Example Deposit → Balance Flow**:
   - Admin creates a **US$2,000** quotation requesting a **US$500** deposit (`RAS-PR-*`).
   - Client opens `/pay/[token]` and settles US$500 (via online gateway webhook/server verify or Finance offline reconciliation).
   - System updates `paidCents = 50000`, `status = PARTIALLY_PAID`, issues receipt `RCP-PR-*`, and computes remaining balance **US$1,500**.
   - Admin clicks **Generate Balance Link** to issue a follow-up link for **US$1,500**.

---

## 3. Security Controls Implemented (OWASP / PCI Alignment)

- Zero raw card numbers, CVVs, or cardholder credentials collected, processed, or stored.
- Cryptographically random 24-byte tokens stored as SHA-256 `tokenHash` for public lookup, with AES-256-GCM `encryptedToken` for authorized admin retrieval.
- Strict server-side calculation of totals, discounts, taxes, and payable balances in integer cents; client requests never pass payment amounts or currency.
- Idempotency keys (`idempotencyKey`) prevent duplicate allocations on double-clicks or retries.
- Overpayment, expired-link, and cancelled-link protections route late callbacks to `RECONCILIATION_REQUIRED` rather than false confirmation.
- Browser return parameters (`?returned=1`) trigger authoritative server-side gateway verification (`/api/pay/[token]/verify`) and never mark a payment paid directly from query strings.
- Sliding-window rate limiting on `/api/pay/*`, `noindex, nofollow` + `private, no-store` headers on `/pay/*`, and immutable `AuditLog` entries for every financial action.
