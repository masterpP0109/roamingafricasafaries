import type { Metadata } from "next";
import Link from "next/link";
import { getSiteCmsConfig } from "@/lib/site-cms";
import { PageHero } from "@/components/ui/PageHero";

export const metadata: Metadata = {
  title: "Responsible Travel",
  description:
    "Our approach to wildlife-respectful encounters, national park conservation fees, and community-centred hospitality in Victoria Falls.",
};

export default async function ResponsibleTravelPage() {
  const siteCms = await getSiteCmsConfig();
  const hero = siteCms.content.pages.responsibleTravel;

  return (
    <div className="bg-[#F3ECE0]">
      <PageHero
        eyebrow={hero.eyebrow}
        title={hero.title}
        description={hero.description}
        image={hero.image}
        imageAlt={hero.imageAlt}
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Responsible Travel" }]}
      />

      <section className="mx-auto max-w-4xl space-y-6 px-4 py-16 text-base leading-relaxed text-[#231F1C] sm:px-6 lg:px-8">
        <p>
          Safari travel around Victoria Falls, Zambezi National Park, and Chobe
          depends directly on healthy river corridors, protected habitats, and
          engaged local communities.
        </p>
        <div className="grid gap-6 sm:grid-cols-2">
          <div className="border border-[#E5DAC9] bg-[#FAF6EE] p-6">
            <h2 className="font-editorial text-2xl font-semibold text-[#161412]">
              Transparent Conservation Fees
            </h2>
            <p className="mt-2 text-sm text-[#59524C]">
              National Parks and river usage fees fund habitat protection and ranger
              operations. We disclose whether fees are included or paid at park gates
              on every product and quotation.
            </p>
          </div>
          <div className="border border-[#E5DAC9] bg-[#FAF6EE] p-6">
            <h2 className="font-editorial text-2xl font-semibold text-[#161412]">
              No Unverified Conservation Claims
            </h2>
            <p className="mt-2 text-sm text-[#59524C]">
              We only publish specific conservation partner certifications and project
              metrics once documented partnerships are verified by company leadership.
            </p>
          </div>
        </div>
        <Link
          href="/experiences"
          className="inline-block bg-[#161412] px-6 py-3 text-xs font-semibold tracking-wider text-[#F3ECE0] uppercase"
        >
          Explore Experiences
        </Link>
      </section>
    </div>
  );
}
