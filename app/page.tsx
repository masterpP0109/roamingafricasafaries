import Image from "next/image";
import Link from "next/link";
import {
  Compass,
  Feather,
  Globe,
  HeartHandshake,
  MapPin,
  ShieldCheck,
  Waves,
} from "lucide-react";
import {
  getCachedPricingReferenceIso,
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
    description:
      "Discover Africa's remarkable wildlife, from elephants along the Zambezi to unforgettable encounters in Chobe National Park.",
    href: "/experiences?motivation=wildlife",
  },
  {
    key: "adventure",
    title: "Adventure & Adrenaline",
    description:
      "Push your limits with thrilling adventures, from white-water rafting to soaring above the Batoka Gorge.",
    href: "/experiences?motivation=adventure",
  },
  {
    key: "romance",
    title: "Romance & Escape",
    description:
      "Reconnect with someone special through beautiful sunsets, intimate river cruises and unforgettable moments together.",
    href: "/experiences?motivation=romance",
  },
  {
    key: "family",
    title: "Family Memories",
    description:
      "Share the wonder of Africa with your loved ones through exciting adventures and experiences for different ages.",
    href: "/experiences?motivation=family",
  },
  {
    key: "culture",
    title: "Culture & Discovery",
    description:
      "Discover Zimbabwe's rich heritage, traditions, stories and warm hospitality.",
    href: "/experiences?motivation=culture",
  },
  {
    key: "luxury",
    title: "Luxury & Relaxation",
    description:
      "Slow down and indulge in exceptional experiences, beautiful surroundings and moments of tranquillity.",
    href: "/experiences?motivation=luxury",
  },
];

