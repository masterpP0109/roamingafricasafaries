import { Suspense } from "react";
import type { Metadata } from "next";
import { SafariPlannerWizard } from "@/components/planner/SafariPlannerWizard";

export const metadata: Metadata = {
  title: "Personalised Safari Planner",
  description:
    "Tell us your travel motivations, dates, and group details to receive a tailored Victoria Falls & Chobe Safari Storybook proposal.",
};

export default function PlanMySafariPage() {
  return (
    <div className="bg-[#F4F0E7]">
      <section className="border-b border-[#E3DACB] bg-[#23392B] py-16 text-[#F4F0E7]">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold tracking-[0.26em] text-[#D0B78B] uppercase">
            Plan — Personalise Naturally
          </p>
          <h1 className="mt-2 font-editorial text-4xl font-semibold sm:text-6xl">
            The Safari Planner
          </h1>
          <p className="mt-4 max-w-2xl text-base text-[#F4F0E7]/85">
            Share your rhythm and preferences in six clear stages—no account
            required—and connect directly with our Victoria Falls specialists.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8">
        <Suspense fallback={<div className="p-8 text-center text-sm">Loading planner...</div>}>
          <SafariPlannerWizard />
        </Suspense>
      </section>
    </div>
  );
}
