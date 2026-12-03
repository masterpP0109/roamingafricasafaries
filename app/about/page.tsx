import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { BRAND } from "@/lib/brand";
import { PageHero } from "@/components/ui/PageHero";

export const metadata: Metadata = {
  title: "Our Story",
  description:
    "Learn about Roaming Africa Safaris in Victoria Falls, Zimbabwe — our Air, Land & Water philosophy and human-led trip planning.",
};

export default function AboutPage() {
  return (
    <div className="bg-[#F3ECE0]">
      <PageHero
        eyebrow={`About Us · ${BRAND.location}`}
        title="Passionate About Africa. Dedicated to You."
        description="We are a locally based travel agency committed to creating personalised and memorable African journeys."
        image="/images/accomodation/Victoria Falls Safari Lodge/sunset-from-victoria-falls-safari-lodge.jpg"
        imageAlt="Golden sunset overlooking the Zambezi bushland from Victoria Falls Safari Lodge"
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "About Us" }]}
      />

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
          <div className="space-y-5 lg:col-span-6">
            <h2 className="font-editorial text-3xl font-semibold text-[#161412] sm:text-4xl">
              Local knowledge, warm hospitality and journeys tailored around you
            </h2>
            <p className="text-base leading-relaxed text-[#231F1C]">
              Operating from Victoria Falls, Zimbabwe under{" "}
              <strong>{BRAND.registeredTradingName}</strong>, our team connects
              travellers with authentic regional experiences—from helicopter flights
              above Mosi-oa-Tunya and wildlife safaris in Zambezi National Park and
              Botswana&apos;s Chobe to sunset river cruises, gorge adventures and
              handpicked stays.
            </p>
            <p className="text-sm leading-relaxed text-[#59524C]">
              We believe holiday planning should feel personal, inspiring and clear.
              Our local travel specialists confirm real-time availability, recommend
              accommodations that match your budget and pace, and stay on hand before
              and during your stay.
            </p>
            <div className="border border-[#E5DAC9] bg-[#FAF6EE] p-5 text-xs text-[#59524C]">
              <p className="font-semibold text-[#161412]">
                Based in Victoria Falls, Serving Travellers Worldwide
              </p>
              <p className="mt-1">
                Whether you are visiting from within Zimbabwe, across the region, or
                from overseas, speak directly with our team by email ({BRAND.email}) or
                WhatsApp ({BRAND.phones.join(" · ")}).
              </p>
            </div>
            <div className="flex flex-wrap gap-4 pt-2">
              <Link
                href="/plan-my-safari"
                className="bg-[#161412] px-6 py-3 text-xs font-semibold tracking-wider text-[#F3ECE0] uppercase hover:bg-[#0F0D0C]"
              >
                Plan Your African Journey
              </Link>
              <Link
                href="/contact"
                className="border border-[#161412] px-6 py-3 text-xs font-semibold tracking-wider text-[#161412] uppercase hover:bg-[#161412] hover:text-[#F3ECE0]"
              >
                Contact Us
              </Link>
            </div>
          </div>

          <div className="relative aspect-[4/3] overflow-hidden border border-[#E5DAC9] lg:col-span-6">
            <Image
              src="/images/day-lodge-stillness.jpg"
              alt="Quiet safari lodge verandah overlooking the Zambezi River"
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
