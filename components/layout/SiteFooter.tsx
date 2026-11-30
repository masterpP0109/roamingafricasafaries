import Link from "next/link";
import { BRAND, buildWhatsAppUrl } from "@/lib/brand";

export function SiteFooter() {
  const waUrl = buildWhatsAppUrl(
    "Hello Roaming Africa Safaris, I would like assistance planning a Victoria Falls experience."
  );

  return (
    <footer className="border-t border-[#23392B]/20 bg-[#23392B] text-[#F4F0E7]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <div>
              <p className="font-editorial text-2xl font-semibold tracking-[0.12em] uppercase">
                Roaming Africa
              </p>
              <p className="text-[11px] tracking-[0.26em] text-[#D0B78B] uppercase">
                Safaris · {BRAND.location}
              </p>
            </div>
            <p className="text-sm leading-relaxed text-[#F4F0E7]/80">
              {BRAND.tagline} Thoughtfully arranged Air, Land &amp; Water experiences
              across Victoria Falls, Zambezi National Park, and Chobe.
            </p>
            <div className="space-y-1 text-xs text-[#F4F0E7]/80">
              <p>Trading style: {BRAND.registeredTradingName}</p>
              <p>Email: {BRAND.email}</p>
              <p>Phone / WhatsApp: {BRAND.phones.join(" · ")}</p>
              <p>Hours: {BRAND.supportHours}</p>
            </div>
          </div>

          <div>
            <h3 className="mb-4 text-xs font-semibold tracking-[0.2em] text-[#D0B78B] uppercase">
              Explore Africa
            </h3>
            <ul className="space-y-2.5 text-sm text-[#F4F0E7]/85">
              <li>
                <Link href="/destinations/victoria-falls" className="hover:text-[#D0B78B]">
                  Victoria Falls, Zimbabwe
                </Link>
              </li>
              <li>
                <Link href="/destinations/zambezi-national-park" className="hover:text-[#D0B78B]">
                  Zambezi National Park
                </Link>
              </li>
              <li>
                <Link href="/destinations/chobe-national-park" className="hover:text-[#D0B78B]">
                  Chobe National Park, Botswana
                </Link>
              </li>
              <li>
                <Link href="/experiences?category=AIR" className="hover:text-[#D0B78B]">
                  Air — Helicopter Flights
                </Link>
              </li>
              <li>
                <Link href="/experiences?category=LAND" className="hover:text-[#D0B78B]">
                  Land — Wildlife &amp; Gorge
                </Link>
              </li>
              <li>
                <Link href="/experiences?category=WATER" className="hover:text-[#D0B78B]">
                  Water — River Cruises &amp; Rafting
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="mb-4 text-xs font-semibold tracking-[0.2em] text-[#D0B78B] uppercase">
              Planning &amp; Support
            </h3>
            <ul className="space-y-2.5 text-sm text-[#F4F0E7]/85">
              <li>
                <Link href="/safaris" className="hover:text-[#D0B78B]">
                  Signature Safari Journeys
                </Link>
              </li>
              <li>
                <Link href="/compass" className="hover:text-[#D0B78B]">
                  The Roaming Compass
                </Link>
              </li>
              <li>
                <Link href="/plan-my-safari" className="hover:text-[#D0B78B]">
                  Personalised Safari Planner
                </Link>
              </li>
              <li>
                <Link href="/my-safari" className="hover:text-[#D0B78B]">
                  My Safari — Journey Passport
                </Link>
              </li>
              <li>
                <Link href="/travel-guide" className="hover:text-[#D0B78B]">
                  Safari Intelligence Hub
                </Link>
              </li>
              <li>
                <Link href="/our-guides" className="hover:text-[#D0B78B]">
                  Meet Your Specialists
                </Link>
              </li>
              <li>
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#D0B78B] underline underline-offset-4 hover:text-white"
                >
                  WhatsApp Safari Desk
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="mb-4 text-xs font-semibold tracking-[0.2em] text-[#D0B78B] uppercase">
              Trust &amp; Policies
            </h3>
            <ul className="space-y-2.5 text-sm text-[#F4F0E7]/85">
              <li>
                <Link href="/responsible-travel" className="hover:text-[#D0B78B]">
                  Responsible Travel
                </Link>
              </li>
              <li>
                <Link href="/booking-terms" className="hover:text-[#D0B78B]">
                  Booking Terms &amp; Conditions
                </Link>
              </li>
              <li>
                <Link href="/cancellation-policy" className="hover:text-[#D0B78B]">
                  Cancellation &amp; Refund Policy
                </Link>
              </li>
              <li>
                <Link href="/privacy-policy" className="hover:text-[#D0B78B]">
                  Privacy &amp; Data Protection
                </Link>
              </li>
              <li>
                <Link href="/admin" className="text-[#F4F0E7]/60 hover:text-[#D0B78B]">
                  Staff Operations CMS
                </Link>
              </li>
            </ul>

            <div className="mt-6 border border-[#D0B78B]/30 bg-[#18281E] p-3.5 text-xs text-[#F4F0E7]/80">
              <p className="font-semibold text-[#D0B78B]">Payment &amp; Credentials</p>
              <p className="mt-1">
                Hosted checkout architecture prepared for Paynow / Pesepay Zimbabwe and
                reconciled USD Bank Transfers. Online card gateway activation pending final
                merchant onboarding.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-[#F4F0E7]/15 pt-6 text-xs text-[#F4F0E7]/65 sm:flex-row sm:items-center">
          <p>
            © 2026 {BRAND.registeredTradingName} · Victoria Falls, Zimbabwe.
          </p>
          <p>
            ZTA / operator credentials displayed here upon company verification.
          </p>
        </div>
      </div>
    </footer>
  );
}
