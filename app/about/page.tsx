import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { BRAND } from "@/lib/brand";

export const metadata: Metadata = {
  title: "Our Story",
  description:
    "Learn about Roaming Africa Safaris in Victoria Falls, Zimbabwe — our Air, Land & Water philosophy and human-led trip planning.",
};

export default function AboutPage() {
  return (
    <div className="bg-[#F4F0E7]">
      <section className="border-b border-[#E3DACB] bg-[#23392B] py-16 text-[#F4F0E7]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold tracking-[0.26em] text-[#D0B78B] uppercase">
            Our Story · {BRAND.location}
          </p>
          <h1 className="mt-2 font-editorial text-4xl font-semibold sm:text-6xl">
            Human-Led Safari Craft from Victoria Falls
          </h1>
          <p className="mt-4 max-w-2xl text-base text-[#F4F0E7]/85">
            {BRAND.tagline}
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
          <div className="space-y-5 lg:col-span-6">
            <h2 className="font-editorial text-3xl font-semibold text-[#23392B] sm:text-4xl">
              Air, Land &amp; Water—without guesswork
            </h2>
            <p className="text-base leading-relaxed text-[#222622]">
              Operating out of Victoria Falls, Zimbabwe under the trading style{" "}
              <strong>{BRAND.registeredTradingName}</strong>, our team connects
              travellers with authentic regional adventures spanning helicopter
              flights above Mosi-oa-Tunya, wildlife safaris in Zambezi National
              Park and Botswana&apos;s Chobe, and river cruises or gorge rafting on
              the Zambezi.
            </p>
            <p className="text-sm leading-relaxed text-[#5A6058]">
              We designed this platform around a transparent promise: publish clear
              USD activity rates, never simulate false live inventory, and pair every
              tailored enquiry with an actual Victoria Falls specialist before any
              financial commitment.
            </p>
            <div className="border border-[#E3DACB] bg-[#FAF8F3] p-5 text-xs text-[#5A6058]">
              <p className="font-semibold text-[#23392B]">
                Corporate &amp; Licensing Disclosure
              </p>
              <p className="mt-1">
                Company registration numbers, Zimbabwe Tourism Authority (ZTA)
                certification details, and official heritage milestones are maintained
                in CMS settings pending final company verification.
              </p>
            </div>
            <div className="flex flex-wrap gap-4 pt-2">
              <Link
                href="/plan-my-safari"
                className="bg-[#23392B] px-6 py-3 text-xs font-semibold tracking-wider text-[#F4F0E7] uppercase hover:bg-[#18281E]"
              >
                Plan My Safari
              </Link>
              <Link
                href="/contact"
                className="border border-[#23392B] px-6 py-3 text-xs font-semibold tracking-wider text-[#23392B] uppercase hover:bg-[#23392B] hover:text-[#F4F0E7]"
              >
                Contact Our Desk
              </Link>
            </div>
          </div>

          <div className="relative aspect-[4/3] overflow-hidden border border-[#E3DACB] lg:col-span-6">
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
