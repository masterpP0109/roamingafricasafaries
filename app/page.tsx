import Image from "next/image";
import Link from "next/link";
import {
  Compass,
  Feather,
  Globe,
  HeartHandshake,
  Lock,
  MapPin,
  ShieldCheck,
  Waves,
} from "lucide-react";
import {
  getPublicGuides,
  getPublishedDestinations,
  getPublishedExperiences,
  getPublishedJourneys,
  getPublishedVerifiedReviews,
} from "@/lib/data/public";
import { BRAND, buildWhatsAppUrl } from "@/lib/brand";
import { DestinationCard } from "@/components/cards/DestinationCard";
import { JourneyCard } from "@/components/cards/JourneyCard";
import { RoamingCompass } from "@/components/compass/RoamingCompass";
import { DayInTheWild } from "@/components/home/DayInTheWild";

const MOTIVATION_ITEMS = [
  {
    key: "wildlife",
    title: "Wildlife & Nature",
    description: "Elephants along the Chobe & Zambezi, open 4x4 drives, and riverine birding.",
    href: "/experiences?motivation=wildlife",
  },
  {
    key: "adventure",
    title: "Adventure & Adrenaline",
    description: "Batoka Gorge white-water rafting, gorge swing, zipline, and jetboating.",
    href: "/experiences?motivation=adventure",
  },
  {
    key: "romance",
    title: "Romance & Escape",
    description: "Sunset and dinner cruises on the upper Zambezi, plus Flight of Angels flights.",
    href: "/experiences?motivation=romance",
  },
  {
    key: "family",
    title: "Family Memories",
    description: "Age-checked river cruises, rainforest walks, elephant encounters, and Chobe.",
    href: "/experiences?motivation=family",
  },
  {
    key: "culture",
    title: "Culture & Discovery",
    description: "Local Victoria Falls storytelling and evening Boma cultural hospitality.",
    href: "/experiences?motivation=culture",
  },
  {
    key: "luxury",
    title: "Luxury & Relaxation",
    description: "Unhurried upper-deck river cruising and extended 25-minute helicopter loops.",
    href: "/experiences?motivation=luxury",
  },
];

const REASSURANCE_ITEMS = [
  {
    title: "How Safari Planning Works",
    body: "Explore individual activities or use the Personalised Safari Planner. Our Victoria Falls specialists verify operator availability before issuing a private Safari Storybook quotation.",
  },
  {
    title: "Accommodation Arrangements",
    body: "Activity prices are published clearly in USD. When building multi-day itineraries, accommodation is tailored to your preferred comfort tier and quoted transparently.",
  },
  {
    title: "Transparent Assisted Booking",
    body: "We never simulate live supplier inventory. Every booking passes through confirmed availability checks so you only pay once services are genuinely secured.",
  },
  {
    title: "Payment Security & Options",
    body: "Checkout calculates totals strictly on the server and supports reconciled USD bank transfers alongside Zimbabwe-compatible hosted gateways (Paynow / Pesepay when merchant keys are active).",
  },
  {
    title: "Travel & Border Preparation",
    body: "Every confirmed traveller receives a Journey Passport detailing pickup times, visa reminders for Kazungula/Chobe crossings, and packing guidance.",
  },
  {
    title: "Direct Local Support",
    body: "Speak directly with our Victoria Falls team via email or WhatsApp before, during, and after your trip—never a distant call centre.",
  },
];

