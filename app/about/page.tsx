import type { Metadata } from "next";
import Image from "@/components/ui/CmsImage";
import Link from "next/link";
import { getSiteCmsConfig } from "@/lib/site-cms";
import { PageHero } from "@/components/ui/PageHero";

export const metadata: Metadata = {
  title: "Our Story",
  description:
    "Learn about Roaming Africa Safaris in Victoria Falls, Zimbabwe — our Air, Land & Water philosophy and human-led trip planning.",
};

export default async function AboutPage() {
  const siteCms = await getSiteCmsConfig();
  const { about } = siteCms.content.pages;
  const { brand } = siteCms.content;

  return (
    <div className="bg-[#F3ECE0]">
      <PageHero
        eyebrow={about.hero.eyebrow}
        title={about.hero.title}
        description={about.hero.description}
        image={about.hero.image}
        imageAlt={about.hero.imageAlt}
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "About Us" }]}
      />

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
          <div className="space-y-5 lg:col-span-6">
            <h2 className="font-editorial text-3xl font-semibold text-[#161412] sm:text-4xl">
              {about.heading}
            </h2>
            <p className="text-base leading-relaxed text-[#231F1C]">
              {about.paragraph1}
            </p>
            <p className="text-sm leading-relaxed text-[#59524C]">
              {about.paragraph2}
            </p>
            <div className="border border-[#E5DAC9] bg-[#FAF6EE] p-5 text-xs text-[#59524C]">
              <p className="font-semibold text-[#161412]">{about.calloutTitle}</p>
              <p className="mt-1">
                {about.calloutBody} Email: {brand.email} · WhatsApp:{" "}
                {brand.phones.join(" · ")}.
              </p>
            </div>
            <div className="flex flex-wrap gap-4 pt-2">
              <Link
                href="/plan-my-safari"
                className="bg-[#161412] px-6 py-3 text-xs font-semibold tracking-wider text-[#F3ECE0] uppercase hover:bg-[#0F0D0C]"
              >
                {about.primaryCtaLabel}
              </Link>
              <Link
                href="/contact"
                className="border border-[#161412] px-6 py-3 text-xs font-semibold tracking-wider text-[#161412] uppercase hover:bg-[#161412] hover:text-[#F3ECE0]"
              >
                {about.secondaryCtaLabel}
              </Link>
            </div>
          </div>

          <div className="relative aspect-[4/3] overflow-hidden border border-[#E5DAC9] lg:col-span-6">
            <Image
              src={about.sideImage}
              alt={about.sideImageAlt}
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
