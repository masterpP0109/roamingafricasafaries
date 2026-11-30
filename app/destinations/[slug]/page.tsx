import { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getDestinationBySlug,
  getPublishedDestinations,
} from "@/lib/data/public";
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
  return {
    title: dest.seoTitle || `${dest.name}, ${dest.country}`,
    description: dest.seoDescription || dest.shortDescription,
    alternates: { canonical: `/destinations/${dest.slug}` },
  };
}

async function DestinationContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const dest = await getDestinationBySlug(slug);
  if (!dest) notFound();

  const faqs = Array.isArray(dest.faqs)
    ? (dest.faqs as Array<{ question: string; answer: string }>)
    : [];
  const journeys = dest.journeyLinks
    .map((l) => l.journey)
    .filter((j) => j.status === "PUBLISHED");

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "/" },
      { "@type": "ListItem", position: 2, name: "Destinations", item: "/destinations" },
      {
        "@type": "ListItem",
        position: 3,
        name: dest.name,
        item: `/destinations/${dest.slug}`,
      },
    ],
  };

  return (
    <div className="bg-[#F4F0E7]">
      <TrackView eventName="view_destination" properties={{ slug: dest.slug }} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <section className="relative flex min-h-[54vh] items-end bg-[#18281E]">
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
          className="absolute inset-0 bg-gradient-to-t from-[#18281E] via-[#18281E]/50 to-transparent"
        />
        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 pb-12 pt-24 text-[#F4F0E7] sm:px-6 lg:px-8">
          <nav aria-label="Breadcrumb" className="mb-3 text-xs text-[#D0B78B]">
            <Link href="/" className="hover:underline">
              Home
            </Link>{" "}
            /{" "}
            <Link href="/destinations" className="hover:underline">
              Destinations
            </Link>{" "}
            / <span>{dest.name}</span>
          </nav>
          <p className="text-xs font-semibold tracking-[0.24em] text-[#D0B78B] uppercase">
            {dest.country}
          </p>
          <h1 className="mt-1 font-editorial text-4xl font-semibold sm:text-6xl">
            {dest.name}
          </h1>
          <p className="mt-2 max-w-2xl text-base text-[#F4F0E7]/90">
            {dest.subtitle}
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="space-y-8 lg:col-span-8">
            <div>
              <h2 className="font-editorial text-3xl font-semibold text-[#23392B]">
                Overview
              </h2>
              <p className="mt-3 text-base leading-relaxed text-[#222622]">
                {dest.editorialOverview}
              </p>
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
              <div className="border border-[#E3DACB] bg-[#FAF8F3] p-6">
                <h3 className="font-editorial text-2xl font-semibold text-[#23392B]">
                  Geography &amp; Location
                </h3>
                <p className="mt-2 text-sm text-[#5A6058]">
                  {dest.geographyAndLocation}
                </p>
              </div>
              <div className="border border-[#E3DACB] bg-[#FAF8F3] p-6">
                <h3 className="font-editorial text-2xl font-semibold text-[#23392B]">
                  Best Travel Periods
                </h3>
                <p className="mt-2 text-sm text-[#5A6058]">
                  {dest.bestTravelPeriods}
                </p>
              </div>
              <div className="border border-[#E3DACB] bg-[#FAF8F3] p-6">
                <h3 className="font-editorial text-2xl font-semibold text-[#23392B]">
                  Wildlife &amp; Natural Attractions
                </h3>
                <p className="mt-2 text-sm text-[#5A6058]">
                  {dest.wildlifeAndAttractions}
                </p>
              </div>
              <div className="border border-[#E3DACB] bg-[#FAF8F3] p-6">
                <h3 className="font-editorial text-2xl font-semibold text-[#23392B]">
                  Transport &amp; Access
                </h3>
                <p className="mt-2 text-sm text-[#5A6058]">
                  {dest.transportAndAccess}
                </p>
              </div>
            </div>

            <div className="border border-[#E3DACB] bg-[#FAF8F3] p-6">
              <h3 className="font-editorial text-2xl font-semibold text-[#23392B]">
                Seasonal Considerations &amp; Practical Guidance
              </h3>
              <p className="mt-2 text-sm text-[#222622]">
                {dest.seasonalConsiderations}
              </p>
              <p className="mt-3 text-sm text-[#5A6058]">{dest.practicalGuidance}</p>
            </div>

            {faqs.length > 0 && (
              <div>
                <h2 className="font-editorial text-3xl font-semibold text-[#23392B]">
                  Frequently Asked Questions
                </h2>
                <div className="mt-4 space-y-3">
                  {faqs.map((faq) => (
                    <details
                      key={faq.question}
                      className="border border-[#E3DACB] bg-[#FAF8F3] p-4"
                    >
                      <summary className="cursor-pointer font-semibold text-[#23392B]">
                        {faq.question}
                      </summary>
                      <p className="mt-2 text-sm text-[#5A6058]">{faq.answer}</p>
                    </details>
                  ))}
                </div>
              </div>
            )}
          </div>

          <aside className="space-y-6 lg:col-span-4">
            <div className="border border-[#D0B78B] bg-[#FAF8F3] p-6">
              <p className="text-xs font-semibold tracking-[0.2em] text-[#967B52] uppercase">
                Reasons to Visit
              </p>
              <ul className="mt-4 space-y-2.5 text-sm text-[#222622]">
                {dest.reasonsToVisit.map((r) => (
                  <li key={r} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 bg-[#967B52]" />
                    <span>{r}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-6 border-t border-[#E3DACB] pt-5">
                <Link
                  href={`/plan-my-safari?destination=${dest.slug}`}
                  className="block w-full bg-[#23392B] px-5 py-3 text-center text-xs font-semibold tracking-wider text-[#F4F0E7] uppercase hover:bg-[#18281E]"
                >
                  Plan a Trip to {dest.name}
                </Link>
              </div>
            </div>
          </aside>
        </div>

        {dest.experiences.length > 0 && (
          <div className="mt-16 border-t border-[#E3DACB] pt-14">
            <h2 className="font-editorial text-3xl font-semibold text-[#23392B] sm:text-4xl">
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
                  shortDescription={exp.shortDescription}
                  featuredImage={exp.featuredImage}
                  minAge={exp.minAge}
                  bookingMode={exp.bookingMode}
                />
              ))}
            </div>
          </div>
        )}

        {journeys.length > 0 && (
          <div className="mt-16 border-t border-[#E3DACB] pt-14">
            <h2 className="font-editorial text-3xl font-semibold text-[#23392B] sm:text-4xl">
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
