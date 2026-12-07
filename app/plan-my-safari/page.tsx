import { Suspense } from "react";
import type { Metadata } from "next";
import { SafariPlannerWizard } from "@/components/planner/SafariPlannerWizard";
import { getSiteCmsConfig } from "@/lib/site-cms";
import { PageHero } from "@/components/ui/PageHero";

export const metadata: Metadata = {
  title: "Personalised Safari Planner",
  description:
    "Tell us about your dream African holiday and let us help you bring it to life with a personalised safari quotation.",
};

export default async function PlanMySafariPage() {
  const siteCms = await getSiteCmsConfig();
  const hero = siteCms.content.pages.planMySafari;

  return (
    <div className="bg-[#F3ECE0]">
      <PageHero
        eyebrow={hero.eyebrow}
        title={hero.title}
        description={hero.description}
        image={hero.image}
        imageAlt={hero.imageAlt}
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
