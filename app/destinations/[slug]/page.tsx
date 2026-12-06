import { Suspense } from "react";
import type { Metadata } from "next";
import Image from "@/components/ui/CmsImage";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getCachedPricingReferenceIso,
  getDestinationBySlug,
  getPublishedDestinations,
} from "@/lib/data/public";
import { getAppUrl } from "@/lib/brand";
import { buildPageMetadata } from "@/lib/seo";
import { AccommodationCard } from "@/components/cards/AccommodationCard";
import { ExperienceCard } from "@/components/cards/ExperienceCard";
import { JourneyCard } from "@/components/cards/JourneyCard";
import { TrackView } from "@/components/analytics/TrackView";

export async function generateStaticParams() {
  const destinations = await getPublishedDestinations();
  return destinations.map((d) => ({ slug: d.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const dest = await getDestinationBySlug(slug);
  if (!dest) return { title: "Destination Not Found" };
  return buildPageMetadata({
    path: `/destinations/${dest.slug}`,
    seoTitle: dest.seoTitle,
    seoDescription: dest.seoDescription,
    ogTitle: dest.ogTitle,
    ogDescription: dest.ogDescription,
    ogImage: dest.ogImage || dest.featuredImage,
    fallbackTitle: `${dest.name}, ${dest.country}`,
    fallbackDescription: dest.shortDescription,
  });
}

async function DestinationContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [dest, pricingReferenceIso] = await Promise.all([
    getDestinationBySlug(slug),
    getCachedPricingReferenceIso(),
  ]);
  if (!dest) notFound();

  const faqs = Array.isArray(dest.faqs)
    ? (dest.faqs as Array<{ question: string; answer: string }>)
    : [];
  const journeys = dest.journeyLinks
    .map((l) => l.journey)
    .filter((j) => j.status === "PUBLISHED");

  const baseUrl = getAppUrl();
  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: baseUrl },
      {
        "@type": "ListItem",
        position: 2,
        name: "Destinations",
        item: `${baseUrl}/destinations`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: dest.name,
        item: `${baseUrl}/destinations/${dest.slug}`,
      },
    ],
  };

  const destinationJsonLd = {
    "@context": "https://schema.org",
    "@type": "TouristDestination",
    name: `${dest.name}, ${dest.country}`,
    description: dest.shortDescription,
    url: `${baseUrl}/destinations/${dest.slug}`,
    image: dest.featuredImage ? `${baseUrl}${dest.featuredImage}` : undefined,
  };

  return (
    <div className="bg-[#F3ECE0]">
      <TrackView eventName="view_destination" properties={{ slug: dest.slug }} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(destinationJsonLd) }}
      />

      <section className="relative flex min-h-[58vh] sm:min-h-[64vh] items-end bg-[#0F0D0C]">
        <Image
          src={dest.featuredImage}
          alt={`${dest.name}, ${dest.country}`}
          fill
          priority
          sizes="100vw"
          className="object-cover opacity-75"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#0F0D0C] via-[#0F0D0C]/50 to-transparent"
        />
        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 pb-12 pt-24 text-[#F3ECE0] sm:px-6 lg:px-8">
          <nav aria-label="Breadcrumb" className="mb-3 text-xs text-[#EA7D19]">
            <Link href="/" className="hover:underline">
              Home
            </Link>{" "}
            /{" "}
            <Link href="/destinations" className="hover:underline">
              Destinations
            </Link>{" "}
            / <span>{dest.name}</span>
          </nav>
          <p className="text-xs font-semibold tracking-[0.24em] text-[#EA7D19] uppercase">
            {dest.country}
          </p>
          <h1 className="mt-1 font-editorial text-4xl font-semibold sm:text-6xl">
            {dest.name}
          </h1>
          <p className="mt-2 max-w-2xl text-base text-[#F3ECE0]/90">
            {dest.subtitle}
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="space-y-8 lg:col-span-8">
            <div>
              <h2 className="font-editorial text-3xl font-semibold text-[#161412]">
                Overview
              </h2>
              <p className="mt-3 text-base leading-relaxed text-[#231F1C]">
                {dest.editorialOverview}
              </p>
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
              <div className="border border-[#E5DAC9] bg-[#FAF6EE] p-6">
                <h3 className="font-editorial text-2xl font-semibold text-[#161412]">
                  Geography &amp; Location
                </h3>
                <p className="mt-2 text-sm text-[#59524C]">
                  {dest.geographyAndLocation}
                </p>
              </div>
              <div className="border border-[#E5DAC9] bg-[#FAF6EE] p-6">
                <h3 className="font-editorial text-2xl font-semibold text-[#161412]">
                  Best Travel Periods
                </h3>
                <p className="mt-2 text-sm text-[#59524C]">
                  {dest.bestTravelPeriods}
                </p>
              </div>
              <div className="border border-[#E5DAC9] bg-[#FAF6EE] p-6">
                <h3 className="font-editorial text-2xl font-semibold text-[#161412]">
                  Wildlife &amp; Natural Attractions
                </h3>
                <p className="mt-2 text-sm text-[#59524C]">
                  {dest.wildlifeAndAttractions}
                </p>
              </div>
              <div className="border border-[#E5DAC9] bg-[#FAF6EE] p-6">
                <h3 className="font-editorial text-2xl font-semibold text-[#161412]">
                  Transport &amp; Access
                </h3>
                <p className="mt-2 text-sm text-[#59524C]">
                  {dest.transportAndAccess}
                </p>
              </div>
            </div>

            <div className="border border-[#E5DAC9] bg-[#FAF6EE] p-6">
              <h3 className="font-editorial text-2xl font-semibold text-[#161412]">
                Seasonal Considerations &amp; Practical Guidance
              </h3>
              <p className="mt-2 text-sm text-[#231F1C]">
                {dest.seasonalConsiderations}
              </p>
              <p className="mt-3 text-sm text-[#59524C]">{dest.practicalGuidance}</p>
              <p className="mt-3 border-t border-[#E5DAC9] pt-3 text-xs text-[#7A542E]">
                Visa, border, and health entry requirements depend on your passport
                nationality and are subject to official Zimbabwe / Botswana
                immigration updates. Always verify current entry requirements before
                departure.
              </p>
            </div>

            {faqs.length > 0 && (
              <div>
                <h2 className="font-editorial text-3xl font-semibold text-[#161412]">
                  Frequently Asked Questions
                </h2>
                <div className="mt-4 space-y-3">
                  {faqs.map((faq) => (
                    <details
                      key={faq.question}
                      className="border border-[#E5DAC9] bg-[#FAF6EE] p-4"
                    >
                      <summary className="cursor-pointer font-semibold text-[#161412]">
                        {faq.question}
                      </summary>
                      <p className="mt-2 text-sm text-[#59524C]">{faq.answer}</p>
                    </details>
                  ))}
                </div>
              </div>
            )}
          </div>

          <aside className="space-y-6 lg:col-span-4">
            <div className="border border-[#EA7D19] bg-[#FAF6EE] p-6">
              <p className="text-xs font-semibold tracking-[0.2em] text-[#B4520B] uppercase">
                Reasons to Visit
              </p>
              <ul className="mt-4 space-y-2.5 text-sm text-[#231F1C]">
                {dest.reasonsToVisit.map((r) => (
                  <li key={r} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 bg-[#B4520B]" />
                    <span>{r}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-6 border-t border-[#E5DAC9] pt-5">
                <Link
                  href={`/plan-my-safari?destination=${dest.slug}`}
                  className="block w-full bg-[#161412] px-5 py-3 text-center text-xs font-semibold tracking-wider text-[#F3ECE0] uppercase hover:bg-[#0F0D0C]"
                >
                  Plan a Trip to {dest.name}
                </Link>
              </div>
            </div>
          </aside>
        </div>

        {dest.experiences.length > 0 && (
          <div className="mt-16 border-t border-[#E5DAC9] pt-14">
            <h2 className="font-editorial text-3xl font-semibold text-[#161412] sm:text-4xl">
              Experiences in {dest.name}
            </h2>
            <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {dest.experiences.map((exp) => (
                <ExperienceCard
                  key={exp.id}
                  slug={exp.slug}
                  title={exp.title}
                  subtitle={exp.subtitle}
                  category={exp.category}
                  destinationName={dest.name}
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
          </div>
        )}

        {dest.accommodations.length > 0 && (
          <div className="mt-16 border-t border-[#E5DAC9] pt-14">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2 className="font-editorial text-3xl font-semibold text-[#161412] sm:text-4xl">
                Where to Stay in {dest.name}
              </h2>
              <Link
                href="/accommodations"
                className="text-xs font-semibold tracking-wider text-[#B4520B] uppercase underline underline-offset-4"
              >
                Compare All Stays →
              </Link>
            </div>
            <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {dest.accommodations.slice(0, 6).map((acc) => (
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
                  destinationName={dest.name}
                  roomCount={acc._count.rooms}
                />
              ))}
            </div>
          </div>
        )}

        {journeys.length > 0 && (
          <div className="mt-16 border-t border-[#E5DAC9] pt-14">
            <h2 className="font-editorial text-3xl font-semibold text-[#161412] sm:text-4xl">
              Journeys Featuring {dest.name}
            </h2>
            <div className="mt-8 grid gap-8 lg:grid-cols-2">
              {journeys.map((j) => (
                <JourneyCard
                  key={j.id}
                  slug={j.slug}
                  title={j.title}
                  subtitle={j.subtitle}
                  durationDays={j.durationDays}
                  durationNights={j.durationNights}
                  travelStyle={j.travelStyle}
                  destinations={[dest.name]}
                  highlights={j.highlights}
                  indicativePriceCents={j.indicativePriceCents}
                  featuredImage={j.featuredImage}
                  isIndicativeOnly={j.isIndicativeOnly}
                />
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

export default function DestinationDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<div className="p-16 text-center text-sm">Loading destination...</div>}>
      <DestinationContent params={params} />
    </Suspense>
  );
}
