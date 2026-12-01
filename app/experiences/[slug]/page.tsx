import { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Check, Clock, MapPin, ShieldAlert, Users, X } from "lucide-react";
import {
  getExperienceBySlug,
  getPublishedExperiences,
} from "@/lib/data/public";
import { formatUsd } from "@/lib/money";
import { ExperienceBookingPanel } from "@/components/experiences/ExperienceBookingPanel";
import { ExperienceCard } from "@/components/cards/ExperienceCard";
import { TrackView } from "@/components/analytics/TrackView";

export async function generateStaticParams() {
  const experiences = await getPublishedExperiences();
  return experiences.map((e) => ({ slug: e.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const exp = await getExperienceBySlug(slug);
  if (!exp) return { title: "Experience Not Found" };
  return {
    title: exp.seoTitle || exp.title,
    description: exp.seoDescription || exp.shortDescription,
    alternates: { canonical: `/experiences/${exp.slug}` },
  };
}

async function ExperienceDetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [exp, all] = await Promise.all([
    getExperienceBySlug(slug),
    getPublishedExperiences(),
  ]);

  if (!exp) notFound();

  const timeline = Array.isArray(exp.timeline)
    ? (exp.timeline as Array<{ time: string; detail: string }>)
    : [];
  const faqs = Array.isArray(exp.faqs)
    ? (exp.faqs as Array<{ question: string; answer: string }>)
    : [];

  const related = all
    .filter((item) => item.slug !== exp.slug && item.destination.slug === exp.destination.slug)
    .slice(0, 3);

  return (
    <div className="bg-[#F4F0E7] pb-20 lg:pb-0">
      <TrackView
        eventName="view_experience"
        properties={{ slug: exp.slug, category: exp.category }}
      />

      <section className="relative flex min-h-[52vh] items-end bg-[#18281E]">
        <Image
          src={exp.featuredImage}
          alt={exp.title}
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
            <Link href="/experiences" className="hover:underline">
              Experiences
            </Link>{" "}
            / <span>{exp.title}</span>
          </nav>
          <p className="text-xs font-semibold tracking-[0.24em] text-[#D0B78B] uppercase">
            {exp.category} · {exp.destination.name}, {exp.destination.country}
          </p>
          <h1 className="mt-1 font-editorial text-4xl font-semibold sm:text-6xl">
            {exp.title}
          </h1>
          <p className="mt-2 max-w-2xl text-base text-[#F4F0E7]/90">
            {exp.subtitle}
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="space-y-10 lg:col-span-8">
            {/* Quick facts */}
            <div className="grid gap-4 border border-[#E3DACB] bg-[#FAF8F3] p-6 sm:grid-cols-4">
              <div>
                <p className="text-[11px] font-semibold tracking-wider text-[#967B52] uppercase">
                  Price
                </p>
                <p className="mt-1 font-editorial text-2xl font-semibold text-[#23392B]">
                  {formatUsd(exp.priceCents)}
                </p>
              </div>
              <div>
                <p className="inline-flex items-center gap-1 text-[11px] font-semibold tracking-wider text-[#967B52] uppercase">
                  <Clock className="h-3.5 w-3.5" /> Duration
                </p>
                <p className="mt-1 text-sm font-medium text-[#222622]">
                  {exp.durationLabel}
                </p>
              </div>
              <div>
                <p className="inline-flex items-center gap-1 text-[11px] font-semibold tracking-wider text-[#967B52] uppercase">
                  <MapPin className="h-3.5 w-3.5" /> Destination
                </p>
                <Link
                  href={`/destinations/${exp.destination.slug}`}
                  className="mt-1 block text-sm font-medium text-[#23392B] underline underline-offset-4"
                >
                  {exp.destination.name}
                </Link>
              </div>
              <div>
                <p className="inline-flex items-center gap-1 text-[11px] font-semibold tracking-wider text-[#967B52] uppercase">
                  <Users className="h-3.5 w-3.5" /> Age &amp; Pace
                </p>
                <p className="mt-1 text-sm font-medium text-[#222622]">
                  {exp.minAge > 0 ? `Ages ${exp.minAge}+` : "All ages"} ·{" "}
                  {exp.intensity.toLowerCase()}
                </p>
              </div>
            </div>

            {/* Overview & Why Special */}
            <div>
              <h2 className="font-editorial text-3xl font-semibold text-[#23392B]">
                Experience Overview
              </h2>
              <p className="mt-3 text-base leading-relaxed text-[#222622]">
                {exp.overview}
              </p>
              <div className="mt-5 border-l-2 border-[#967B52] bg-[#FAF8F3] p-4">
                <p className="text-xs font-semibold tracking-wider text-[#967B52] uppercase">
                  Why This Experience Is Special
                </p>
                <p className="mt-1 text-sm text-[#222622]">{exp.whySpecial}</p>
              </div>
            </div>

            {/* Highlights */}
            {exp.highlights.length > 0 && (
              <div>
                <h2 className="font-editorial text-3xl font-semibold text-[#23392B]">
                  Key Highlights
                </h2>
                <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                  {exp.highlights.map((h) => (
                    <li
                      key={h}
                      className="flex items-start gap-2.5 border border-[#E3DACB] bg-[#FAF8F3] p-4 text-sm"
                    >
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#23392B]" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Timeline */}
            {timeline.length > 0 && (
              <div>
                <h2 className="font-editorial text-3xl font-semibold text-[#23392B]">
                  How the Experience Unfolds
                </h2>
                <ol className="mt-4 space-y-3 border-l-2 border-[#D0B78B] pl-5">
                  {timeline.map((step, i) => (
                    <li key={i} className="bg-[#FAF8F3] p-4 border border-[#E3DACB]">
                      <p className="text-xs font-semibold tracking-wider text-[#967B52] uppercase">
                        {step.time}
                      </p>
                      <p className="mt-1 text-sm text-[#222622]">{step.detail}</p>
                    </li>
                  ))}
                </ol>
              </div>
            )}

            {/* Inclusions & Exclusions */}
            <div className="grid gap-6 sm:grid-cols-2">
              <div className="border border-[#E3DACB] bg-[#FAF8F3] p-6">
                <h3 className="font-editorial text-2xl font-semibold text-[#23392B]">
                  Included
                </h3>
                <ul className="mt-3 space-y-2 text-sm">
                  {exp.inclusions.map((inc) => (
                    <li key={inc} className="flex items-start gap-2">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#23392B]" />
                      <span>{inc}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="border border-[#E3DACB] bg-[#FAF8F3] p-6">
                <h3 className="font-editorial text-2xl font-semibold text-[#23392B]">
                  Excluded / Additional
                </h3>
                <ul className="mt-3 space-y-2 text-sm text-[#5A6058]">
                  {exp.exclusions.map((exc) => (
                    <li key={exc} className="flex items-start gap-2">
                      <X className="mt-0.5 h-4 w-4 shrink-0 text-[#967B52]" />
                      <span>{exc}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Practical & Schedule */}
            <div className="border border-[#E3DACB] bg-[#FAF8F3] p-6 space-y-3">
              <h3 className="flex items-center gap-2 font-editorial text-2xl font-semibold text-[#23392B]">
                <ShieldAlert className="h-5 w-5 text-[#967B52]" />
                Practical Requirements &amp; Schedules
              </h3>
              <p className="text-sm text-[#222622]">
                <strong>Departures:</strong> {exp.departureSchedule}
              </p>
              <p className="text-sm text-[#222622]">
                <strong>Seasonal Availability:</strong> {exp.seasonalAvailability}
              </p>
              <p className="text-sm text-[#5A6058]">{exp.practicalInfo}</p>
              {exp.pricingNote && (
                <p className="text-xs text-[#5A6058]">{exp.pricingNote}</p>
              )}
            </div>

            {faqs.length > 0 && (
              <div>
                <h2 className="font-editorial text-3xl font-semibold text-[#23392B]">
                  FAQs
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

          <div id="booking-panel" className="lg:col-span-4">
            <ExperienceBookingPanel
              experience={{
                id: exp.id,
                slug: exp.slug,
                title: exp.title,
                category: exp.category,
                destinationName: exp.destination.name,
                durationLabel: exp.durationLabel,
                durationHours: exp.durationHours,
                priceCents: exp.priceCents,
                minAge: exp.minAge,
                minGroupSize: exp.minGroupSize,
                maxCapacity: exp.maxCapacity,
                bookingMode: exp.bookingMode,
                featuredImage: exp.featuredImage,
              }}
            />
          </div>
        </div>

        {related.length > 0 && (
          <div className="mt-16 border-t border-[#E3DACB] pt-14">
            <h2 className="font-editorial text-3xl font-semibold text-[#23392B]">
              More in {exp.destination.name}
            </h2>
            <div className="mt-8 grid gap-6 md:grid-cols-3">
              {related.map((r) => (
                <ExperienceCard
                  key={r.id}
                  slug={r.slug}
                  title={r.title}
                  subtitle={r.subtitle}
                  category={r.category}
                  destinationName={r.destination.name}
                  durationLabel={r.durationLabel}
                  priceCents={r.priceCents}
                  shortDescription={r.shortDescription}
                  featuredImage={r.featuredImage}
                  minAge={r.minAge}
                  bookingMode={r.bookingMode}
                />
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

export default function ExperienceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<div className="p-16 text-center text-sm">Loading experience...</div>}>
      <ExperienceDetailContent params={params} />
    </Suspense>
  );
}