export default async function HomePage() {
  const [destinations, experiences, journeys, reviews, guides] = await Promise.all([
    getPublishedDestinations(),
    getPublishedExperiences(),
    getPublishedJourneys(),
    getPublishedVerifiedReviews(),
    getPublicGuides(),
  ]);

  const airCount = experiences.filter((e) => e.category === "AIR").length;
  const landCount = experiences.filter((e) => e.category === "LAND").length;
  const waterCount = experiences.filter((e) => e.category === "WATER").length;

  const waUrl = buildWhatsAppUrl(
    "Hello Roaming Africa Safaris, I would like to start planning my Victoria Falls safari."
  );

  return (
    <div className="bg-[#F4F0E7] text-[#222622]">
      {/* SECTION 1 — IMMERSIVE HERO */}
      <section className="relative flex min-h-[78vh] items-end overflow-hidden bg-[#18281E]">
        <Image
          src="/images/hero-victoria-falls.jpg"
          alt="Sunrise mist rising over Victoria Falls and the Batoka Gorge"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center opacity-80"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#18281E] via-[#18281E]/50 to-transparent"
        />
        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 pb-16 pt-28 sm:px-6 lg:px-8 lg:pb-24">
          <p className="text-xs font-semibold tracking-[0.28em] text-[#D0B78B] uppercase">
            Victoria Falls · Zambezi · Chobe
          </p>
          <h1 className="mt-3 max-w-3xl font-editorial text-5xl leading-[1.05] font-semibold text-[#F4F0E7] sm:text-6xl lg:text-7xl">
            Go where the wild calls.
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-[#F4F0E7]/90 sm:text-lg">
            Extraordinary African journeys, thoughtfully crafted around you—from the
            first dream to the final footprint.
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <Link
              href="/plan-my-safari"
              className="bg-[#D0B78B] px-7 py-3.5 text-xs font-semibold tracking-[0.18em] text-[#18281E] uppercase transition-colors hover:bg-[#F4F0E7]"
            >
              Find Your Safari
            </Link>
            <Link
              href="/experiences"
              className="border border-[#F4F0E7]/70 bg-[#18281E]/40 px-7 py-3.5 text-xs font-semibold tracking-[0.18em] text-[#F4F0E7] uppercase backdrop-blur-xs transition-colors hover:bg-[#F4F0E7] hover:text-[#18281E]"
            >
              Explore Experiences
            </Link>
          </div>
        </div>
      </section>

      {/* SECTION 2 — TRAVEL MOTIVATION DISCOVERY & ROAMING COMPASS */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-[0.24em] text-[#967B52] uppercase">
            Dream &amp; Discover
          </p>
          <h2 className="mt-2 font-editorial text-4xl font-semibold text-[#23392B] sm:text-5xl">
            What brings you to Africa?
          </h2>
          <p className="mt-3 text-base text-[#5A6058]">
            Choose a travel motivation below or use The Roaming Compass to match
            verified experiences to your pace, party, and budget.
          </p>
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {MOTIVATION_ITEMS.map((item) => (
            <Link
              key={item.key}
              href={item.href}
              className="group border border-[#E3DACB] bg-[#FAF8F3] p-6 transition-colors hover:border-[#23392B]"
            >
              <h3 className="font-editorial text-2xl font-semibold text-[#23392B] group-hover:text-[#967B52]">
                {item.title}
              </h3>
              <p className="mt-2 text-sm text-[#5A6058]">{item.description}</p>
              <p className="mt-4 text-xs font-semibold tracking-wider text-[#967B52] uppercase">
                Explore matching experiences →
              </p>
            </Link>
          ))}
        </div>

        <div className="mt-10">
          <RoamingCompass />
        </div>
      </section>

      {/* SECTION 3 — AIR, LAND AND WATER */}
      <section className="border-y border-[#E3DACB] bg-[#FAF8F3] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-[0.24em] text-[#967B52] uppercase">
                Signature Perspectives
              </p>
              <h2 className="mt-2 font-editorial text-4xl font-semibold text-[#23392B] sm:text-5xl">
                Air, Land &amp; Water
              </h2>
              <p className="mt-3 text-base text-[#5A6058]">
                Every Roaming Africa Safaris adventure belongs to one of three natural
                elements around Victoria Falls, Zambezi National Park, and Chobe.
              </p>
            </div>
            <Link
              href="/experiences"
              className="border border-[#23392B] px-5 py-2.5 text-xs font-semibold tracking-wider text-[#23392B] uppercase hover:bg-[#23392B] hover:text-[#F4F0E7]"
            >
              View All {experiences.length} Experiences
            </Link>
          </div>

          <div className="mt-10 grid gap-6 lg:grid-cols-3">
            {[
              {
                category: "AIR",
                title: "See beyond the horizon.",
                copy: "12–13 minute and 25 minute scenic helicopter flights over Victoria Falls, Batoka Gorge, and Zambezi islands.",
                count: airCount,
                image: "/images/air-helicopter-falls.jpg",
                href: "/experiences?category=AIR",
                icon: Feather,
              },
              {
                category: "LAND",
                title: "Journey into the wild.",
                copy: "Zambezi game drives, full-day Chobe safaris, rainforest walking tours, gorge swings, ziplining, and Boma evenings.",
                count: landCount,
                image: "/images/land-zambezi-wildlife.jpg",
                href: "/experiences?category=LAND",
                icon: Compass,
              },
              {
                category: "WATER",
                title: "Discover life along the river.",
                copy: "Upper-Zambezi sunset, luxury, and dinner cruises alongside Grade IV–V white-water rafting and jetboating.",
                count: waterCount,
                image: "/images/water-zambezi-sunset.jpg",
                href: "/experiences?category=WATER",
                icon: Waves,
              },
            ].map((pillar) => (
              <Link
                key={pillar.category}
                href={pillar.href}
                className="group relative flex min-h-[420px] flex-col justify-end overflow-hidden border border-[#E3DACB] bg-[#18281E]"
              >
                <Image
                  src={pillar.image}
                  alt={`${pillar.category} experiences — ${pillar.title}`}
                  fill
                  sizes="(max-width: 1024px) 100vw, 33vw"
                  className="object-cover opacity-80 transition-transform duration-500 group-hover:scale-[1.04]"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#18281E] via-[#18281E]/45 to-transparent"
                />
                <div className="relative z-10 p-7 text-[#F4F0E7]">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.26em] text-[#D0B78B] uppercase">
                      <pillar.icon className="h-4 w-4" />
                      {pillar.category}
                    </span>
                    <span className="text-xs text-[#F4F0E7]/80">
                      {pillar.count} experiences
                    </span>
                  </div>
                  <h3 className="mt-2 font-editorial text-3xl font-semibold">
                    {pillar.title}
                  </h3>
                  <p className="mt-2 text-sm text-[#F4F0E7]/85">{pillar.copy}</p>
                  <p className="mt-4 text-xs font-semibold tracking-wider text-[#D0B78B] uppercase">
                    Explore {pillar.category} →
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 4 — SIGNATURE SAFARI JOURNEYS */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.24em] text-[#967B52] uppercase">
              Curated Frameworks
            </p>
            <h2 className="mt-2 font-editorial text-4xl font-semibold text-[#23392B] sm:text-5xl">
              Signature Safari Journeys
            </h2>
            <p className="mt-3 text-base text-[#5A6058]">
              Thoughtfully paced multi-day itineraries combining our verified Air,
              Land &amp; Water experiences. Every journey is tailored to your dates and
              accommodation preferences.
            </p>
          </div>
          <Link
            href="/safaris"
            className="text-xs font-semibold tracking-wider text-[#23392B] underline decoration-[#967B52] underline-offset-4 uppercase"
          >
            All Safari Journeys →
          </Link>
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-2">
          {journeys.map((journey) => (
            <JourneyCard
              key={journey.id}
              slug={journey.slug}
              title={journey.title}
              subtitle={journey.subtitle}
              durationDays={journey.durationDays}
              durationNights={journey.durationNights}
              travelStyle={journey.travelStyle}
              destinations={journey.destinations.map((d) => d.destination.name)}
              highlights={journey.highlights}
              indicativePriceCents={journey.indicativePriceCents}
              featuredImage={journey.featuredImage}
              isIndicativeOnly={journey.isIndicativeOnly}
            />
          ))}
        </div>
      </section>

      {/* SECTION 5 — EXPLORE DESTINATIONS */}
      <section className="border-t border-[#E3DACB] bg-[#FAF8F3] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-[0.24em] text-[#967B52] uppercase">
                Where We Operate
              </p>
              <h2 className="mt-2 font-editorial text-4xl font-semibold text-[#23392B] sm:text-5xl">
                Explore Destinations
              </h2>
              <p className="mt-3 text-base text-[#5A6058]">
                Grounded local expertise across Victoria Falls, Zambezi National Park,
                and cross-border Chobe National Park in Botswana.
              </p>
            </div>
            <Link
              href="/destinations"
              className="text-xs font-semibold tracking-wider text-[#23392B] underline decoration-[#967B52] underline-offset-4 uppercase"
            >
              View Destination Guides →
            </Link>
          </div>

          <div className="mt-10 grid gap-8 md:grid-cols-3">
            {destinations.map((dest) => (
              <DestinationCard
                key={dest.id}
                slug={dest.slug}
                name={dest.name}
                country={dest.country}
                subtitle={dest.subtitle}
                shortDescription={dest.shortDescription}
                featuredImage={dest.featuredImage}
                experienceCount={dest._count.experiences}
              />
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 6 — WHY ROAM WITH US? */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="text-xs font-semibold tracking-[0.24em] text-[#967B52] uppercase">
              Why Roam With Us
            </p>
            <h2 className="mt-2 font-editorial text-4xl font-semibold text-[#23392B]">
              Local presence. Clear arrangements. Human care.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#5A6058]">
              Based directly in Victoria Falls, Zimbabwe, we coordinate every flight,
              river cruise, border crossing, and safari pickup with clarity rather than
              automated guesswork.
            </p>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:col-span-8">
            {[
              {
                icon: MapPin,
                title: "Victoria Falls Local Desk",
                body: "On-the-ground coordination across Victoria Falls, Zambezi National Park, and Kazungula transfers.",
              },
              {
                icon: HeartHandshake,
                title: "Personalised Specialist Support",
                body: "Reach our team directly by WhatsApp, phone, or email for realistic timing and age-appropriate advice.",
              },
              {
                icon: ShieldCheck,
                title: "Published USD Activity Rates",
                body: "Clear per-person activity pricing upfront, with any statutory park fees and terms itemised before acceptance.",
              },
              {
                icon: Lock,
                title: "Verified Booking & Payment Flow",
                body: "Versioned Safari Storybook quotations lock agreed pricing, paired with hosted payment readiness and Journey Passport receipts.",
              },
            ].map((adv) => (
              <div
                key={adv.title}
                className="border border-[#E3DACB] bg-[#FAF8F3] p-6"
              >
                <adv.icon className="h-5 w-5 text-[#967B52]" />
                <h3 className="mt-3 font-editorial text-2xl font-semibold text-[#23392B]">
                  {adv.title}
                </h3>
                <p className="mt-2 text-sm text-[#5A6058]">{adv.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 7 — A DAY IN THE WILD */}
      <DayInTheWild />

      {/* SECTION 8 — MEET YOUR SAFARI SPECIALISTS */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.24em] text-[#967B52] uppercase">
              Human Expertise
            </p>
            <h2 className="mt-2 font-editorial text-4xl font-semibold text-[#23392B] sm:text-5xl">
              Meet Your Safari Specialists
            </h2>
            <p className="mt-3 text-base text-[#5A6058]">
              Every journey is reviewed by our Victoria Falls operations desk so pickup
              windows, border timings, and activity pacing work smoothly together.
            </p>
          </div>
          <Link
            href="/our-guides"
            className="text-xs font-semibold tracking-wider text-[#23392B] underline decoration-[#967B52] underline-offset-4 uppercase"
          >
            Our Guides &amp; Team →
          </Link>
        </div>

        {guides.length > 0 ? (
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {guides.map((guide) => (
              <div
                key={guide.id}
                className="border border-[#E3DACB] bg-[#FAF8F3] p-6"
              >
                <h3 className="font-editorial text-2xl font-semibold text-[#23392B]">
                  {guide.name}
                </h3>
                {guide.title && (
                  <p className="text-xs font-semibold tracking-wider text-[#967B52] uppercase">
                    {guide.title}
                  </p>
                )}
                {guide.bio && <p className="mt-3 text-sm text-[#5A6058]">{guide.bio}</p>}
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-10 grid gap-6 border border-[#E3DACB] bg-[#FAF8F3] p-8 md:grid-cols-3">
            <div>
              <p className="text-xs font-semibold tracking-[0.2em] text-[#967B52] uppercase">
                Victoria Falls Desk
              </p>
              <h3 className="mt-2 font-editorial text-2xl font-semibold text-[#23392B]">
                Bookings &amp; Itinerary Coordination
              </h3>
              <p className="mt-2 text-sm text-[#5A6058]">
                Direct email ({BRAND.email}) and WhatsApp ({BRAND.phones[0]}) support for
                tailoring Air, Land &amp; Water combinations.
              </p>
            </div>
            <div>
              <p className="text-xs font-semibold tracking-[0.2em] text-[#967B52] uppercase">
                Local Logistics
              </p>
              <h3 className="mt-2 font-editorial text-2xl font-semibold text-[#23392B]">
                Cross-Border &amp; Transfer Precision
              </h3>
              <p className="mt-2 text-sm text-[#5A6058]">
                Coordinated hotel pickups, Kazungula border guidance for Chobe, and
                real-time seasonal water-level advice.
              </p>
            </div>
            <div className="flex flex-col justify-between border-t border-[#E3DACB] pt-4 md:border-l md:border-t-0 md:pl-6 md:pt-0">
              <p className="text-xs text-[#5A6058]">
                Named guide portraits and personal biographies are managed in the CMS
                and published once staff approvals are completed.
              </p>
              <Link
                href="/contact"
                className="mt-4 inline-block text-xs font-semibold tracking-wider text-[#23392B] uppercase underline underline-offset-4"
              >
                Speak to the Victoria Falls Desk →
              </Link>
            </div>
          </div>
        )}
      </section>

      {/* SECTION 9 — VERIFIED GUEST STORIES */}
      <section className="border-y border-[#E3DACB] bg-[#FAF8F3] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.24em] text-[#967B52] uppercase">
              Verified Feedback
            </p>
            <h2 className="mt-2 font-editorial text-4xl font-semibold text-[#23392B] sm:text-5xl">
              Guest Stories
            </h2>
          </div>

          {reviews.length > 0 ? (
            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {reviews.map((rev) => (
                <blockquote
                  key={rev.id}
                  className="flex flex-col justify-between border border-[#E3DACB] bg-white p-6"
                >
                  <p className="text-sm leading-relaxed text-[#222622]">
                    &ldquo;{rev.quote}&rdquo;
                  </p>
                  <footer className="mt-5 border-t border-[#E3DACB] pt-4 text-xs text-[#5A6058]">
                    <p className="font-semibold text-[#23392B]">{rev.guestName}</p>
                    <p>
                      {rev.guestOrigin ? `${rev.guestOrigin} · ` : ""}
                      Verified via {rev.platformName}
                    </p>
                  </footer>
                </blockquote>
              ))}
            </div>
          ) : (
            <div className="mt-8 flex flex-col items-start justify-between gap-6 border border-[#E3DACB] bg-white p-8 md:flex-row md:items-center">
              <div className="max-w-2xl">
                <h3 className="font-editorial text-2xl font-semibold text-[#23392B]">
                  Verified guest stories are curated through our post-safari review workflow
                </h3>
                <p className="mt-2 text-sm text-[#5A6058]">
                  We publish only verified customer feedback with source attribution—never
                  fabricated ratings or placeholder testimonials. Travelled with us recently?
                  Share your experience directly with our Victoria Falls team.
                </p>
              </div>
              <Link
                href="/contact"
                className="shrink-0 border border-[#23392B] px-5 py-2.5 text-xs font-semibold tracking-wider text-[#23392B] uppercase hover:bg-[#23392B] hover:text-[#F4F0E7]"
              >
                Share Feedback
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* SECTION 10 — PLANNING REASSURANCE */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-[0.24em] text-[#967B52] uppercase">
            Clarity Before Commitment
          </p>
          <h2 className="mt-2 font-editorial text-4xl font-semibold text-[#23392B] sm:text-5xl">
            Planning Reassurance
          </h2>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {REASSURANCE_ITEMS.map((item) => (
            <div key={item.title} className="border border-[#E3DACB] bg-[#FAF8F3] p-6">
              <h3 className="font-editorial text-2xl font-semibold text-[#23392B]">
                {item.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#5A6058]">{item.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 11 — FINAL CONVERSION INVITATION */}
      <section className="border-t border-[#E3DACB] bg-[#23392B] py-20 text-[#F4F0E7]">
        <div className="mx-auto flex max-w-4xl flex-col items-center px-4 text-center sm:px-6 lg:px-8">
          <Globe className="h-7 w-7 text-[#D0B78B]" />
          <h2 className="mt-4 font-editorial text-4xl font-semibold sm:text-6xl">
            Your story starts here.
          </h2>
          <p className="mt-4 max-w-xl text-base text-[#F4F0E7]/85">
            Share your dates, travel style, and interests to receive a personalised
            Safari Storybook proposal—or message our Victoria Falls desk directly.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link
              href="/plan-my-safari"
              className="bg-[#D0B78B] px-7 py-3.5 text-xs font-semibold tracking-[0.18em] text-[#18281E] uppercase transition-colors hover:bg-[#F4F0E7]"
            >
              Plan My Safari
            </Link>
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="border border-[#D0B78B] px-7 py-3.5 text-xs font-semibold tracking-[0.18em] text-[#F4F0E7] uppercase transition-colors hover:bg-[#D0B78B] hover:text-[#18281E]"
            >
              Chat on WhatsApp
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
