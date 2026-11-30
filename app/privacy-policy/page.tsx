import type { Metadata } from "next";
import { BRAND } from "@/lib/brand";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "Data protection, personal data minimisation, and privacy commitments.",
};

export default function PrivacyPolicyPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
      <p className="text-xs font-semibold tracking-[0.24em] text-[#967B52] uppercase">
        Legal &amp; Data Protection
      </p>
      <h1 className="mt-2 font-editorial text-4xl font-semibold text-[#23392B]">
        Privacy Policy
      </h1>
      <div className="mt-6 space-y-4 text-sm leading-relaxed text-[#222622]">
        <p>
          {BRAND.registeredTradingName} (&ldquo;{BRAND.displayName}&rdquo;) collects
          only the traveller details operationally required to verify activity
          availability, prepare tailored Safari Storybook quotations, coordinate
          transfers, and issue booking receipts.
        </p>
        <p>
          <strong>Payment Security:</strong> Raw card numbers and CVC codes are never
          stored in our application database, logs, or analytics. When online card
          gateways are active, transactions execute via hosted gateway interfaces.
        </p>
        <p>
          <strong>Analytics &amp; Communications:</strong> Analytics events strictly
          exclude names, email addresses, and passport details. Essential booking and
          payment notifications are kept separate from optional marketing updates.
        </p>
        <p>
          For privacy or data deletion enquiries, contact{" "}
          <strong>{BRAND.email}</strong>. Final legal review against applicable
          Zimbabwean Cyber and Data Protection Act obligations is noted for
          pre-launch company sign-off.
        </p>
      </div>
    </div>
  );
}
