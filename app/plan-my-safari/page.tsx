import { Suspense } from "react";
import type { Metadata } from "next";
import { SafariPlannerWizard } from "@/components/planner/SafariPlannerWizard";
import { PageHero } from "@/components/ui/PageHero";

export const metadata: Metadata = {
  title: "Personalised Safari Planner",
  description:
    "Tell us about your dream African holiday and let us help you bring it to life with a personalised safari quotation.",
};

export default function PlanMySafariPage() {
  return (
    <div className="bg-[#F3ECE0]">
      <PageHero
        eyebrow="Safari Planner"
        title="Your Journey, Your Way"
        description="Tell us about your dream African holiday and let us help you bring it to life."
        image="/images/gallery/WhatsApp Image 2026-12-01 at 19.53.40 (1).jpeg"
        imageAlt="Open 4x4 safari vehicle watching antelope graze along the Zambezi riverbank"
        maxWidthClass="max-w-5xl"
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Plan My Safari" }]}
      />

      <section className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8">
        <Suspense fallback={<div className="p-8 text-center text-sm">Loading planner...</div>}>
          <SafariPlannerWizard />
        </Suspense>
      </section>
    </div>
  );
}
