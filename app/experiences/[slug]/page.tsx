import { Suspense } from "react";
import type { Metadata } from "next";
import Image from "@/components/ui/CmsImage";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Check, Clock, MapPin, ShieldAlert, Users, X } from "lucide-react";
import {
  getCachedPricingReferenceIso,
  getExperienceBySlug,
  getPublishedExperiences,
} from "@/lib/data/public";
import { getAppUrl } from "@/lib/brand";
import { buildPageMetadata } from "@/lib/seo";
import {
  formatExperiencePriceDisplay,
  formatPricingUnitLabel,
  formatUsdWithPrefix,
} from "@/lib/money";
import { parseResidencyOptions } from "@/lib/pricing";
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
  return buildPageMetadata({
    path: `/experiences/${exp.slug}`,
    seoTitle: exp.seoTitle,
    seoDescription: exp.seoDescription,
    ogTitle: exp.ogTitle,
    ogDescription: exp.ogDescription,
    ogImage: exp.ogImage || exp.featuredImage,
    fallbackTitle: exp.title,
    fallbackDescription: exp.shortDescription,
  });
}

async function ExperienceDetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [exp, all, pricingReferenceIso] = await Promise.all([
    getExperienceBySlug(slug),
    getPublishedExperiences(),
    getCachedPricingReferenceIso(),
  ]);

  if (!exp) notFound();

  const timeline = Array.isArray(exp.timeline)
    ? (exp.timeline as Array<{ time: string; detail: string }>)
    : [];
  const faqs = Array.isArray(exp.faqs)
    ? (exp.faqs as Array<{ question: string; answer: string }>)
    : [];
  const residencyOptions = parseResidencyOptions(exp.residencyPricing);
  const priceDisplay = formatExperiencePriceDisplay({
    priceCents: exp.priceCents,
    approvedSellingPriceCents: exp.approvedSellingPriceCents,
    priceDisplayMode: exp.priceDisplayMode,
    priceRangeMaxCents: exp.priceRangeMaxCents,
    pricingModel: exp.pricingModel,
    statutoryFeeCents: exp.statutoryFeeCents,
    compulsoryFeesConfirmed: exp.compulsoryFeesConfirmed,
    promoPriceCents: exp.promoPriceCents,
    promoValidFrom: exp.promoValidFrom,
    promoValidTo: exp.promoValidTo,
    promoLabel: exp.promoLabel,
    pricingApprovalStatus: exp.pricingApprovalStatus,
  }, pricingReferenceIso);
  const baseDisplayedCents =
    exp.pricingApprovalStatus === "APPROVED" && exp.approvedSellingPriceCents
      ? exp.approvedSellingPriceCents
      : exp.priceCents;

  const related = all
    .filter((item) => item.slug !== exp.slug && item.destination.slug === exp.destination.slug)
    .slice(0, 3);

  const baseUrl = getAppUrl();
  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: baseUrl },
      {
        "@type": "ListItem",
        position: 2,
        name: "Experiences",
        item: `${baseUrl}/experiences`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: exp.title,
        item: `${baseUrl}/experiences/${exp.slug}`,
      },
    ],
  };

  const tripJsonLd = {
    "@context": "https://schema.org",
    "@type": "TouristTrip",
    name: exp.title,
    description: exp.shortDescription,
    touristType: exp.category,
    url: `${baseUrl}/experiences/${exp.slug}`,
    image: exp.featuredImage ? `${baseUrl}${exp.featuredImage}` : undefined,
  };

  return (
    <div className="bg-[#F3ECE0] pb-20 lg:pb-0">
      <TrackView
        eventName="view_experience"
        properties={{ slug: exp.slug, category: exp.category }}
      />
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
          src={exp.featuredImage}
          alt={exp.title}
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
            <Link href="/experiences" className="hover:underline">
              Experiences
            </Link>{" "}
            / <span>{exp.title}</span>
          </nav>
          <p className="text-xs font-semibold tracking-[0.24em] text-[#EA7D19] uppercase">
            {exp.category} · {exp.destination.name}, {exp.destination.country}
          </p>
          <h1 className="mt-1 font-editorial text-4xl font-semibold sm:text-6xl">
            {exp.title}
          </h1>
          <p className="mt-2 max-w-2xl text-base text-[#F3ECE0]/90">
            {exp.subtitle}
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="space-y-10 lg:col-span-8">
            {/* Quick facts */}
            <div className="grid gap-4 border border-[#E5DAC9] bg-[#FAF6EE] p-6 sm:grid-cols-4">
              <div>
                <p className="text-[11px] font-semibold tracking-wider text-[#B4520B] uppercase">
                  Price ({formatPricingUnitLabel(exp.pricingModel)})
                </p>
                <p className="mt-1 font-editorial text-2xl font-semibold text-[#161412]">
                  {priceDisplay.compactAmount}
                </p>
                {priceDisplay.promoBadge && (
                  <p className="mt-0.5 text-[11px] font-semibold text-[#B4520B]">
                    {priceDisplay.promoBadge}
                  </p>
                )}
                {priceDisplay.sublabel && (
                  <p className="mt-0.5 text-[11px] text-[#59524C]">
                    {priceDisplay.sublabel}
                  </p>
                )}
              </div>
              <div>
                <p className="inline-flex items-center gap-1 text-[11px] font-semibold tracking-wider text-[#B4520B] uppercase">
                  <Clock className="h-3.5 w-3.5" /> Duration
                </p>
                <p className="mt-1 text-sm font-medium text-[#231F1C]">
                  {exp.durationLabel}
                </p>
              </div>
              <div>
                <p className="inline-flex items-center gap-1 text-[11px] font-semibold tracking-wider text-[#B4520B] uppercase">
                  <MapPin className="h-3.5 w-3.5" /> Destination
                </p>
                <Link
                  href={`/destinations/${exp.destination.slug}`}
                  className="mt-1 block text-sm font-medium text-[#161412] underline underline-offset-4"
                >
                  {exp.destination.name}
                </Link>
              </div>
              <div>
                <p className="inline-flex items-center gap-1 text-[11px] font-semibold tracking-wider text-[#B4520B] uppercase">
                  <Users className="h-3.5 w-3.5" /> Age &amp; Pace
                </p>
                <p className="mt-1 text-sm font-medium text-[#231F1C]">
                  {exp.minAge > 0 ? `Ages ${exp.minAge}+` : "All ages"} ·{" "}
                  {exp.intensity.toLowerCase()}
                </p>
              </div>
            </div>

            {/* Transparent Pricing, Compulsory Fees & Policy Breakdown */}
            <div className="border border-[#E5DAC9] bg-[#FAF6EE] p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5DAC9] pb-3">
                <h2 className="font-editorial text-2xl font-semibold text-[#161412]">
                  Pricing, Fees &amp; Conditions Breakdown
                </h2>
                <span className="border border-[#E5DAC9] bg-white px-2.5 py-1 text-[10px] font-semibold tracking-wider text-[#7A542E] uppercase">
                  {exp.pricingApprovalStatus === "APPROVED"
                    ? "Approved Rate"
                    : "Benchmark Rate · Quotation Confirmed"}
                </span>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 text-sm">
                <div className="border border-[#E5DAC9] bg-white p-4">
                  <p className="text-[11px] font-semibold tracking-wider text-[#B4520B] uppercase">
                    Base Activity Rate
                  </p>
                  <p className="mt-1 font-editorial text-xl font-semibold text-[#161412]">
                    {exp.priceDisplayMode === "ON_REQUEST" || baseDisplayedCents === null
                      ? "Price on request"
                      : exp.priceDisplayMode === "RANGE" && exp.priceRangeMaxCents
                      ? `${formatUsdWithPrefix(baseDisplayedCents)}–${formatUsdWithPrefix(
                          exp.priceRangeMaxCents
                        ).replace("US$", "")} ${formatPricingUnitLabel(exp.pricingModel)}`
                      : `${exp.priceDisplayMode === "FROM" ? "From " : ""}${formatUsdWithPrefix(
                          baseDisplayedCents
                        )} ${formatPricingUnitLabel(exp.pricingModel)}`}
                  </p>
                  {priceDisplay.isPromoActive && exp.promoLabel && (
                    <p className="mt-1 text-xs font-semibold text-[#B4520B]">
                      Active promo: {formatUsdWithPrefix(exp.promoPriceCents)} · {exp.promoLabel}
                    </p>
                  )}
                  {exp.minGroupSize > 1 && (
                    <p className="mt-1 text-xs text-[#59524C]">
                      Minimum participants: {exp.minGroupSize} guests
                    </p>
                  )}
                </div>

                <div className="border border-[#E5DAC9] bg-white p-4">
                  <p className="text-[11px] font-semibold tracking-wider text-[#B4520B] uppercase">
                    Compulsory / Park Fees
                  </p>
                  <p className="mt-1 font-editorial text-xl font-semibold text-[#161412]">
                    {exp.compulsoryFeesConfirmed && exp.statutoryFeeCents > 0
                      ? `${formatUsdWithPrefix(exp.statutoryFeeCents)} confirmed`
                      : exp.statutoryFeeCents > 0
                      ? `${formatUsdWithPrefix(exp.statutoryFeeCents)} benchmark (TBC)`
                      : "To be confirmed"}
                  </p>
                  {exp.feeBreakdownNote && (
                    <p className="mt-1 text-xs text-[#59524C]">{exp.feeBreakdownNote}</p>
                  )}
                </div>
              </div>

              {residencyOptions.length > 0 && baseDisplayedCents !== null && (
                <div className="border border-[#E5DAC9] bg-white p-4">
                  <p className="text-xs font-semibold tracking-wider text-[#161412] uppercase">
                    Victoria Falls Rainforest Entrance Fees (Charged Separately by Residency)
                  </p>
                  <div className="mt-3 grid gap-2 sm:grid-cols-3 text-xs">
                    {residencyOptions.map((opt) => (
                      <div
                        key={opt.tier}
                        className="border border-[#E5DAC9] bg-[#FAF6EE] p-3"
                      >
                        <p className="font-semibold text-[#161412]">{opt.label}</p>
                        <p className="mt-1 text-[#59524C]">
                          Tour {formatUsdWithPrefix(baseDisplayedCents)} + Entry{" "}
                          {formatUsdWithPrefix(opt.feeCents)}
                        </p>
                        <p className="mt-1 font-editorial text-lg font-semibold text-[#161412]">
                          Total {formatUsdWithPrefix(baseDisplayedCents + opt.feeCents)}
                        </p>
                      </div>
                    ))}
                  </div>
                  <p className="mt-2 text-[11px] text-[#59524C]">
                    Confirm current ZimParks tariffs and child/residency rules prior to payment.
                  </p>
                </div>
              )}

              {exp.variants.length > 0 && (
                <div className="border border-[#E5DAC9] bg-white p-4">
                  <p className="text-xs font-semibold tracking-wider text-[#161412] uppercase">
                    Available Excursion Options
                  </p>
                  <ul className="mt-2 space-y-2 text-xs">
                    {exp.variants.map((v) => (
                      <li
                        key={v.id}
                        className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5DAC9] pb-2 last:border-b-0 last:pb-0"
                      >
                        <span>
                          <strong className="text-[#161412]">{v.name}</strong>
                          {v.durationLabel ? ` · ${v.durationLabel}` : ""}
                          {v.minParticipants ? ` (min. ${v.minParticipants} guests)` : ""}
                        </span>
                        <span className="font-semibold text-[#161412]">
                          {formatUsdWithPrefix(v.priceCents)} per person
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {exp.ageBands.length > 0 && (
                <div className="border border-[#E5DAC9] bg-white p-4 text-xs">
                  <p className="font-semibold tracking-wider text-[#161412] uppercase">
                    Child &amp; Infant Policy
                  </p>
                  <ul className="mt-2 space-y-1.5 text-[#59524C]">
                    {exp.ageBands.map((band) => (
                      <li key={band.id}>
                        <strong className="text-[#161412]">{band.label}:</strong>{" "}
                        {typeof band.fixedPriceCents === "number"
                          ? band.fixedPriceCents === 0
                            ? "Free"
                            : `From ${formatUsdWithPrefix(band.fixedPriceCents)}`
                          : `${band.percentOfAdult}% of adult rate`}
                        {band.note ? ` — ${band.note}` : ""}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {exp.optionalChargesNote && (
                <p className="text-xs text-[#59524C]">
                  <strong className="text-[#161412]">Optional Add-ons / Notes:</strong>{" "}
                  {exp.optionalChargesNote}
                </p>
              )}

              <p className="text-[11px] text-[#7A542E]">
                Researched retail reference baseline: 4 December 2026
                {exp.rateValidTo
                  ? ` · Valid until ${new Date(exp.rateValidTo).toLocaleDateString("en-GB", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })} (2027 travel dates reconfirmed prior to payment)`
                  : ""}
                .
              </p>
            </div>

            {/* Overview & Why Special */}
            <div>
              <h2 className="font-editorial text-3xl font-semibold text-[#161412]">
                Experience Overview
              </h2>
              <p className="mt-3 text-base leading-relaxed text-[#231F1C]">
                {exp.overview}
              </p>
              <div className="mt-5 border-l-2 border-[#B4520B] bg-[#FAF6EE] p-4">
                <p className="text-xs font-semibold tracking-wider text-[#B4520B] uppercase">
                  Why This Experience Is Special
                </p>
                <p className="mt-1 text-sm text-[#231F1C]">{exp.whySpecial}</p>
              </div>
            </div>

            {/* Highlights */}
            {exp.highlights.length > 0 && (
              <div>
                <h2 className="font-editorial text-3xl font-semibold text-[#161412]">
                  Key Highlights
                </h2>
                <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                  {exp.highlights.map((h) => (
                    <li
                      key={h}
                      className="flex items-start gap-2.5 border border-[#E5DAC9] bg-[#FAF6EE] p-4 text-sm"
                    >
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#161412]" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Timeline */}
            {timeline.length > 0 && (
              <div>
                <h2 className="font-editorial text-3xl font-semibold text-[#161412]">
                  How the Experience Unfolds
                </h2>
                <ol className="mt-4 space-y-3 border-l-2 border-[#EA7D19] pl-5">
                  {timeline.map((step, i) => (
                    <li key={i} className="bg-[#FAF6EE] p-4 border border-[#E5DAC9]">
                      <p className="text-xs font-semibold tracking-wider text-[#B4520B] uppercase">
                        {step.time}
                      </p>
                      <p className="mt-1 text-sm text-[#231F1C]">{step.detail}</p>
                    </li>
                  ))}
                </ol>
              </div>
            )}

            {/* Inclusions & Exclusions */}
            <div className="grid gap-6 sm:grid-cols-2">
              <div className="border border-[#E5DAC9] bg-[#FAF6EE] p-6">
                <h3 className="font-editorial text-2xl font-semibold text-[#161412]">
                  Included
                </h3>
                <ul className="mt-3 space-y-2 text-sm">
                  {exp.inclusions.map((inc) => (
                    <li key={inc} className="flex items-start gap-2">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#161412]" />
                      <span>{inc}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="border border-[#E5DAC9] bg-[#FAF6EE] p-6">
                <h3 className="font-editorial text-2xl font-semibold text-[#161412]">
                  Excluded / Additional
                </h3>
                <ul className="mt-3 space-y-2 text-sm text-[#59524C]">
                  {exp.exclusions.map((exc) => (
                    <li key={exc} className="flex items-start gap-2">
                      <X className="mt-0.5 h-4 w-4 shrink-0 text-[#B4520B]" />
                      <span>{exc}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Practical & Schedule */}
            <div className="border border-[#E5DAC9] bg-[#FAF6EE] p-6 space-y-3">
              <h3 className="flex items-center gap-2 font-editorial text-2xl font-semibold text-[#161412]">
                <ShieldAlert className="h-5 w-5 text-[#B4520B]" />
                Practical Requirements &amp; Schedules
              </h3>
              <p className="text-sm text-[#231F1C]">
                <strong>Departures:</strong> {exp.departureSchedule}
              </p>
              <p className="text-sm text-[#231F1C]">
                <strong>Seasonal Availability:</strong> {exp.seasonalAvailability}
              </p>
              <p className="text-sm text-[#231F1C]">
                <strong>Accessibility &amp; Family:</strong>{" "}
                {exp.familySuitable ? "Family suitable" : "Adult / older teen adventure"} ·{" "}
                {exp.accessibleFriendly
                  ? "Accessible-friendly access available (confirm needs on booking)"
                  : "Standard terrain / physical mobility required"}
              </p>
              <p className="text-sm text-[#59524C]">{exp.practicalInfo}</p>
              {exp.pricingNote && (
                <p className="text-xs text-[#59524C]">{exp.pricingNote}</p>
              )}
              {exp.operatorName && (
                <p className="border-t border-[#E5DAC9] pt-2.5 text-xs text-[#7A542E]">
                  Operating Partner: {exp.operatorName} · Verification:{" "}
                  {exp.verificationStatus.replaceAll("_", " ")}
                </p>
              )}
            </div>

            {exp.galleryImages.length > 1 && (
              <div>
                <h2 className="font-editorial text-3xl font-semibold text-[#161412]">
                  Experience Gallery
                </h2>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  {exp.galleryImages.slice(0, 4).map((imgUrl, idx) => (
                    <div
                      key={`${exp.slug}-gal-${idx}`}
                      className="relative aspect-[4/3] overflow-hidden border border-[#E5DAC9] bg-[#161412]"
                    >
                      <Image
                        src={imgUrl}
                        alt={`${exp.title} photo ${idx + 1}`}
                        fill
                        sizes="(max-width: 768px) 100vw, 40vw"
                        className="object-cover"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {faqs.length > 0 && (
              <div>
                <h2 className="font-editorial text-3xl font-semibold text-[#161412]">
                  FAQs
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
                approvedSellingPriceCents: exp.approvedSellingPriceCents,
                priceDisplayMode: exp.priceDisplayMode,
                priceRangeMaxCents: exp.priceRangeMaxCents,
                pricingModel: exp.pricingModel,
                statutoryFeeCents: exp.statutoryFeeCents,
                compulsoryFeesConfirmed: exp.compulsoryFeesConfirmed,
                promoPriceCents: exp.promoPriceCents,
                promoValidFrom: exp.promoValidFrom ? exp.promoValidFrom.toISOString() : null,
                promoValidTo: exp.promoValidTo ? exp.promoValidTo.toISOString() : null,
                promoLabel: exp.promoLabel,
                pricingApprovalStatus: exp.pricingApprovalStatus,
                minAge: exp.minAge,
                minGroupSize: exp.minGroupSize,
                maxCapacity: exp.maxCapacity,
                bookingMode: exp.bookingMode,
                featuredImage: exp.featuredImage,
                residencyPricing: residencyOptions,
                variants: exp.variants,
                referenceIso: pricingReferenceIso,
              }}
            />
          </div>
        </div>

        {related.length > 0 && (
          <div className="mt-16 border-t border-[#E5DAC9] pt-14">
            <h2 className="font-editorial text-3xl font-semibold text-[#161412]">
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
                  approvedSellingPriceCents={r.approvedSellingPriceCents}
                  priceDisplayMode={r.priceDisplayMode}
                  priceRangeMaxCents={r.priceRangeMaxCents}
                  pricingModel={r.pricingModel}
                  statutoryFeeCents={r.statutoryFeeCents}
                  compulsoryFeesConfirmed={r.compulsoryFeesConfirmed}
                  promoPriceCents={r.promoPriceCents}
                  promoValidFrom={r.promoValidFrom}
                  promoValidTo={r.promoValidTo}
                  referenceIso={pricingReferenceIso}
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
