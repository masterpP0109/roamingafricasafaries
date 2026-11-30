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
    <div className="bg-[#F4F0E7]">
      <section className="border-b border-[#E3DACB] bg-[#23392B] py-16 text-[#F4F0E7]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold tracking-[0.26em] text-[#D0B78B] uppercase">
            Local Expertise
          </p>
          <h1 className="mt-2 font-editorial text-4xl font-semibold sm:text-6xl">
            Meet Your Safari Specialists
          </h1>
          <p className="mt-4 max-w-2xl text-base text-[#F4F0E7]/85">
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
                className="border border-[#E3DACB] bg-[#FAF8F3] p-6"
              >
                <h2 className="font-editorial text-3xl font-semibold text-[#23392B]">
                  {g.name}
                </h2>
                {g.title && (
                  <p className="mt-1 text-xs font-semibold tracking-wider text-[#967B52] uppercase">
                    {g.title}
                  </p>
                )}
                {g.bio && <p className="mt-3 text-sm text-[#5A6058]">{g.bio}</p>}
              </article>
            ))}
          </div>
        ) : (
          <div className="border border-[#D0B78B] bg-[#FAF8F3] p-10">
            <h2 className="font-editorial text-3xl font-semibold text-[#23392B]">
              Victoria Falls Operations &amp; Specialist Desk
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#5A6058]">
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
                className="bg-[#23392B] px-6 py-3 text-xs font-semibold tracking-wider text-[#F4F0E7] uppercase"
              >
                Message Our Desk
              </Link>
              <Link
                href="/plan-my-safari"
                className="border border-[#23392B] px-6 py-3 text-xs font-semibold tracking-wider text-[#23392B] uppercase"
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
