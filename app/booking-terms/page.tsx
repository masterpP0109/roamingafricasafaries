import type { Metadata } from "next";
import { BRAND } from "@/lib/brand";

export const metadata: Metadata = {
  title: "Booking Terms & Conditions",
  description: "Transparent booking workflow, pricing, and operator terms.",
};

export default function BookingTermsPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
      <p className="text-xs font-semibold tracking-[0.24em] text-[#967B52] uppercase">
        Commercial Transparency
      </p>
      <h1 className="mt-2 font-editorial text-4xl font-semibold text-[#23392B]">
        Booking Terms &amp; Conditions
      </h1>
      <div className="mt-6 space-y-4 text-sm leading-relaxed text-[#222622]">
        <p>
          <strong>1. Assisted &amp; Instant Bookings:</strong> Unless explicitly marked
          as Instant Booking with verified slot capacity, activity requests and
          multi-day itineraries follow an assisted confirmation workflow. Supplier
          availability is confirmed before a booking moves to Confirmed status.
        </p>
        <p>
          <strong>2. Quotation Validity &amp; Immutability:</strong> Once you accept a
          Safari Storybook quotation version, the agreed price, inclusions, and terms
          are preserved as an immutable record independent of later catalogue updates.
        </p>
        <p>
          <strong>3. Deposits &amp; Balances:</strong> Standard company policy requests
          a 30% deposit upon confirmation (or 100% for last-minute bookings within 30
          days of travel), subject to specific third-party operator terms stated on
          your quotation.
        </p>
        <p>
          Questions? Reach {BRAND.displayName} at <strong>{BRAND.email}</strong>.
        </p>
      </div>
    </div>
  );
}
