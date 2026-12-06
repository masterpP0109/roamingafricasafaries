import { Suspense } from "react";
import type { Metadata } from "next";
import Image from "@/components/ui/CmsImage";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Check, MapPin, X } from "lucide-react";
import { getJourneyBySlug, getPublishedJourneys } from "@/lib/data/public";
import { getAppUrl } from "@/lib/brand";
import { buildPageMetadata } from "@/lib/seo";
import { formatUsd } from "@/lib/money";
import { ItineraryAccordion } from "@/components/safaris/ItineraryAccordion";
import { AddJourneyToBasketButton } from "@/components/safaris/AddJourneyToBasketButton";
import { SaveButton } from "@/components/saved/SavedProvider";
import { TrackView } from "@/components/analytics/TrackView";

export async function generateStaticParams() {
  const journeys = await getPublishedJourneys();
  return journeys.map((j) => ({ slug: j.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const journey = await getJourneyBySlug(slug);
  if (!journey) return { title: "Safari Journey Not Found" };
  return buildPageMetadata({
    path: `/safaris/${journey.slug}`,
    seoTitle: journey.seoTitle,
    seoDescription: journey.seoDescription,
    ogTitle: journey.ogTitle,
    ogDescription: journey.ogDescription,
    ogImage: journey.ogImage || journey.featuredImage,
    fallbackTitle: journey.title,
    fallbackDescription: journey.subtitle,
  });
}

async function JourneyDetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const journey = await getJourneyBySlug(slug);
  if (!journey) notFound();

  const faqs = Array.isArray(journey.faqs)
    ? (journey.faqs as Array<{ question: string; answer: string }>)
    : [];

  const baseUrl = getAppUrl();
  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: baseUrl },
      {
        "@type": "ListItem",
        position: 2,
        name: "Safari Journeys",
        item: `${baseUrl}/safaris`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: journey.title,
        item: `${baseUrl}/safaris/${journey.slug}`,
      },
    ],
  };

  const tripJsonLd = {
    "@context": "https://schema.org",
    "@type": "TouristTrip",
    name: journey.title,
    description: journey.overview,
    url: `${baseUrl}/safaris/${journey.slug}`,
    image: journey.featuredImage ? `${baseUrl}${journey.featuredImage}` : undefined,
  };

  return (
    <div className="bg-[#F3ECE0]">
      <TrackView eventName="view_safari" properties={{ slug: journey.slug }} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(tripJsonLd) }}
      />

      <section className="relative flex min-h-[58vh] sm:min-h-[64vh] items-end bg-[#0F0D0C]">
        <Image
          src={journey.featuredImage}
          alt={journey.title}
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
            <Link href="/safaris" className="hover:underline">
              Safari Journeys
            </Link>{" "}
            / <span>{journey.title}</span>
          </nav>
          <p className="text-xs font-semibold tracking-[0.24em] text-[#EA7D19] uppercase">
            {journey.durationDays} Days · {journey.durationNights} Nights ·{" "}
            {journey.travelStyle}
          </p>
          <h1 className="mt-1 font-editorial text-4xl font-semibold sm:text-6xl">
            {journey.title}
          </h1>
          <p className="mt-2 max-w-2xl text-base text-[#F3ECE0]/90">
            {journey.subtitle}
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="space-y-10 lg:col-span-8">
            <div>
              <h2 className="font-editorial text-3xl font-semibold text-[#161412]">
                Journey at a Glance
              </h2>
              <p className="mt-3 text-base leading-relaxed text-[#231F1C]">
                {journey.overview}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {journey.destinations.map((d) => (
                  <Link
                    key={d.destination.id}
                    href={`/destinations/${d.destination.slug}`}
                    className="inline-flex items-center gap-1.5 border border-[#EA7D19] bg-[#FAF6EE] px-3 py-1.5 text-xs font-medium text-[#161412]"
                  >
                    <MapPin className="h-3.5 w-3.5 text-[#B4520B]" />
                    <span>
                      {d.destination.name}, {d.destination.country}
                    </span>
                  </Link>
                ))}
              </div>
            </div>

            <div className="border border-[#E5DAC9] bg-[#FAF6EE] p-6">
              <p className="text-xs font-semibold tracking-[0.2em] text-[#B4520B] uppercase">
                Route Overview
              </p>
              <p className="mt-2 font-medium text-[#161412]">{journey.routeOverview}</p>
              <p className="mt-2 text-xs text-[#59524C]">
                Start: {journey.startLocation} · End: {journey.endLocation}
              </p>
            </div>

            <div>
              <h2 className="mb-4 font-editorial text-3xl font-semibold text-[#161412]">
                Your Day-by-Day Experience
              </h2>
              <ItineraryAccordion days={journey.days} />
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
              <div className="border border-[#E5DAC9] bg-[#FAF6EE] p-6">
                <h3 className="font-editorial text-2xl font-semibold text-[#161412]">
                  Inclusions
                </h3>
                <ul className="mt-3 space-y-2 text-sm">
                  {journey.inclusions.map((i) => (
                    <li key={i} className="flex items-start gap-2">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#161412]" />
                      <span>{i}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="border border-[#E5DAC9] bg-[#FAF6EE] p-6">
                <h3 className="font-editorial text-2xl font-semibold text-[#161412]">
                  Exclusions
                </h3>
                <ul className="mt-3 space-y-2 text-sm text-[#59524C]">
                  {journey.exclusions.map((e) => (
                    <li key={e} className="flex items-start gap-2">
                      <X className="mt-0.5 h-4 w-4 shrink-0 text-[#B4520B]" />
                      <span>{e}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="border border-[#E5DAC9] bg-[#FAF6EE] p-6 text-sm text-[#59524C]">
              <p>
                <strong className="text-[#161412]">Seasonal Notes:</strong>{" "}
                {journey.seasonalNotes}
              </p>
              <p className="mt-2">
                <strong className="text-[#161412]">Booking Conditions:</strong>{" "}
                {journey.bookingConditions}
              </p>
            </div>

            {faqs.length > 0 && (
              <div>
                <h2 className="font-editorial text-3xl font-semibold text-[#161412]">
                  Journey FAQs
                </h2>
                <div className="mt-4 space-y-3">
                  {faqs.map((f) => (
                    <details
                      key={f.question}
                      className="border border-[#E5DAC9] bg-[#FAF6EE] p-4"
                    >
                      <summary className="cursor-pointer font-semibold text-[#161412]">
                        {f.question}
                      </summary>
                      <p className="mt-2 text-sm text-[#59524C]">{f.answer}</p>
                    </details>
                  ))}
                </div>
              </div>
            )}
          </div>

          <aside className="lg:col-span-4">
            <div className="border border-[#EA7D19] bg-[#FAF6EE] p-6 lg:sticky lg:top-24">
              <div className="flex items-start justify-between gap-2 border-b border-[#E5DAC9] pb-4">
                <div>
                  <p className="text-[11px] font-semibold tracking-[0.2em] text-[#B4520B] uppercase">
                    {journey.isIndicativeOnly ? "Activity Package Price" : "From"}
                  </p>
                  <p className="mt-1 font-editorial text-3xl font-semibold text-[#161412]">
                    {formatUsd(journey.indicativePriceCents)}
                  </p>
                  {journey.isIndicativeOnly && (
                    <p className="mt-0.5 text-[11px] text-[#59524C]">
                      Excludes accommodation &amp; park fees
                    </p>
                  )}
                </div>
                <SaveButton
                  compact
                  item={{
                    type: "journey",
                    slug: journey.slug,
                    title: journey.title,
                    subtitle: `${journey.durationDays} days`,
                    image: journey.featuredImage,
                    priceCents: journey.indicativePriceCents,
                  }}
                />
              </div>

              <p className="mt-4 text-xs leading-relaxed text-[#59524C]">
                {journey.pricingNote}
              </p>

              <div className="mt-6 space-y-3">
                <AddJourneyToBasketButton
                  journey={{
                    slug: journey.slug,
                    title: journey.title,
                    destinationName:
                      journey.destinations
                        .map((d) => d.destination.name)
                        .join(" · ") || "Victoria Falls",
                    durationDays: journey.durationDays,
                    indicativePriceCents: journey.indicativePriceCents,
                    featuredImage: journey.featuredImage,
                  }}
                />
                <Link
                  href={`/plan-my-safari?journey=${journey.slug}`}
                  className="block w-full bg-[#161412] px-5 py-3.5 text-center text-xs font-semibold tracking-[0.16em] text-[#F3ECE0] uppercase hover:bg-[#0F0D0C]"
                >
                  Personalise This Journey
                </Link>
                <Link
                  href="/contact"
                  className="block w-full border border-[#161412] px-5 py-3 text-center text-xs font-semibold tracking-[0.16em] text-[#161412] uppercase hover:bg-[#161412] hover:text-[#F3ECE0]"
                >
                  Request Tailored Proposal
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}

export default function SafariDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<div className="p-16 text-center text-sm">Loading journey...</div>}>
      <JourneyDetailContent params={params} />
    </Suspense>
  );
}
