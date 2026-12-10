import type { Metadata } from "next";
import Link from "next/link";
import { buildWhatsAppUrlWithNumber } from "@/lib/brand";
import { buildPageMetadata } from "@/lib/seo";
import { getSiteCmsConfig } from "@/lib/site-cms";
import { ContactJourneyHub } from "@/components/contact/ContactJourneyHub";
import { PageHero } from "@/components/ui/PageHero";

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata({
    path: "/contact",
    fallbackTitle: "Contact Our Victoria Falls Travel Specialists",
    fallbackDescription:
      "Reach Roaming Africa Safaris in Victoria Falls by WhatsApp, phone, email, or direct enquiry form. Follow our clear 5-step safari planning journey.",
  });
}

const CUSTOMER_JOURNEY_STEPS = [
  {
    step: "01",
    title: "Share Your Vision",
    timing: "Reply < 30 mins (WhatsApp) · 2–4 hrs (Email)",
    copy: "Tell us your approximate dates, travel party, and what inspires you—by form, WhatsApp, or phone call.",
  },
  {
    step: "02",
    title: "Local Availability Check",
    timing: "Same-day verification",
    copy: "Our Victoria Falls specialists verify live availability with lodges, helicopter operators, river cruises, and Chobe guides.",
  },
  {
    step: "03",
    title: "Tailored Proposal & USD Quote",
    timing: "Clear, itemised inclusions",
    copy: "Receive a personalised itinerary and transparent quotation showing park fees, transfers, and inclusions. Adjust freely until it fits.",
  },
  {
    step: "04",
    title: "Secure Your Booking",
    timing: "Card, mobile money or USD transfer",
    copy: "Confirm with a deposit via our official Payment Portal and receive instant payment tracking and booking confirmation.",
  },
  {
    step: "05",
    title: "Seamless Arrival & Local Care",
    timing: "Supported 07:00–19:00 CAT daily",
    copy: "Receive your complete voucher pack and pickup timings before departure, with our Victoria Falls team on WhatsApp throughout your stay.",
  },
] as const;

export default async function ContactPage() {
  const siteCms = await getSiteCmsConfig();
  const { brand, pages } = siteCms.content;
  const { contact } = pages;

  const waUrl = buildWhatsAppUrlWithNumber(
    `Hello ${brand.displayName}, I have a question about Victoria Falls experiences.`,
    brand.whatsappNumberE164
  );

  const journeyTimeline = (
    <section className="border-y border-[#E5DAC9] bg-[#FAF6EE] py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold tracking-[0.24em] text-[#B4520B] uppercase">
            Your Customer Journey
          </p>
          <h2 className="mt-2 font-editorial text-3xl font-semibold text-[#161412] sm:text-4xl">
            How Your Journey Works — From First Hello to Victoria Falls
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#59524C] sm:text-base">
            Every enquiry follows a clear, transparent five-step path managed by
            real travel specialists based in Victoria Falls.
          </p>
        </div>

        <ol className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-5">
          {CUSTOMER_JOURNEY_STEPS.map((item) => (
            <li
              key={item.step}
              className="flex flex-col justify-between border border-[#E5DAC9] bg-white p-5"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-editorial text-3xl font-semibold text-[#D96B16]">
                    {item.step}
                  </span>
                  <span className="h-px flex-1 bg-[#E5DAC9]" />
                </div>
                <h3 className="mt-3 font-editorial text-xl font-semibold text-[#161412]">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#59524C]">
                  {item.copy}
                </p>
              </div>
              <p className="mt-4 border-t border-[#E5DAC9]/70 pt-3 text-[11px] font-semibold tracking-wider text-[#B4520B] uppercase">
                {item.timing}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );

  return (
    <div className="bg-[#F3ECE0]">
      <PageHero
        eyebrow={contact.hero.eyebrow}
        title={contact.hero.title}
        description={contact.hero.description || brand.supportHours}
        image={contact.hero.image}
        imageAlt={contact.hero.imageAlt}
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Contact" }]}
        action={
          <a
            href="#contact-form"
            className="inline-flex items-center bg-[#D96B16] px-5 py-3 text-xs font-semibold tracking-wider text-white uppercase hover:bg-[#B4520B]"
          >
            Send an Enquiry
          </a>
        }
      />

      <ContactJourneyHub
        brand={brand}
        whatsappButtonLabel={contact.whatsappButtonLabel}
        waUrl={waUrl}
        journeyTimeline={journeyTimeline}
      />

      {/* PRE-CONTACT TRAVEL & BOOKING FAQS */}
      <section className="border-t border-[#E5DAC9] bg-[#FAF6EE] py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.24em] text-[#B4520B] uppercase">
              Before You Reach Out
            </p>
            <h2 className="mt-2 font-editorial text-3xl font-semibold text-[#161412]">
              Common Questions From Travellers
            </h2>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-2">
            <div className="border border-[#E5DAC9] bg-white p-6">
              <h3 className="font-editorial text-xl font-semibold text-[#161412]">
                How quickly will I hear back?
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#59524C]">
                Our Victoria Falls desk operates daily from 07:00 to 19:00 CAT.
                WhatsApp messages usually receive a reply in under 30 minutes,
                and web or email enquiries receive a specialist response within
                2–4 hours.
              </p>
            </div>

            <div className="border border-[#E5DAC9] bg-white p-6">
              <h3 className="font-editorial text-xl font-semibold text-[#161412]">
                Can I enquire if my dates aren&apos;t fixed yet?
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#59524C]">
                Yes. Share a rough month or travel window and our specialists
                will advise on Victoria Falls water levels, wildlife seasons in
                Zambezi and Chobe, and lodge availability before you lock in
                flights.
              </p>
            </div>

            <div className="border border-[#E5DAC9] bg-white p-6">
              <h3 className="font-editorial text-xl font-semibold text-[#161412]">
                How do deposits and payments work?
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#59524C]">
                Once availability is confirmed and you approve your itemised USD
                quote, you can pay securely by card, mobile money, or USD bank
                transfer through our{" "}
                <Link
                  href="/pay"
                  className="font-semibold text-[#B4520B] underline underline-offset-4"
                >
                  Payment Portal
                </Link>
                . Full details are outlined in our{" "}
                <Link
                  href="/booking-terms"
                  className="font-semibold text-[#B4520B] underline underline-offset-4"
                >
                  Booking Terms
                </Link>
                .
              </p>
            </div>

            <div className="border border-[#E5DAC9] bg-white p-6">
              <h3 className="font-editorial text-xl font-semibold text-[#161412]">
                Can you coordinate cross-border Chobe trips and transfers?
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#59524C]">
                Absolutely. We arrange airport pickups, Kazungula border
                transfers into Botswana&apos;s Chobe National Park, and timing
                across activities, and our{" "}
                <Link
                  href="/cancellation-policy"
                  className="font-semibold text-[#B4520B] underline underline-offset-4"
                >
                  Cancellation Policy
                </Link>{" "}
                keeps terms clear upfront.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
