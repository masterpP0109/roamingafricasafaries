import Image from "@/components/ui/CmsImage";
import Link from "next/link";
import {
  Compass,
  Feather,
  Film,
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
import { buildWhatsAppUrlWithNumber } from "@/lib/brand";
import { getSiteCmsConfig } from "@/lib/site-cms";
import { AccommodationCard } from "@/components/cards/AccommodationCard";
import { DestinationCard } from "@/components/cards/DestinationCard";
import { ExperienceCard } from "@/components/cards/ExperienceCard";
import { JourneyCard } from "@/components/cards/JourneyCard";
import { RoamingCompass } from "@/components/compass/RoamingCompass";
import { DayInTheWild } from "@/components/home/DayInTheWild";

const PILLAR_ICONS = {
  AIR: Feather,
  LAND: Compass,
  WATER: Waves,
} as const;

const WHY_US_ICONS = [MapPin, Compass, ShieldCheck, HeartHandshake] as const;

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
    siteCms,
  ] = await Promise.all([
    getPublishedDestinations(),
    getPublishedExperiences(),
    getPublishedJourneys(),
    getPublishedAccommodations(),
    getPublishedGalleryAssets(),
    getPublishedVerifiedReviews(),
    getPublicGuides(),
    getCachedPricingReferenceIso(),
    getSiteCmsConfig(),
  ]);

  const cms = siteCms.content;
  const { home, brand, homeVisibility } = cms;

  const featuredExperiences =
    experiences.filter((e) => e.isFeatured).slice(0, 6).length > 0
      ? experiences.filter((e) => e.isFeatured).slice(0, 6)
      : experiences.slice(0, 6);
  const featuredAccommodations =
    accommodations.filter((a) => a.isFeatured).slice(0, 3).length > 0
      ? accommodations.filter((a) => a.isFeatured).slice(0, 3)
      : accommodations.slice(0, 3);
  const galleryImages = galleryAssets.filter(
    (item) => item.mediaType.toUpperCase() !== "VIDEO"
  );
  const galleryVideos = galleryAssets.filter(
    (item) => item.mediaType.toUpperCase() === "VIDEO"
  );
  const featuredGallery =
    galleryImages.filter((g) => g.isFeatured).slice(0, 6).length > 0
      ? galleryImages.filter((g) => g.isFeatured).slice(0, 6)
      : galleryImages.slice(0, 6);

  const categoryCounts = {
    AIR: experiences.filter((e) => e.category === "AIR").length,
    LAND: experiences.filter((e) => e.category === "LAND").length,
    WATER: experiences.filter((e) => e.category === "WATER").length,
  };

  const waUrl = buildWhatsAppUrlWithNumber(
    `Hello ${brand.displayName}, I would like to start planning my Victoria Falls safari.`,
    brand.whatsappNumberE164
  );

  return (
    <div className="bg-[#F3ECE0] text-[#231F1C]">
      {/* SECTION 1 — IMMERSIVE HERO */}
      {homeVisibility.hero && (
      <section className="relative flex min-h-[84vh] items-end overflow-hidden bg-[#0F0D0C]">
        <Image
          src={home.hero.image}
          alt={home.hero.imageAlt}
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
            {home.hero.eyebrow}
          </p>
          <h1 className="mt-3 max-w-3xl font-editorial text-5xl leading-[1.05] font-semibold text-[#F3ECE0] sm:text-6xl lg:text-7xl">
            {home.hero.title}
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-[#F3ECE0]/90 sm:text-lg">
            {home.hero.description}
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <Link
              href="/plan-my-safari"
              className="bg-[#EA7D19] px-7 py-3.5 text-xs font-semibold tracking-[0.18em] text-[#0F0D0C] uppercase transition-colors hover:bg-[#F3ECE0]"
            >
              {home.hero.primaryCtaLabel}
            </Link>
            <Link
              href="/experiences"
              className="border border-[#F3ECE0]/70 bg-[#0F0D0C]/40 px-7 py-3.5 text-xs font-semibold tracking-[0.18em] text-[#F3ECE0] uppercase backdrop-blur-xs transition-colors hover:bg-[#F3ECE0] hover:text-[#0F0D0C]"
            >
              {home.hero.secondaryCtaLabel}
            </Link>
          </div>
        </div>
      </section>
      )}

      {/* SECTION 2 — TRAVEL MOTIVATIONS & ROAMING COMPASS */}
      {homeVisibility.motivations && (
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-[0.24em] text-[#B4520B] uppercase">
            {home.motivations.eyebrow}
          </p>
          <h2 className="mt-2 font-editorial text-4xl font-semibold text-[#161412] sm:text-5xl">
            {home.motivations.title}
          </h2>
          <p className="mt-3 text-base text-[#59524C]">
            {home.motivations.description}
          </p>
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {home.motivations.items.map((item) => (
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
      )}

      {/* SECTION 4 — AIR, LAND AND WATER */}
      {homeVisibility.pillars && (
      <section className="border-y border-[#E5DAC9] bg-[#FAF6EE] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-[0.24em] text-[#B4520B] uppercase">
                {home.pillars.eyebrow}
              </p>
              <h2 className="mt-2 font-editorial text-4xl font-semibold text-[#161412] sm:text-5xl">
                {home.pillars.title}
              </h2>
              <p className="mt-3 text-base text-[#59524C]">
                {home.pillars.description}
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
            {home.pillars.items.map((pillar) => {
              const Icon = PILLAR_ICONS[pillar.category];
              return (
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
                        <Icon className="h-4 w-4" />
                        {pillar.category}
                      </span>
                      <span className="text-xs text-[#F3ECE0]/80">
                        {categoryCounts[pillar.category]} experiences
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
              );
            })}
          </div>
        </div>
      </section>
      )}

      {/* SECTION 5 — FEATURED EXPERIENCES */}
      {homeVisibility.featuredExperiences && featuredExperiences.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 pt-16 pb-4 sm:px-6 sm:pt-20 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-[0.24em] text-[#B4520B] uppercase">
                {home.featuredExperiences.eyebrow}
              </p>
              <h2 className="mt-2 font-editorial text-4xl font-semibold text-[#161412] sm:text-5xl">
                {home.featuredExperiences.title}
              </h2>
              <p className="mt-3 text-base text-[#59524C]">
                {home.featuredExperiences.description}
              </p>
            </div>
            <Link
              href="/experiences"
              className="text-xs font-semibold tracking-wider text-[#161412] underline decoration-[#D96B16] underline-offset-4 uppercase"
            >
              {home.featuredExperiences.ctaLabel} →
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
      {homeVisibility.journeys && (
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.24em] text-[#B4520B] uppercase">
              {home.journeys.eyebrow}
            </p>
            <h2 className="mt-2 font-editorial text-4xl font-semibold text-[#161412] sm:text-5xl">
              {home.journeys.title}
            </h2>
            <p className="mt-3 text-base text-[#59524C]">
              {home.journeys.description}
            </p>
          </div>
          <Link
            href="/safaris"
            className="text-xs font-semibold tracking-wider text-[#161412] underline decoration-[#B4520B] underline-offset-4 uppercase"
          >
            {home.journeys.ctaLabel} →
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
      )}

      {/* SECTION 7 — EXPLORE DESTINATIONS */}
      {homeVisibility.destinations && (
      <section className="border-t border-[#E5DAC9] bg-[#FAF6EE] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-[0.24em] text-[#B4520B] uppercase">
                {home.destinations.eyebrow}
              </p>
              <h2 className="mt-2 font-editorial text-4xl font-semibold text-[#161412] sm:text-5xl">
                {home.destinations.title}
              </h2>
              <p className="mt-3 text-base text-[#59524C]">
                {home.destinations.description}
              </p>
            </div>
            <Link
              href="/destinations"
              className="text-xs font-semibold tracking-wider text-[#161412] underline decoration-[#B4520B] underline-offset-4 uppercase"
            >
              {home.destinations.ctaLabel} →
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
      )}

      {/* SECTION 8 — HANDPICKED ACCOMMODATIONS */}
      {homeVisibility.accommodations && featuredAccommodations.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-[0.24em] text-[#B4520B] uppercase">
                {home.accommodations.eyebrow}
              </p>
              <h2 className="mt-2 font-editorial text-4xl font-semibold text-[#161412] sm:text-5xl">
                {home.accommodations.title}
              </h2>
              <p className="mt-3 text-base text-[#59524C]">
                {home.accommodations.description}
              </p>
            </div>
            <Link
              href="/accommodations"
              className="text-xs font-semibold tracking-wider text-[#161412] underline decoration-[#D96B16] underline-offset-4 uppercase"
            >
              {home.accommodations.ctaLabel} →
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
                startingPriceCents={acc.startingPriceCents}
                priceUnitLabel={acc.priceUnitLabel}
                priceGuideNote={acc.priceGuideNote}
                featuredImage={acc.featuredImage}
                amenities={acc.amenities}
                destinationName={acc.destination.name}
                roomCount={acc._count.rooms}
              />
            ))}
          </div>
        </section>
      )}

      {/* SECTION 9 — PHOTOGRAPHY & VIDEO GALLERY */}
      {homeVisibility.gallery && featuredGallery.length > 0 && (
        <section className="border-t border-[#E5DAC9] bg-[#FAF6EE] py-16 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold tracking-[0.24em] text-[#B4520B] uppercase">
                  {home.gallery.eyebrow}
                </p>
                <h2 className="mt-2 font-editorial text-4xl font-semibold text-[#161412] sm:text-5xl">
                  {home.gallery.title}
                </h2>
                <p className="mt-3 text-base text-[#59524C]">
                  {home.gallery.description}
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                {galleryVideos.length > 0 && (
                  <Link
                    href="/gallery?type=video"
                    className="inline-flex items-center gap-2 border border-[#D96B16] bg-[#D96B16] px-5 py-2.5 text-xs font-semibold tracking-wider text-white uppercase hover:bg-[#B4520B]"
                  >
                    <Film className="h-3.5 w-3.5" />
                    <span>Watch Safari Videos ({galleryVideos.length}) →</span>
                  </Link>
                )}
                <Link
                  href="/gallery"
                  className="border border-[#161412] px-5 py-2.5 text-xs font-semibold tracking-wider text-[#161412] uppercase hover:bg-[#161412] hover:text-[#FAF6EE]"
                >
                  {home.gallery.ctaLabel} →
                </Link>
              </div>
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
      {homeVisibility.whyUs && (
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="text-xs font-semibold tracking-[0.24em] text-[#B4520B] uppercase">
              {home.whyUs.eyebrow}
            </p>
            <h2 className="mt-2 font-editorial text-4xl font-semibold text-[#161412]">
              {home.whyUs.title}
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#59524C]">
              {home.whyUs.description}
            </p>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:col-span-8">
            {home.whyUs.items.map((adv, idx) => {
              const Icon = WHY_US_ICONS[idx % WHY_US_ICONS.length];
              return (
                <div
                  key={adv.title}
                  className="border border-[#E5DAC9] bg-[#FAF6EE] p-6"
                >
                  <Icon className="h-5 w-5 text-[#B4520B]" />
                  <h3 className="mt-3 font-editorial text-2xl font-semibold text-[#161412]">
                    {adv.title}
                  </h3>
                  <p className="mt-2 text-sm text-[#59524C]">{adv.body}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>
      )}

      {/* SECTION 11 — A DAY IN THE WILD */}
      {homeVisibility.dayInTheWild && <DayInTheWild content={home.dayInTheWild} />}

      {/* SECTION 12 — MEET YOUR LOCAL TRAVEL SPECIALISTS */}
      {homeVisibility.specialists && (
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.24em] text-[#B4520B] uppercase">
              {home.specialists.eyebrow}
            </p>
            <h2 className="mt-2 font-editorial text-4xl font-semibold text-[#161412] sm:text-5xl">
              {home.specialists.title}
            </h2>
            <p className="mt-3 text-base text-[#59524C]">
              {home.specialists.description}
            </p>
          </div>
          <Link
            href="/our-guides"
            className="text-xs font-semibold tracking-wider text-[#161412] underline decoration-[#B4520B] underline-offset-4 uppercase"
          >
            {home.specialists.ctaLabel} →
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
                Based in {brand.location}
              </p>
              <h3 className="mt-2 font-editorial text-2xl font-semibold text-[#161412]">
                {brand.headerSpecialistLabel}
              </h3>
              <p className="mt-2 text-sm text-[#59524C]">
                Direct assistance by email ({brand.email}) and WhatsApp (
                {brand.phones[0]}) to match experiences, hotels and transfers smoothly.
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
      )}

      {/* SECTION 13 — TESTIMONIALS */}
      {homeVisibility.reviews && reviews.length > 0 && (
        <section className="border-y border-[#E5DAC9] bg-[#FAF6EE] py-16 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-[0.24em] text-[#B4520B] uppercase">
                {home.reviews.eyebrow}
              </p>
              <h2 className="mt-2 font-editorial text-4xl font-semibold text-[#161412] sm:text-5xl">
                {home.reviews.title}
              </h2>
              <p className="mt-3 text-base text-[#59524C]">
                {home.reviews.description}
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
      {homeVisibility.faqs && (
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-[0.24em] text-[#B4520B] uppercase">
            {home.faqs.eyebrow}
          </p>
          <h2 className="mt-2 font-editorial text-4xl font-semibold text-[#161412] sm:text-5xl">
            {home.faqs.title}
          </h2>
          <p className="mt-3 text-base text-[#59524C]">
            {home.faqs.description}
          </p>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {home.faqs.items.map((item) => (
            <div key={item.title} className="border border-[#E5DAC9] bg-[#FAF6EE] p-6">
              <h3 className="font-editorial text-2xl font-semibold text-[#161412]">
                {item.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#59524C]">{item.body}</p>
            </div>
          ))}
        </div>
      </section>
      )}

      {/* SECTION 15 — FINAL CALL TO ACTION */}
      {homeVisibility.finalCta && (
      <section className="border-t border-[#E5DAC9] bg-[#161412] py-16 text-[#F3ECE0] sm:py-20">
        <div className="mx-auto flex max-w-4xl flex-col items-center px-4 text-center sm:px-6 lg:px-8">
          <Globe className="h-7 w-7 text-[#EA7D19]" />
          <p className="mt-4 text-xs font-semibold tracking-[0.26em] text-[#EA7D19] uppercase">
            {home.finalCta.eyebrow}
          </p>
          <h2 className="mt-3 font-editorial text-4xl font-semibold sm:text-6xl">
            {home.finalCta.title}
          </h2>
          <p className="mt-4 max-w-xl text-base text-[#F3ECE0]/85">
            {home.finalCta.description}
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link
              href="/plan-my-safari"
              className="bg-[#EA7D19] px-7 py-3.5 text-xs font-semibold tracking-[0.18em] text-[#0F0D0C] uppercase transition-colors hover:bg-[#F3ECE0]"
            >
              {home.finalCta.primaryCtaLabel}
            </Link>
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="border border-[#EA7D19] px-7 py-3.5 text-xs font-semibold tracking-[0.18em] text-[#F3ECE0] uppercase transition-colors hover:bg-[#EA7D19] hover:text-[#0F0D0C]"
            >
              {home.finalCta.secondaryCtaLabel}
            </a>
          </div>
        </div>
      </section>
      )}
    </div>
  );
}
