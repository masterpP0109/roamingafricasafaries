"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { useRef, useState } from "react";
import {
  ArrowRight,
  BedDouble,
  Clock,
  Compass,
  CreditCard,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  ShoppingBag,
} from "lucide-react";
import {
  ContactFormClient,
  type ContactBrandInfo,
  type ContactTopic,
} from "@/components/contact/ContactFormClient";

export function ContactJourneyHub({
  brand,
  whatsappButtonLabel,
  waUrl,
  journeyTimeline,
}: {
  brand: ContactBrandInfo;
  whatsappButtonLabel: string;
  waUrl: string;
  journeyTimeline: ReactNode;
}) {
  const [selectedTopic, setSelectedTopic] = useState<ContactTopic>("NEW_SAFARI");
  const formSectionRef = useRef<HTMLElement | null>(null);

  function selectTopicAndScroll(topic: ContactTopic) {
    setSelectedTopic(topic);
    formSectionRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }

  return (
    <>
      {/* SECTION A — CHOOSE YOUR PATH */}
      <section className="mx-auto max-w-7xl px-4 pt-14 pb-10 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold tracking-[0.24em] text-[#B4520B] uppercase">
            Start Where You Are
          </p>
          <h2 className="mt-2 font-editorial text-3xl font-semibold text-[#161412] sm:text-4xl">
            Choose the Fastest Path for Your Trip
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#59524C] sm:text-base">
            Select what you need below and our form will tailor itself
            immediately—or speak directly with our Victoria Falls team.
          </p>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {/* Card 1: Plan a New Safari */}
          <div className="flex flex-col justify-between border border-[#E5DAC9] bg-[#FAF6EE] p-6">
            <div>
              <span className="inline-flex h-9 w-9 items-center justify-center bg-[#161412] text-[#EA7D19]">
                <Compass className="h-4 w-4" />
              </span>
              <h3 className="mt-4 font-editorial text-2xl font-semibold text-[#161412]">
                Plan a New Safari
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#59524C]">
                Custom multi-day itineraries combining Victoria Falls, Zambezi
                National Park, and Chobe around your dates.
              </p>
            </div>
            <div className="mt-5 space-y-2.5">
              <button
                type="button"
                onClick={() => selectTopicAndScroll("NEW_SAFARI")}
                className="inline-flex w-full items-center justify-between bg-[#161412] px-4 py-2.5 text-xs font-semibold tracking-wider text-[#FAF6EE] uppercase hover:bg-[#0F0D0C]"
              >
                <span>Start Safari Enquiry</span>
                <ArrowRight className="h-3.5 w-3.5 text-[#EA7D19]" />
              </button>
              <Link
                href="/plan-my-safari"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#B4520B] underline underline-offset-4 hover:text-[#161412]"
              >
                <span>Or open the full Safari Planner</span>
              </Link>
            </div>
          </div>

          {/* Card 2: Stays & Experiences */}
          <div className="flex flex-col justify-between border border-[#E5DAC9] bg-[#FAF6EE] p-6">
            <div>
              <span className="inline-flex h-9 w-9 items-center justify-center bg-[#161412] text-[#EA7D19]">
                <BedDouble className="h-4 w-4" />
              </span>
              <h3 className="mt-4 font-editorial text-2xl font-semibold text-[#161412]">
                Stays &amp; Experiences
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#59524C]">
                Ask about hotel availability, helicopter flights, sunset
                cruises, white-water rafting, or Chobe day trips.
              </p>
            </div>
            <div className="mt-5 space-y-2.5">
              <button
                type="button"
                onClick={() => selectTopicAndScroll("EXPERIENCES")}
                className="inline-flex w-full items-center justify-between bg-[#161412] px-4 py-2.5 text-xs font-semibold tracking-wider text-[#FAF6EE] uppercase hover:bg-[#0F0D0C]"
              >
                <span>Ask About Stays &amp; Tours</span>
                <ArrowRight className="h-3.5 w-3.5 text-[#EA7D19]" />
              </button>
              <Link
                href="/my-safari-basket"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#B4520B] underline underline-offset-4 hover:text-[#161412]"
              >
                <span>Review your Safari Basket</span>
              </Link>
            </div>
          </div>

          {/* Card 3: Existing Quote or Payment */}
          <div className="flex flex-col justify-between border border-[#E5DAC9] bg-[#FAF6EE] p-6">
            <div>
              <span className="inline-flex h-9 w-9 items-center justify-center bg-[#161412] text-[#EA7D19]">
                <CreditCard className="h-4 w-4" />
              </span>
              <h3 className="mt-4 font-editorial text-2xl font-semibold text-[#161412]">
                Existing Quote or Payment
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#59524C]">
                Follow up on an existing quote reference, adjust guest details,
                or settle a deposit or balance securely.
              </p>
            </div>
            <div className="mt-5 space-y-2.5">
              <button
                type="button"
                onClick={() => selectTopicAndScroll("EXISTING_BOOKING")}
                className="inline-flex w-full items-center justify-between bg-[#161412] px-4 py-2.5 text-xs font-semibold tracking-wider text-[#FAF6EE] uppercase hover:bg-[#0F0D0C]"
              >
                <span>Update Existing Booking</span>
                <ArrowRight className="h-3.5 w-3.5 text-[#EA7D19]" />
              </button>
              <Link
                href="/pay"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#B4520B] underline underline-offset-4 hover:text-[#161412]"
              >
                <span>Open Payment Portal</span>
              </Link>
            </div>
          </div>

          {/* Card 4: Urgent / Already Travelling */}
          <div className="flex flex-col justify-between border border-[#D96B16]/45 bg-[#161412] p-6 text-[#FAF6EE]">
            <div>
              <span className="inline-flex h-9 w-9 items-center justify-center bg-[#D96B16] text-white">
                <MessageSquare className="h-4 w-4" />
              </span>
              <h3 className="mt-4 font-editorial text-2xl font-semibold text-[#FAF6EE]">
                Urgent or In-Destination
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#FAF6EE]/80">
                Already in Victoria Falls or need same-day transfer &amp;
                activity help? Reach our desk live ({brand.supportHours}).
              </p>
            </div>
            <div className="mt-5 space-y-2.5">
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-between bg-[#D96B16] px-4 py-2.5 text-xs font-semibold tracking-wider text-white uppercase hover:bg-[#B4520B]"
              >
                <span>WhatsApp Now</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </a>
              <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-[#FAF6EE]/85">
                {brand.phones.map((num) => (
                  <a
                    key={num}
                    href={`tel:${num.replace(/[^\d+]/g, "")}`}
                    className="underline underline-offset-4 hover:text-[#EA7D19]"
                  >
                    {num}
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SERVER-RENDERED 5-STEP CUSTOMER JOURNEY TIMELINE */}
      {journeyTimeline}

      {/* SECTION B — DIRECT DESK & GUIDED CONTACT FORM */}
      <section
        id="contact-form"
        ref={formSectionRef}
        className="mx-auto max-w-7xl scroll-mt-24 px-4 py-14 sm:px-6 lg:px-8"
      >
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-5">
            <div className="space-y-5 border border-[#E5DAC9] bg-[#FAF6EE] p-6">
              <div>
                <p className="text-xs font-semibold tracking-[0.2em] text-[#B4520B] uppercase">
                  Victoria Falls Specialist Desk
                </p>
                <h2 className="mt-1 font-editorial text-2xl font-semibold text-[#161412]">
                  Direct Contact Details
                </h2>
              </div>

              <div className="flex items-start gap-3">
                <MapPin className="mt-1 h-5 w-5 shrink-0 text-[#B4520B]" />
                <div>
                  <p className="text-xs font-semibold tracking-wider text-[#B4520B] uppercase">
                    Local Office &amp; Coverage
                  </p>
                  <p className="text-sm font-medium text-[#231F1C]">
                    {brand.location} · Serving Victoria Falls, Zambezi National
                    Park &amp; Chobe
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail className="mt-1 h-5 w-5 shrink-0 text-[#B4520B]" />
                <div>
                  <p className="text-xs font-semibold tracking-wider text-[#B4520B] uppercase">
                    Bookings Email
                  </p>
                  <a
                    href={`mailto:${brand.email}`}
                    className="text-sm font-medium text-[#161412] underline underline-offset-4 hover:text-[#B4520B]"
                  >
                    {brand.email}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="mt-1 h-5 w-5 shrink-0 text-[#B4520B]" />
                <div>
                  <p className="text-xs font-semibold tracking-wider text-[#B4520B] uppercase">
                    Telephone &amp; WhatsApp
                  </p>
                  <div className="mt-0.5 flex flex-wrap gap-x-3 gap-y-1 text-sm font-medium text-[#231F1C]">
                    {brand.phones.map((num) => (
                      <a
                        key={num}
                        href={`tel:${num.replace(/[^\d+]/g, "")}`}
                        className="underline underline-offset-4 hover:text-[#B4520B]"
                      >
                        {num}
                      </a>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3 border-t border-[#E5DAC9] pt-4">
                <Clock className="mt-1 h-5 w-5 shrink-0 text-[#B4520B]" />
                <div>
                  <p className="text-xs font-semibold tracking-wider text-[#B4520B] uppercase">
                    Support Hours &amp; Response Promise
                  </p>
                  <p className="text-sm text-[#231F1C]">{brand.supportHours}</p>
                  <p className="mt-1 text-xs text-[#59524C]">
                    Typical reply: under 30 minutes on WhatsApp · 2–4 hours by
                    email.
                  </p>
                </div>
              </div>
            </div>

            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 border border-[#161412] bg-[#161412] px-6 py-4 text-xs font-semibold tracking-wider text-[#F3ECE0] uppercase hover:bg-[#0F0D0C]"
            >
              <MessageSquare className="h-4 w-4 text-[#EA7D19]" />
              <span>{whatsappButtonLabel}</span>
            </a>

            <div className="border border-[#E5DAC9] bg-white p-6">
              <p className="text-xs font-semibold tracking-[0.2em] text-[#B4520B] uppercase">
                Prefer to Self-Plan First?
              </p>
              <p className="mt-1 text-sm text-[#59524C]">
                Use our planning tools to shortlist stays and activities before
                we prepare your formal quote:
              </p>
              <ul className="mt-4 space-y-2.5 text-sm font-medium text-[#161412]">
                <li>
                  <Link
                    href="/plan-my-safari"
                    className="inline-flex items-center gap-2 hover:text-[#B4520B]"
                  >
                    <Compass className="h-4 w-4 text-[#D96B16]" />
                    <span>Personalised Safari Planner →</span>
                  </Link>
                </li>
                <li>
                  <Link
                    href="/compass"
                    className="inline-flex items-center gap-2 hover:text-[#B4520B]"
                  >
                    <Compass className="h-4 w-4 text-[#D96B16]" />
                    <span>The Roaming Compass Matcher →</span>
                  </Link>
                </li>
                <li>
                  <Link
                    href="/my-safari-basket"
                    className="inline-flex items-center gap-2 hover:text-[#B4520B]"
                  >
                    <ShoppingBag className="h-4 w-4 text-[#D96B16]" />
                    <span>My Safari Basket →</span>
                  </Link>
                </li>
                <li>
                  <Link
                    href="/pay"
                    className="inline-flex items-center gap-2 hover:text-[#B4520B]"
                  >
                    <CreditCard className="h-4 w-4 text-[#D96B16]" />
                    <span>Official Payment Portal →</span>
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="lg:col-span-7">
            <ContactFormClient
              selectedTopic={selectedTopic}
              onTopicChange={setSelectedTopic}
              brand={brand}
            />
          </div>
        </div>
      </section>
    </>
  );
}
