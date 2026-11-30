import type { Metadata } from "next";
import { BRAND } from "@/lib/brand";

export const metadata: Metadata = {
  title: "Cancellation & Refund Policy",
  description: "Cancellation, weather-related rescheduling, and refund reconciliation terms.",
};

export default function CancellationPolicyPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
      <p className="text-xs font-semibold tracking-[0.24em] text-[#967B52] uppercase">
        Traveller Protection
      </p>
      <h1 className="mt-2 font-editorial text-4xl font-semibold text-[#23392B]">
        Cancellation &amp; Refund Policy
      </h1>
      <div className="mt-6 space-y-4 text-sm leading-relaxed text-[#222622]">
        <p>
          Cancellation and refund eligibility depends on notice period and the rules
          of the underlying Victoria Falls, Zambezi, or Chobe operator (such as
          aviation charters, boat operators, and lodges). Specific cancellation windows
          are printed on every Safari Storybook prior to acceptance.
        </p>
        <p>
          <strong>Weather &amp; River Safety:</strong> Helicopter flights and Batoka
          Gorge water activities are weather- and river-level-dependent. When an
          operator cancels for safety, we prioritise rescheduling or verified refund
          reconciliation.
        </p>
        <p>
          Approved refunds are logged, reconciled by our finance team, and reflected
          inside your Journey Passport. Contact <strong>{BRAND.email}</strong> for
          assistance.
        </p>
      </div>
    </div>
  );
}