const FAQ_ITEMS = [
  {
    title: "How do I plan my holiday?",
    body: "Explore our destinations, accommodation and experiences, or contact our team directly. We'll help you create a personalised itinerary based on your travel preferences.",
  },
  {
    title: "Can you arrange my accommodation?",
    body: "Yes. We can help you find suitable hotels, lodges and other accommodation based on your budget, travel dates and preferences.",
  },
  {
    title: "Can I customise my safari package?",
    body: "Absolutely. Our journeys can be tailored to your interests, travel dates and preferred experiences.",
  },
  {
    title: "How do I confirm my booking?",
    body: "Our team will check availability and provide a detailed quotation together with the applicable booking and payment instructions.",
  },
  {
    title: "Can you assist with cross-border trips?",
    body: "Yes. We can assist with arrangements for trips to Chobe National Park in Botswana and provide relevant travel guidance.",
  },
  {
    title: "Can I speak directly to a travel specialist?",
    body: "Of course. Contact our Victoria Falls team by WhatsApp, telephone or email for personalised assistance.",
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
    pricingReferenceIso,
  ] = await Promise.all([
    getPublishedDestinations(),
    getPublishedExperiences(),
    getPublishedJourneys(),
    getPublishedAccommodations(),
    getPublishedGalleryAssets(),
    getPublishedVerifiedReviews(),
    getPublicGuides(),
    getCachedPricingReferenceIso(),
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
            Discover Africa your way. From breathtaking wildlife encounters and
            thrilling adventures to handpicked accommodation and tailor-made
            holidays, we bring your African journey to life.
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <Link
              href="/plan-my-safari"
              className="bg-[#EA7D19] px-7 py-3.5 text-xs font-semibold tracking-[0.18em] text-[#0F0D0C] uppercase transition-colors hover:bg-[#F3ECE0]"
            >
              Plan Your African Journey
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

      {/* SECTION 2 — TRAVEL MOTIVATIONS & ROAMING COMPASS */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-[0.24em] text-[#B4520B] uppercase">
            Travel Your Way
          </p>
          <h2 className="mt-2 font-editorial text-4xl font-semibold text-[#161412] sm:text-5xl">
            What Does Your African Adventure Look Like?
          </h2>
          <p className="mt-3 text-base text-[#59524C]">
            Every traveller has a different story. Whether you seek adventure,
            wildlife, romance or meaningful moments with loved ones, discover
            experiences that speak to you.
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

      {/* SECTION 4 — AIR, LAND AND WATER */}
      <section className="border-y border-[#E5DAC9] bg-[#FAF6EE] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-[0.24em] text-[#B4520B] uppercase">
                Three Ways to Discover Africa
              </p>
              <h2 className="mt-2 font-editorial text-4xl font-semibold text-[#161412] sm:text-5xl">
                Air, Land &amp; Water
              </h2>
              <p className="mt-3 text-base text-[#59524C]">
                Experience Africa from extraordinary perspectives. Take to the skies,
                venture into the wilderness or discover the beauty of the Zambezi River.
              </p>
            </div>
            <Link
              href="/experiences"
              className="border border-[#161412] px-5 py-2.5 text-xs font-semibold tracking-wider text-[#161412] uppercase hover:bg-[#161412] hover:text-[#F3ECE0]"
            >
              Explore All {experiences.length} Experiences
            </Link>
          </div>

          <div className="mt-10 grid gap-6 lg:grid-cols-3">
            {[
              {
                category: "AIR",
                title: "Africa from Above",
                copy: "Discover breathtaking aerial views of Victoria Falls, the winding Zambezi and the dramatic Batoka Gorge.",
                cta: "Explore Air Experiences",
                count: airCount,
                image: "/images/air-helicopter-falls.jpg",
                href: "/experiences?category=AIR",
                icon: Feather,
              },
              {
                category: "LAND",
                title: "Into the Wild",
                copy: "Venture into Africa's wilderness through wildlife safaris, guided tours, cultural encounters and thrilling adventures.",
                cta: "Explore Land Experiences",
                count: landCount,
                image: "/images/land-zambezi-wildlife.jpg",
                href: "/experiences?category=LAND",
                icon: Compass,
              },
              {
                category: "WATER",
                title: "Follow the River",
                copy: "From peaceful sunset cruises to exhilarating rapids, discover the many wonders of the mighty Zambezi.",
                cta: "Explore Water Experiences",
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
                    {pillar.cta} →
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 5 — FEATURED EXPERIENCES */}
      {featuredExperiences.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 pt-16 pb-4 sm:px-6 sm:pt-20 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-[0.24em] text-[#B4520B] uppercase">
                Extraordinary Experiences
              </p>
              <h2 className="mt-2 font-editorial text-4xl font-semibold text-[#161412] sm:text-5xl">
                Unforgettable Moments Await
              </h2>
              <p className="mt-3 text-base text-[#59524C]">
                From flying above one of the world&apos;s greatest natural wonders to
                exploring Africa&apos;s remarkable wildlife, discover some of our favourite
                experiences in Victoria Falls and beyond.
              </p>
            </div>
            <Link
              href="/experiences"
              className="text-xs font-semibold tracking-wider text-[#161412] underline decoration-[#D96B16] underline-offset-4 uppercase"
            >
              Explore All Experiences →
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
                approvedSellingPriceCents={exp.approvedSellingPriceCents}
                priceDisplayMode={exp.priceDisplayMode}
                priceRangeMaxCents={exp.priceRangeMaxCents}
                pricingModel={exp.pricingModel}
                statutoryFeeCents={exp.statutoryFeeCents}
                compulsoryFeesConfirmed={exp.compulsoryFeesConfirmed}
                promoPriceCents={exp.promoPriceCents}
                promoValidFrom={exp.promoValidFrom}
                promoValidTo={exp.promoValidTo}
                referenceIso={pricingReferenceIso}
                shortDescription={exp.shortDescription}
                featuredImage={exp.featuredImage}
                minAge={exp.minAge}
                bookingMode={exp.bookingMode}
              />
            ))}
          </div>
        </section>
      )}

      {/* SECTION 6 — SIGNATURE SAFARI JOURNEYS */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.24em] text-[#B4520B] uppercase">
              Journeys Designed Around You
            </p>
            <h2 className="mt-2 font-editorial text-4xl font-semibold text-[#161412] sm:text-5xl">
              Signature Safari Journeys
            </h2>
            <p className="mt-3 text-base text-[#59524C]">
              Discover thoughtfully planned African journeys that bring together
              remarkable destinations, memorable experiences and your preferred
              accommodation. Every itinerary can be personalised to suit your
              interests, travel dates and budget.
            </p>
          </div>
          <Link
            href="/safaris"
            className="text-xs font-semibold tracking-wider text-[#161412] underline decoration-[#B4520B] underline-offset-4 uppercase"
          >
            Explore Safari Journeys →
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

      {/* SECTION 7 — EXPLORE DESTINATIONS */}
      <section className="border-t border-[#E5DAC9] bg-[#FAF6EE] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-[0.24em] text-[#B4520B] uppercase">
                Discover Somewhere Extraordinary
              </p>
              <h2 className="mt-2 font-editorial text-4xl font-semibold text-[#161412] sm:text-5xl">
                Explore Our Destinations
              </h2>
              <p className="mt-3 text-base text-[#59524C]">
                From the thundering waters of Victoria Falls to the wildlife-rich
                landscapes of Chobe, discover extraordinary destinations filled with
                adventure, natural beauty and unforgettable encounters.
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

      {/* SECTION 8 — HANDPICKED ACCOMMODATIONS */}
      {featuredAccommodations.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-[0.24em] text-[#B4520B] uppercase">
                Stay Somewhere Special
              </p>
              <h2 className="mt-2 font-editorial text-4xl font-semibold text-[#161412] sm:text-5xl">
                Handpicked Hotels &amp; Safari Lodges
              </h2>
              <p className="mt-3 text-base text-[#59524C]">
                Find the perfect place to unwind after a day of discovery. From iconic
                luxury hotels and peaceful riverside retreats to welcoming guest lodges
                and family-friendly accommodation, we&apos;ll help you find a stay that
                suits your journey.
              </p>
            </div>
            <Link
              href="/accommodations"
              className="text-xs font-semibold tracking-wider text-[#161412] underline decoration-[#D96B16] underline-offset-4 uppercase"
            >
              Explore Accommodation →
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

      {/* SECTION 9 — PHOTOGRAPHY GALLERY */}
      {featuredGallery.length > 0 && (
        <section className="border-t border-[#E5DAC9] bg-[#FAF6EE] py-16 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold tracking-[0.24em] text-[#B4520B] uppercase">
                  Africa Through Our Lens
                </p>
                <h2 className="mt-2 font-editorial text-4xl font-semibold text-[#161412] sm:text-5xl">
                  Moments Worth Remembering
                </h2>
                <p className="mt-3 text-base text-[#59524C]">
                  Take a glimpse into the landscapes, wildlife, adventures and
                  extraordinary moments that make this corner of Africa so special.
                </p>
              </div>
              <Link
                href="/gallery"
                className="border border-[#161412] px-5 py-2.5 text-xs font-semibold tracking-wider text-[#161412] uppercase hover:bg-[#161412] hover:text-[#FAF6EE]"
              >
                Explore Our Gallery →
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

      {/* SECTION 10 — WHY TRAVEL WITH US */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="text-xs font-semibold tracking-[0.24em] text-[#B4520B] uppercase">
              Why Roam With Us
            </p>
            <h2 className="mt-2 font-editorial text-4xl font-semibold text-[#161412]">
              Local Knowledge. Personal Service. Extraordinary Journeys.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#59524C]">
              Based in Victoria Falls, we bring local knowledge and a personal touch to
              every journey. From your first enquiry to your final farewell,
              we&apos;re here to make your African adventure seamless and memorable.
            </p>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:col-span-8">
            {[
              {
                icon: MapPin,
                title: "Local Expertise",
                body: "Discover Africa with people who know it first-hand. Our local knowledge helps you make the most of every moment.",
              },
              {
                icon: Compass,
                title: "Personalised Travel Planning",
                body: "No two travellers are the same. We tailor your journey around your interests, preferences and budget.",
              },
              {
                icon: ShieldCheck,
                title: "Transparent Pricing",
                body: "Enjoy clear quotations and straightforward booking arrangements, with no unexpected surprises.",
              },
              {
                icon: HeartHandshake,
                title: "Dedicated Travel Support",
                body: "From planning your holiday to exploring Africa, our team is here to assist you throughout your journey.",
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

      {/* SECTION 11 — A DAY IN THE WILD */}
      <DayInTheWild />

      {/* SECTION 12 — MEET YOUR LOCAL TRAVEL SPECIALISTS */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.24em] text-[#B4520B] uppercase">
              The People Behind Your Journey
            </p>
            <h2 className="mt-2 font-editorial text-4xl font-semibold text-[#161412] sm:text-5xl">
              Meet Your Local Travel Specialists
            </h2>
            <p className="mt-3 text-base text-[#59524C]">
              Behind every memorable journey is a team that understands the
              destination. Our Victoria Falls-based travel specialists are passionate
              about helping you discover Africa through authentic experiences and
              personalised travel arrangements.
            </p>
          </div>
          <Link
            href="/our-guides"
            className="text-xs font-semibold tracking-wider text-[#161412] underline decoration-[#B4520B] underline-offset-4 uppercase"
          >
            Get to Know Us →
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
                Based in Victoria Falls
              </p>
              <h3 className="mt-2 font-editorial text-2xl font-semibold text-[#161412]">
                Victoria Falls Travel Specialists
              </h3>
              <p className="mt-2 text-sm text-[#59524C]">
                Direct assistance by email ({BRAND.email}) and WhatsApp (
                {BRAND.phones[0]}) to match experiences, hotels and transfers smoothly.
              </p>
            </div>
            <div>
              <p className="text-xs font-semibold tracking-[0.2em] text-[#B4520B] uppercase">
                Local Insight
              </p>
              <h3 className="mt-2 font-editorial text-2xl font-semibold text-[#161412]">
                Victoria Falls, Zambezi &amp; Chobe
              </h3>
              <p className="mt-2 text-sm text-[#59524C]">
                First-hand guidance on seasonal river levels, cross-border trips to
                Botswana and ideal activity pacing for your travel dates.
              </p>
            </div>
            <div className="flex flex-col justify-between border-t border-[#E5DAC9] pt-4 md:border-l md:border-t-0 md:pl-6 md:pt-0">
              <p className="text-sm text-[#59524C]">
                Speak with a specialist who knows the river, lodges and wildlife
                first-hand before you commit.
              </p>
              <Link
                href="/contact"
                className="mt-4 inline-block text-xs font-semibold tracking-wider text-[#161412] uppercase underline decoration-[#B4520B] underline-offset-4"
              >
                Speak With a Travel Specialist →
              </Link>
            </div>
          </div>
        )}
      </section>

      {/* SECTION 13 — TESTIMONIALS (only displayed when genuine testimonials exist) */}
      {reviews.length > 0 && (
        <section className="border-y border-[#E5DAC9] bg-[#FAF6EE] py-16 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-[0.24em] text-[#B4520B] uppercase">
                Traveller Experiences
              </p>
              <h2 className="mt-2 font-editorial text-4xl font-semibold text-[#161412] sm:text-5xl">
                Stories From Those Who Roam
              </h2>
              <p className="mt-3 text-base text-[#59524C]">
                Every journey leaves a story worth sharing. Discover what travellers
                have to say about their African adventures with us.
              </p>
            </div>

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
                      {rev.platformName}
                    </p>
                  </footer>
                </blockquote>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* SECTION 14 — FREQUENTLY ASKED QUESTIONS */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-[0.24em] text-[#B4520B] uppercase">
            Travel With Confidence
          </p>
          <h2 className="mt-2 font-editorial text-4xl font-semibold text-[#161412] sm:text-5xl">
            Good to Know Before You Go
          </h2>
          <p className="mt-3 text-base text-[#59524C]">
            Planning an African adventure should be exciting, not complicated. Here are
            answers to some frequently asked questions about travelling with us.
          </p>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {FAQ_ITEMS.map((item) => (
            <div key={item.title} className="border border-[#E5DAC9] bg-[#FAF6EE] p-6">
              <h3 className="font-editorial text-2xl font-semibold text-[#161412]">
                {item.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#59524C]">{item.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 15 — FINAL CALL TO ACTION */}
      <section className="border-t border-[#E5DAC9] bg-[#161412] py-16 text-[#F3ECE0] sm:py-20">
        <div className="mx-auto flex max-w-4xl flex-col items-center px-4 text-center sm:px-6 lg:px-8">
          <Globe className="h-7 w-7 text-[#EA7D19]" />
          <p className="mt-4 text-xs font-semibold tracking-[0.26em] text-[#EA7D19] uppercase">
            Your Next Adventure Awaits
          </p>
          <h2 className="mt-3 font-editorial text-4xl font-semibold sm:text-6xl">
            Africa Is Calling. Are You Ready?
          </h2>
          <p className="mt-4 max-w-xl text-base text-[#F3ECE0]/85">
            Tell us where you dream of going, what you would love to experience and how
            you like to travel. We&apos;ll take care of the details and help you create
            an unforgettable African journey.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link
              href="/plan-my-safari"
              className="bg-[#EA7D19] px-7 py-3.5 text-xs font-semibold tracking-[0.18em] text-[#0F0D0C] uppercase transition-colors hover:bg-[#F3ECE0]"
            >
              Start Planning Your Trip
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
