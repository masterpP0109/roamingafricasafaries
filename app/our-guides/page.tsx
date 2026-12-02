import type { Metadata } from "next";
import Link from "next/link";
import { getPublicGuides } from "@/lib/data/public";
import { BRAND } from "@/lib/brand";

export const metadata: Metadata = {
  title: "Meet Your Safari Specialists & Guides",
  description:
    "Meet the Victoria Falls specialists and guides coordinating your Air, Land & Water experiences.",
};

export default async function OurGuidesPage() {
  const guides = await getPublicGuides();

  return (
    <div className="bg-[#F3ECE0]">
      <section className="border-b border-[#E5DAC9] bg-[#161412] py-16 text-[#F3ECE0]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold tracking-[0.26em] text-[#EA7D19] uppercase">
            Local Expertise
          </p>
          <h1 className="mt-2 font-editorial text-4xl font-semibold sm:text-6xl">
            Meet Your Safari Specialists
          </h1>
          <p className="mt-4 max-w-2xl text-base text-[#F3ECE0]/85">
            Real people in Victoria Falls coordinating your flights, transfers, river
            cruises, and cross-border Chobe adventures.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        {guides.length > 0 ? (
          <div className="grid gap-8 md:grid-cols-3">
            {guides.map((g) => (
              <article
                key={g.id}
                className="border border-[#E5DAC9] bg-[#FAF6EE] p-6"
              >
                <h2 className="font-editorial text-3xl font-semibold text-[#161412]">
                  {g.name}
                </h2>
                {g.title && (
                  <p className="mt-1 text-xs font-semibold tracking-wider text-[#B4520B] uppercase">
                    {g.title}
                  </p>
                )}
                {g.bio && <p className="mt-3 text-sm text-[#59524C]">{g.bio}</p>}
              </article>
            ))}
          </div>
        ) : (
          <div className="border border-[#EA7D19] bg-[#FAF6EE] p-10">
            <h2 className="font-editorial text-3xl font-semibold text-[#161412]">
              Victoria Falls Operations &amp; Specialist Desk
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#59524C]">
              Individual guide portraits, license numbers, and personal biographies
              are published here only after staff consent and credential verification
              in our CMS—we never display fictional team members. Meanwhile, you can
              reach our Victoria Falls reservations desk directly at{" "}
              <strong>{BRAND.email}</strong> or{" "}
              <strong>{BRAND.phones.join(" / ")}</strong>.
            </p>
            <div className="mt-6 flex flex-wrap gap-4">
              <Link
                href="/contact"
                className="bg-[#161412] px-6 py-3 text-xs font-semibold tracking-wider text-[#F3ECE0] uppercase"
              >
                Message Our Desk
              </Link>
              <Link
                href="/plan-my-safari"
                className="border border-[#161412] px-6 py-3 text-xs font-semibold tracking-wider text-[#161412] uppercase"
              >
                Start Safari Planner
              </Link>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
