import { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Check, MapPin, X } from "lucide-react";
import { getJourneyBySlug, getPublishedJourneys } from "@/lib/data/public";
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
  return {
    title: journey.seoTitle || journey.title,
    description: journey.seoDescription || journey.subtitle,
    alternates: { canonical: `/safaris/${journey.slug}` },
  };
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

  return (
    <div className="bg-[#F4F0E7]">
      <TrackView eventName="view_safari" properties={{ slug: journey.slug }} />

      <section className="relative flex min-h-[54vh] items-end bg-[#18281E]">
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
          className="absolute inset-0 bg-gradient-to-t from-[#18281E] via-[#18281E]/50 to-transparent"
        />
        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 pb-12 pt-24 text-[#F4F0E7] sm:px-6 lg:px-8">
          <nav aria-label="Breadcrumb" className="mb-3 text-xs text-[#D0B78B]">
            <Link href="/" className="hover:underline">
              Home
            </Link>{" "}
            /{" "}
            <Link href="/safaris" className="hover:underline">
              Safari Journeys
            </Link>{" "}
            / <span>{journey.title}</span>
          </nav>
          <p className="text-xs font-semibold tracking-[0.24em] text-[#D0B78B] uppercase">
            {journey.durationDays} Days · {journey.durationNights} Nights ·{" "}
            {journey.travelStyle}
          </p>
          <h1 className="mt-1 font-editorial text-4xl font-semibold sm:text-6xl">
            {journey.title}
          </h1>
          <p className="mt-2 max-w-2xl text-base text-[#F4F0E7]/90">
            {journey.subtitle}
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="space-y-10 lg:col-span-8">
            <div>
              <h2 className="font-editorial text-3xl font-semibold text-[#23392B]">
                Journey at a Glance
              </h2>
              <p className="mt-3 text-base leading-relaxed text-[#222622]">
                {journey.overview}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {journey.destinations.map((d) => (
                  <Link
                    key={d.destination.id}
                    href={`/destinations/${d.destination.slug}`}
                    className="inline-flex items-center gap-1.5 border border-[#D0B78B] bg-[#FAF8F3] px-3 py-1.5 text-xs font-medium text-[#23392B]"
                  >
                    <MapPin className="h-3.5 w-3.5 text-[#967B52]" />
                    <span>
                      {d.destination.name}, {d.destination.country}
                    </span>
                  </Link>
                ))}
              </div>
            </div>

            <div className="border border-[#E3DACB] bg-[#FAF8F3] p-6">
              <p className="text-xs font-semibold tracking-[0.2em] text-[#967B52] uppercase">
                Route Overview
              </p>
              <p className="mt-2 font-medium text-[#23392B]">{journey.routeOverview}</p>
              <p className="mt-2 text-xs text-[#5A6058]">
                Start: {journey.startLocation} · End: {journey.endLocation}
              </p>
            </div>

            <div>
              <h2 className="mb-4 font-editorial text-3xl font-semibold text-[#23392B]">
                Your Day-by-Day Experience
              </h2>
              <ItineraryAccordion days={journey.days} />
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
              <div className="border border-[#E3DACB] bg-[#FAF8F3] p-6">
                <h3 className="font-editorial text-2xl font-semibold text-[#23392B]">
                  Inclusions
                </h3>
                <ul className="mt-3 space-y-2 text-sm">
                  {journey.inclusions.map((i) => (
                    <li key={i} className="flex items-start gap-2">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#23392B]" />
                      <span>{i}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="border border-[#E3DACB] bg-[#FAF8F3] p-6">
                <h3 className="font-editorial text-2xl font-semibold text-[#23392B]">
                  Exclusions
                </h3>
                <ul className="mt-3 space-y-2 text-sm text-[#5A6058]">
                  {journey.exclusions.map((e) => (
                    <li key={e} className="flex items-start gap-2">
                      <X className="mt-0.5 h-4 w-4 shrink-0 text-[#967B52]" />
                      <span>{e}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="border border-[#E3DACB] bg-[#FAF8F3] p-6 text-sm text-[#5A6058]">
              <p>
                <strong className="text-[#23392B]">Seasonal Notes:</strong>{" "}
                {journey.seasonalNotes}
              </p>
              <p className="mt-2">
                <strong className="text-[#23392B]">Booking Conditions:</strong>{" "}
                {journey.bookingConditions}
              </p>
            </div>

            {faqs.length > 0 && (
              <div>
                <h2 className="font-editorial text-3xl font-semibold text-[#23392B]">
                  Journey FAQs
                </h2>
                <div className="mt-4 space-y-3">
                  {faqs.map((f) => (
                    <details
                      key={f.question}
                      className="border border-[#E3DACB] bg-[#FAF8F3] p-4"
                    >
                      <summary className="cursor-pointer font-semibold text-[#23392B]">
                        {f.question}
                      </summary>
                      <p className="mt-2 text-sm text-[#5A6058]">{f.answer}</p>
                    </details>
                  ))}
                </div>
              </div>
            )}
          </div>

          <aside className="lg:col-span-4">
            <div className="border border-[#D0B78B] bg-[#FAF8F3] p-6 lg:sticky lg:top-24">
              <div className="flex items-start justify-between gap-2 border-b border-[#E3DACB] pb-4">
                <div>
                  <p className="text-[11px] font-semibold tracking-[0.2em] text-[#967B52] uppercase">
                    {journey.isIndicativeOnly ? "Indicative Baseline" : "From"}
                  </p>
                  <p className="mt-1 font-editorial text-3xl font-semibold text-[#23392B]">
                    {formatUsd(journey.indicativePriceCents)}
                  </p>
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

              <p className="mt-4 text-xs leading-relaxed text-[#5A6058]">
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
                  className="block w-full bg-[#23392B] px-5 py-3.5 text-center text-xs font-semibold tracking-[0.16em] text-[#F4F0E7] uppercase hover:bg-[#18281E]"
                >
                  Personalise This Journey
                </Link>
                <Link
                  href="/contact"
                  className="block w-full border border-[#23392B] px-5 py-3 text-center text-xs font-semibold tracking-[0.16em] text-[#23392B] uppercase hover:bg-[#23392B] hover:text-[#F4F0E7]"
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
