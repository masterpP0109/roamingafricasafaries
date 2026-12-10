"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { buildWhatsAppUrlWithNumber } from "@/lib/brand";
import { useSiteContent } from "@/components/site-cms/SiteMediaProvider";
import { BrandMark } from "@/components/ui/BrandMark";

export function SiteFooter() {
  const pathname = usePathname();
  const { brand } = useSiteContent();

  if (pathname.startsWith("/admin") || pathname.startsWith("/pay/")) {
    return null;
  }

  const waUrl = buildWhatsAppUrlWithNumber(
    "Hello Roaming Africa Safaris, I would like assistance planning a Victoria Falls experience.",
    brand.whatsappNumberE164
  );

  return (
    <footer className="border-t border-[#EA7D19]/25 bg-[#161412] text-[#FAF6EE]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <Link href="/" className="inline-block">
              <BrandMark variant="dark" size="md" />
            </Link>
            <p className="text-sm leading-relaxed text-[#FAF6EE]/80">
              {brand.footerDescription}
            </p>
            <div className="space-y-1 text-xs text-[#FAF6EE]/80">
              <p>Trading style: {brand.registeredTradingName}</p>
              <p>
                Email:{" "}
                <a
                  href={`mailto:${brand.email}`}
                  className="underline underline-offset-4 hover:text-[#EA7D19]"
                >
                  {brand.email}
                </a>
              </p>
              <p>Phone / WhatsApp: {brand.phones.join(" · ")}</p>
              <p>Hours: {brand.supportHours}</p>
            </div>
          </div>

          <div>
            <h3 className="mb-4 text-xs font-semibold tracking-[0.2em] text-[#EA7D19] uppercase">
              Explore Africa
            </h3>
            <ul className="space-y-2.5 text-sm text-[#FAF6EE]/85">
              <li>
                <Link href="/destinations/victoria-falls" className="hover:text-[#EA7D19]">
                  Victoria Falls, Zimbabwe
                </Link>
              </li>
              <li>
                <Link href="/destinations/zambezi-national-park" className="hover:text-[#EA7D19]">
                  Zambezi National Park
                </Link>
              </li>
              <li>
                <Link href="/destinations/chobe-national-park" className="hover:text-[#EA7D19]">
                  Chobe National Park, Botswana
                </Link>
              </li>
              <li>
                <Link href="/accommodations" className="hover:text-[#EA7D19]">
                  Hotels &amp; Safari Lodges
                </Link>
              </li>
              <li>
                <Link href="/experiences" className="hover:text-[#EA7D19]">
                  Air, Land &amp; Water Experiences
                </Link>
              </li>
              <li>
                <Link href="/gallery" className="hover:text-[#EA7D19]">
                  Photography &amp; Video Gallery
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="mb-4 text-xs font-semibold tracking-[0.2em] text-[#EA7D19] uppercase">
              Planning &amp; Support
            </h3>
            <ul className="space-y-2.5 text-sm text-[#FAF6EE]/85">
              <li>
                <Link href="/safaris" className="hover:text-[#EA7D19]">
                  Signature Safari Journeys
                </Link>
              </li>
              <li>
                <Link href="/compass" className="hover:text-[#EA7D19]">
                  The Roaming Compass
                </Link>
              </li>
              <li>
                <Link href="/plan-my-safari" className="hover:text-[#EA7D19]">
                  Personalised Safari Planner
                </Link>
              </li>
              <li>
                <Link href="/pay" className="hover:text-[#EA7D19]">
                  Make a Payment
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-[#EA7D19]">
                  Our Story &amp; Local Team
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-[#EA7D19]">
                  Contact Us
                </Link>
              </li>
              <li>
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-[#EA7D19] underline underline-offset-4 hover:text-white"
                >
                  WhatsApp Safari Desk
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="mb-4 text-xs font-semibold tracking-[0.2em] text-[#EA7D19] uppercase">
              Trust &amp; Policies
            </h3>
            <ul className="space-y-2.5 text-sm text-[#FAF6EE]/85">
              <li>
                <Link href="/responsible-travel" className="hover:text-[#EA7D19]">
                  Responsible Travel
                </Link>
              </li>
              <li>
                <Link href="/booking-terms" className="hover:text-[#EA7D19]">
                  Booking Terms &amp; Conditions
                </Link>
              </li>
              <li>
                <Link href="/cancellation-policy" className="hover:text-[#EA7D19]">
                  Cancellation &amp; Refund Policy
                </Link>
              </li>
              <li>
                <Link href="/privacy-policy" className="hover:text-[#EA7D19]">
                  Privacy &amp; Data Protection
                </Link>
              </li>
            </ul>

            <div className="mt-6 border border-[#EA7D19]/30 bg-[#231F1C] p-3.5 text-xs text-[#FAF6EE]/80">
              <p className="font-semibold text-[#EA7D19]">
                {brand.footerPaymentTitle}
              </p>
              <p className="mt-1">{brand.footerPaymentCopy}</p>
              <Link
                href="/pay"
                className="mt-2.5 inline-block font-semibold text-[#EA7D19] underline underline-offset-4 hover:text-white"
              >
                Open Payment Portal →
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-[#FAF6EE]/15 pt-6 text-xs text-[#FAF6EE]/65 sm:flex-row sm:items-center">
          <p>{brand.footerCopyrightLine}</p>
          <p>{brand.footerRegionsLine}</p>
        </div>
      </div>
    </footer>
  );
}
