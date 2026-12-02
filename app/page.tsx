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
  getPublishedAccommodations,
  getPublishedDestinations,
  getPublishedExperiences,
  getPublishedGalleryAssets,
  getPublishedJourneys,
  getPublishedVerifiedReviews,
} from "@/lib/data/public";
import { BRAND, buildWhatsAppUrl } from "@/lib/brand";
import { AccommodationCard } from "@/components/cards/AccommodationCard";
import { DestinationCard } from "@/components/cards/DestinationCard";
import { ExperienceCard } from "@/components/cards/ExperienceCard";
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
  const [
    destinations,
    experiences,
    journeys,
    accommodations,
    galleryAssets,
    reviews,
    guides,
  ] = await Promise.all([
    getPublishedDestinations(),
    getPublishedExperiences(),
    getPublishedJourneys(),
    getPublishedAccommodations(),
    getPublishedGalleryAssets(),
    getPublishedVerifiedReviews(),
    getPublicGuides(),
  ]);

  const featuredExperiences =
    experiences.filter((e) => e.isFeatured).slice(0, 6).length > 0
      ? experiences.filter((e) => e.isFeatured).slice(0, 6)
      : experiences.slice(0, 6);
  const featuredAccommodations =
    accommodations.filter((a) => a.isFeatured).slice(0, 3).length > 0
      ? accommodations.filter((a) => a.isFeatured).slice(0, 3)
      : accommodations.slice(0, 3);
  const featuredGallery =
    galleryAssets.filter((g) => g.isFeatured).slice(0, 6).length > 0
      ? galleryAssets.filter((g) => g.isFeatured).slice(0, 6)
      : galleryAssets.slice(0, 6);

  const airCount = experiences.filter((e) => e.category === "AIR").length;
  const landCount = experiences.filter((e) => e.category === "LAND").length;
  const waterCount = experiences.filter((e) => e.category === "WATER").length;

  const waUrl = buildWhatsAppUrl(
    "Hello Roaming Africa Safaris, I would like to start planning my Victoria Falls safari."
  );

  return (
    <div className="bg-[#F3ECE0] text-[#231F1C]">
      {/* SECTION 1 — IMMERSIVE HERO */}
      <section className="relative flex min-h-[84vh] items-end overflow-hidden bg-[#0F0D0C]">
        <Image
          src="/images/Experiences/Guided Tour of the Falls_/Tour-of-the-falls-7-scaled.jpg"
          alt="Panoramic view of Victoria Falls cascading through lush emerald rainforest mist under a clear African sky"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center opacity-85"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#0F0D0C] via-[#0F0D0C]/50 to-transparent"
        />
        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 pb-16 pt-28 sm:px-6 lg:px-8 lg:pb-24">
          <p className="text-xs font-semibold tracking-[0.28em] text-[#EA7D19] uppercase">
            Victoria Falls · Zambezi · Chobe
          </p>
          <h1 className="mt-3 max-w-3xl font-editorial text-5xl leading-[1.05] font-semibold text-[#F3ECE0] sm:text-6xl lg:text-7xl">
            Go where the wild calls.
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-[#F3ECE0]/90 sm:text-lg">
            Extraordinary African journeys, thoughtfully crafted around you—from the
            first dream to the final footprint.
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <Link
              href="/plan-my-safari"
              className="bg-[#EA7D19] px-7 py-3.5 text-xs font-semibold tracking-[0.18em] text-[#0F0D0C] uppercase transition-colors hover:bg-[#F3ECE0]"
            >
              Find Your Safari
            </Link>
            <Link
              href="/experiences"
              className="border border-[#F3ECE0]/70 bg-[#0F0D0C]/40 px-7 py-3.5 text-xs font-semibold tracking-[0.18em] text-[#F3ECE0] uppercase backdrop-blur-xs transition-colors hover:bg-[#F3ECE0] hover:text-[#0F0D0C]"
            >
              Explore Experiences
            </Link>
          </div>
        </div>
      </section>

      {/* SECTION 2 — TRAVEL MOTIVATION DISCOVERY & ROAMING COMPASS */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-[0.24em] text-[#B4520B] uppercase">
            Dream &amp; Discover
          </p>
          <h2 className="mt-2 font-editorial text-4xl font-semibold text-[#161412] sm:text-5xl">
            What brings you to Africa?
          </h2>
          <p className="mt-3 text-base text-[#59524C]">
            Choose a travel motivation below or use The Roaming Compass to match
            verified experiences to your pace, party, and budget.
          </p>
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {MOTIVATION_ITEMS.map((item) => (
            <Link
              key={item.key}
              href={item.href}
              className="group border border-[#E5DAC9] bg-[#FAF6EE] p-6 transition-colors hover:border-[#161412]"
            >
              <h3 className="font-editorial text-2xl font-semibold text-[#161412] group-hover:text-[#B4520B]">
                {item.title}
              </h3>
              <p className="mt-2 text-sm text-[#59524C]">{item.description}</p>
              <p className="mt-4 text-xs font-semibold tracking-wider text-[#B4520B] uppercase">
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
      <section className="border-y border-[#E5DAC9] bg-[#FAF6EE] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-[0.24em] text-[#B4520B] uppercase">
                Signature Perspectives
              </p>
              <h2 className="mt-2 font-editorial text-4xl font-semibold text-[#161412] sm:text-5xl">
                Air, Land &amp; Water
              </h2>
              <p className="mt-3 text-base text-[#59524C]">
                Every Roaming Africa Safaris adventure belongs to one of three natural
                elements around Victoria Falls, Zambezi National Park, and Chobe.
              </p>
            </div>
            <Link
              href="/experiences"
              className="border border-[#161412] px-5 py-2.5 text-xs font-semibold tracking-wider text-[#161412] uppercase hover:bg-[#161412] hover:text-[#F3ECE0]"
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
                className="group relative flex min-h-[420px] flex-col justify-end overflow-hidden border border-[#E5DAC9] bg-[#0F0D0C]"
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
                  className="absolute inset-0 bg-gradient-to-t from-[#0F0D0C] via-[#0F0D0C]/45 to-transparent"
                />
                <div className="relative z-10 p-7 text-[#F3ECE0]">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.26em] text-[#EA7D19] uppercase">
                      <pillar.icon className="h-4 w-4" />
                      {pillar.category}
                    </span>
                    <span className="text-xs text-[#F3ECE0]/80">
                      {pillar.count} experiences
                    </span>
                  </div>
                  <h3 className="mt-2 font-editorial text-3xl font-semibold">
                    {pillar.title}
                  </h3>
                  <p className="mt-2 text-sm text-[#F3ECE0]/85">{pillar.copy}</p>
                  <p className="mt-4 text-xs font-semibold tracking-wider text-[#EA7D19] uppercase">
                    Explore {pillar.category} →
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 3B — FEATURED EXPERIENCES */}
      {featuredExperiences.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 pt-20 pb-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-[0.24em] text-[#B4520B] uppercase">
                Verified Adventures
              </p>
              <h2 className="mt-2 font-editorial text-4xl font-semibold text-[#161412] sm:text-5xl">
                Featured Victoria Falls &amp; Safari Experiences
              </h2>
              <p className="mt-3 text-base text-[#59524C]">
                Direct local coordination across flights, game drives, river cruises,
                and Batoka Gorge adventures—all backed by real photography.
              </p>
            </div>
            <Link
              href="/experiences"
              className="text-xs font-semibold tracking-wider text-[#161412] underline decoration-[#D96B16] underline-offset-4 uppercase"
            >
              Browse All {experiences.length} Experiences →
            </Link>
          </div>

          <div className="mt-10 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {featuredExperiences.map((exp) => (
              <ExperienceCard
                key={exp.id}
                slug={exp.slug}
                title={exp.title}
                subtitle={exp.subtitle}
                category={exp.category}
                destinationName={exp.destination.name}
                durationLabel={exp.durationLabel}
                priceCents={exp.priceCents}
                shortDescription={exp.shortDescription}
                featuredImage={exp.featuredImage}
                minAge={exp.minAge}
                bookingMode={exp.bookingMode}
              />
            ))}
          </div>
        </section>
      )}

      {/* SECTION 4 — SIGNATURE SAFARI JOURNEYS */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.24em] text-[#B4520B] uppercase">
              Curated Frameworks
            </p>
            <h2 className="mt-2 font-editorial text-4xl font-semibold text-[#161412] sm:text-5xl">
              Signature Safari Journeys
            </h2>
            <p className="mt-3 text-base text-[#59524C]">
              Thoughtfully paced multi-day itineraries combining our verified Air,
              Land &amp; Water experiences. Every journey is tailored to your dates and
              accommodation preferences.
            </p>
          </div>
          <Link
            href="/safaris"
            className="text-xs font-semibold tracking-wider text-[#161412] underline decoration-[#B4520B] underline-offset-4 uppercase"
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
      <section className="border-t border-[#E5DAC9] bg-[#FAF6EE] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-[0.24em] text-[#B4520B] uppercase">
                Where We Operate
              </p>
              <h2 className="mt-2 font-editorial text-4xl font-semibold text-[#161412] sm:text-5xl">
                Explore Destinations
              </h2>
              <p className="mt-3 text-base text-[#59524C]">
                Grounded local expertise across Victoria Falls, Zambezi National Park,
                and cross-border Chobe National Park in Botswana.
              </p>
            </div>
            <Link
              href="/destinations"
              className="text-xs font-semibold tracking-wider text-[#161412] underline decoration-[#B4520B] underline-offset-4 uppercase"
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

      {/* SECTION 5B — HANDPICKED ACCOMMODATIONS */}
      {featuredAccommodations.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-[0.24em] text-[#B4520B] uppercase">
                Where You&apos;ll Stay
              </p>
              <h2 className="mt-2 font-editorial text-4xl font-semibold text-[#161412] sm:text-5xl">
                Handpicked Victoria Falls Lodges
              </h2>
              <p className="mt-3 text-base text-[#59524C]">
                From Edwardian heritage overlooking the Falls Bridge to tranquil
                Zambezi riverfront suites and family bush lodges.
              </p>
            </div>
            <Link
              href="/accommodations"
              className="text-xs font-semibold tracking-wider text-[#161412] underline decoration-[#D96B16] underline-offset-4 uppercase"
            >
              Browse All {accommodations.length} Properties →
            </Link>
          </div>

          <div className="mt-10 grid gap-8 md:grid-cols-3">
            {featuredAccommodations.map((acc) => (
              <AccommodationCard
                key={acc.id}
                slug={acc.slug}
                name={acc.name}
                style={acc.style}
                tagline={acc.tagline}
                locationLabel={acc.locationLabel}
                starRatingLabel={acc.starRatingLabel}
                description={acc.description}
                featuredImage={acc.featuredImage}
                amenities={acc.amenities}
                destinationName={acc.destination.name}
                roomCount={acc._count.rooms}
              />
            ))}
          </div>
        </section>
      )}

      {/* SECTION 5C — MOMENTS FROM THE WILD GALLERY STRIP */}
      {featuredGallery.length > 0 && (
        <section className="border-t border-[#E5DAC9] bg-[#FAF6EE] py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold tracking-[0.24em] text-[#B4520B] uppercase">
                  Photography Gallery
                </p>
                <h2 className="mt-2 font-editorial text-4xl font-semibold text-[#161412] sm:text-5xl">
                  Moments Along the Zambezi &amp; Chobe
                </h2>
              </div>
              <Link
                href="/gallery"
                className="border border-[#161412] px-5 py-2.5 text-xs font-semibold tracking-wider text-[#161412] uppercase hover:bg-[#161412] hover:text-[#FAF6EE]"
              >
                Open Full Gallery ({galleryAssets.length}) →
              </Link>
            </div>

            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {featuredGallery.map((item) => (
                <Link
                  key={item.id}
                  href="/gallery"
                  className="group relative aspect-[4/3] overflow-hidden border border-[#E5DAC9] bg-[#161412]"
                >
                  <Image
                    src={item.url}
                    alt={item.altText}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#0F0D0C]/85 via-transparent to-transparent"
                  />
                  <div className="absolute inset-x-0 bottom-0 p-4 text-[#FAF6EE]">
                    {item.category && (
                      <p className="text-[10px] font-semibold tracking-[0.2em] text-[#EA7D19] uppercase">
                        {item.category}
                      </p>
                    )}
                    <p className="mt-0.5 font-editorial text-xl font-semibold">
                      {item.title || item.altText}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* SECTION 6 — WHY ROAM WITH US? */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="text-xs font-semibold tracking-[0.24em] text-[#B4520B] uppercase">
              Why Roam With Us
            </p>
            <h2 className="mt-2 font-editorial text-4xl font-semibold text-[#161412]">
              Local presence. Clear arrangements. Human care.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#59524C]">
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
                className="border border-[#E5DAC9] bg-[#FAF6EE] p-6"
              >
                <adv.icon className="h-5 w-5 text-[#B4520B]" />
                <h3 className="mt-3 font-editorial text-2xl font-semibold text-[#161412]">
                  {adv.title}
                </h3>
                <p className="mt-2 text-sm text-[#59524C]">{adv.body}</p>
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
            <p className="text-xs font-semibold tracking-[0.24em] text-[#B4520B] uppercase">
              Human Expertise
            </p>
            <h2 className="mt-2 font-editorial text-4xl font-semibold text-[#161412] sm:text-5xl">
              Meet Your Safari Specialists
            </h2>
            <p className="mt-3 text-base text-[#59524C]">
              Every journey is reviewed by our Victoria Falls operations desk so pickup
              windows, border timings, and activity pacing work smoothly together.
            </p>
          </div>
          <Link
            href="/our-guides"
            className="text-xs font-semibold tracking-wider text-[#161412] underline decoration-[#B4520B] underline-offset-4 uppercase"
          >
            Our Guides &amp; Team →
          </Link>
        </div>

        {guides.length > 0 ? (
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {guides.map((guide) => (
              <div
                key={guide.id}
                className="border border-[#E5DAC9] bg-[#FAF6EE] p-6"
              >
                <h3 className="font-editorial text-2xl font-semibold text-[#161412]">
                  {guide.name}
                </h3>
                {guide.title && (
                  <p className="text-xs font-semibold tracking-wider text-[#B4520B] uppercase">
                    {guide.title}
                  </p>
                )}
                {guide.bio && <p className="mt-3 text-sm text-[#59524C]">{guide.bio}</p>}
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-10 grid gap-6 border border-[#E5DAC9] bg-[#FAF6EE] p-8 md:grid-cols-3">
            <div>
              <p className="text-xs font-semibold tracking-[0.2em] text-[#B4520B] uppercase">
                Victoria Falls Desk
              </p>
              <h3 className="mt-2 font-editorial text-2xl font-semibold text-[#161412]">
                Bookings &amp; Itinerary Coordination
              </h3>
              <p className="mt-2 text-sm text-[#59524C]">
                Direct email ({BRAND.email}) and WhatsApp ({BRAND.phones[0]}) support for
                tailoring Air, Land &amp; Water combinations.
              </p>
            </div>
            <div>
              <p className="text-xs font-semibold tracking-[0.2em] text-[#B4520B] uppercase">
                Local Logistics
              </p>
              <h3 className="mt-2 font-editorial text-2xl font-semibold text-[#161412]">
                Cross-Border &amp; Transfer Precision
              </h3>
              <p className="mt-2 text-sm text-[#59524C]">
                Coordinated hotel pickups, Kazungula border guidance for Chobe, and
                real-time seasonal water-level advice.
              </p>
            </div>
            <div className="flex flex-col justify-between border-t border-[#E5DAC9] pt-4 md:border-l md:border-t-0 md:pl-6 md:pt-0">
              <p className="text-xs text-[#59524C]">
                Named guide portraits and personal biographies are managed in the CMS
                and published once staff approvals are completed.
              </p>
              <Link
                href="/contact"
                className="mt-4 inline-block text-xs font-semibold tracking-wider text-[#161412] uppercase underline underline-offset-4"
              >
                Speak to the Victoria Falls Desk →
              </Link>
            </div>
          </div>
        )}
      </section>

      {/* SECTION 9 — VERIFIED GUEST STORIES */}
      <section className="border-y border-[#E5DAC9] bg-[#FAF6EE] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.24em] text-[#B4520B] uppercase">
              Verified Feedback
            </p>
            <h2 className="mt-2 font-editorial text-4xl font-semibold text-[#161412] sm:text-5xl">
              Guest Stories
            </h2>
          </div>

          {reviews.length > 0 ? (
            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {reviews.map((rev) => (
                <blockquote
                  key={rev.id}
                  className="flex flex-col justify-between border border-[#E5DAC9] bg-white p-6"
                >
                  <p className="text-sm leading-relaxed text-[#231F1C]">
                    &ldquo;{rev.quote}&rdquo;
                  </p>
                  <footer className="mt-5 border-t border-[#E5DAC9] pt-4 text-xs text-[#59524C]">
                    <p className="font-semibold text-[#161412]">{rev.guestName}</p>
                    <p>
                      {rev.guestOrigin ? `${rev.guestOrigin} · ` : ""}
                      Verified via {rev.platformName}
                    </p>
                  </footer>
                </blockquote>
              ))}
            </div>
          ) : (
            <div className="mt-8 flex flex-col items-start justify-between gap-6 border border-[#E5DAC9] bg-white p-8 md:flex-row md:items-center">
              <div className="max-w-2xl">
                <h3 className="font-editorial text-2xl font-semibold text-[#161412]">
                  Verified guest stories are curated through our post-safari review workflow
                </h3>
                <p className="mt-2 text-sm text-[#59524C]">
                  We publish only verified customer feedback with source attribution—never
                  fabricated ratings or placeholder testimonials. Travelled with us recently?
                  Share your experience directly with our Victoria Falls team.
                </p>
              </div>
              <Link
                href="/contact"
                className="shrink-0 border border-[#161412] px-5 py-2.5 text-xs font-semibold tracking-wider text-[#161412] uppercase hover:bg-[#161412] hover:text-[#F3ECE0]"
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
          <p className="text-xs font-semibold tracking-[0.24em] text-[#B4520B] uppercase">
            Clarity Before Commitment
          </p>
          <h2 className="mt-2 font-editorial text-4xl font-semibold text-[#161412] sm:text-5xl">
            Planning Reassurance
          </h2>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {REASSURANCE_ITEMS.map((item) => (
            <div key={item.title} className="border border-[#E5DAC9] bg-[#FAF6EE] p-6">
              <h3 className="font-editorial text-2xl font-semibold text-[#161412]">
                {item.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#59524C]">{item.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 11 — FINAL CONVERSION INVITATION */}
      <section className="border-t border-[#E5DAC9] bg-[#161412] py-20 text-[#F3ECE0]">
        <div className="mx-auto flex max-w-4xl flex-col items-center px-4 text-center sm:px-6 lg:px-8">
          <Globe className="h-7 w-7 text-[#EA7D19]" />
          <h2 className="mt-4 font-editorial text-4xl font-semibold sm:text-6xl">
            Your story starts here.
          </h2>
          <p className="mt-4 max-w-xl text-base text-[#F3ECE0]/85">
            Share your dates, travel style, and interests to receive a personalised
            Safari Storybook proposal—or message our Victoria Falls desk directly.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link
              href="/plan-my-safari"
              className="bg-[#EA7D19] px-7 py-3.5 text-xs font-semibold tracking-[0.18em] text-[#0F0D0C] uppercase transition-colors hover:bg-[#F3ECE0]"
            >
              Plan My Safari
            </Link>
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="border border-[#EA7D19] px-7 py-3.5 text-xs font-semibold tracking-[0.18em] text-[#F3ECE0] uppercase transition-colors hover:bg-[#EA7D19] hover:text-[#0F0D0C]"
            >
              Chat on WhatsApp
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
