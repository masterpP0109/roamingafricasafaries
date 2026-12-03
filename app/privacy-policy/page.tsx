import type { Metadata } from "next";
import { BRAND } from "@/lib/brand";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "Data protection, personal data minimisation, and privacy commitments.",
};

export default function PrivacyPolicyPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
      <p className="text-xs font-semibold tracking-[0.24em] text-[#B4520B] uppercase">
        Legal &amp; Data Protection
      </p>
      <h1 className="mt-2 font-editorial text-4xl font-semibold text-[#161412]">
        Privacy Policy
      </h1>
      <div className="mt-6 space-y-4 text-sm leading-relaxed text-[#231F1C]">
        <p>
          {BRAND.registeredTradingName} (&ldquo;{BRAND.displayName}&rdquo;) collects
          only the traveller details required to confirm activity availability, prepare
          your personalised safari quotation, coordinate transfers, and issue booking
          receipts.
        </p>
        <p>
          <strong>Payment Security:</strong> Card numbers and security codes are never
          stored in our database or logs. Online payments execute directly through
          encrypted hosted checkout pages.
        </p>
        <p>
          <strong>Analytics &amp; Communications:</strong> Analytics never include
          names, email addresses, or passport details. Essential booking and payment
          updates are kept separate from optional marketing messages.
        </p>
        <p>
          For privacy or data deletion enquiries, contact{" "}
          <strong>{BRAND.email}</strong>.
        </p>
      </div>
    </div>
  );
}
