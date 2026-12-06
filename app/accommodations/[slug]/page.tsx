import { Suspense } from "react";
import type { Metadata } from "next";
import Image from "@/components/ui/CmsImage";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  BedDouble,
  Check,
  Clock,
  MapPin,
  ShieldCheck,
  Users,
  Utensils,
} from "lucide-react";
import {
  getAccommodationBySlug,
  getPublishedAccommodations,
} from "@/lib/data/public";
import { getAppUrl } from "@/lib/brand";
import { formatUsd } from "@/lib/money";
import { buildPageMetadata } from "@/lib/seo";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { AccommodationCard } from "@/components/cards/AccommodationCard";
import { AccommodationEnquiryPanel } from "@/components/accommodations/AccommodationEnquiryPanel";

export async function generateStaticParams() {
  const list = await getPublishedAccommodations();
  return list.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const acc = await getAccommodationBySlug(slug);
  if (!acc) return { title: "Accommodation Not Found" };

  return buildPageMetadata({
    path: `/accommodations/${acc.slug}`,
    seoTitle: acc.seoTitle,
    seoDescription: acc.seoDescription,
    ogTitle: acc.ogTitle,
    ogDescription: acc.ogDescription,
    ogImage: acc.ogImage || acc.featuredImage,
    fallbackTitle: `${acc.name} — ${acc.destination.name}`,
    fallbackDescription: acc.description.slice(0, 155),
  });
}

async function AccommodationDetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [acc, all] = await Promise.all([
    getAccommodationBySlug(slug),
    getPublishedAccommodations(),
  ]);

  if (!acc) notFound();

  const related = all
    .filter((item) => item.slug !== acc.slug)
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
        name: "Accommodations",
        item: `${baseUrl}/accommodations`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: acc.name,
        item: `${baseUrl}/accommodations/${acc.slug}`,
      },
    ],
  };

  const hotelJsonLd = {
    "@context": "https://schema.org",
    "@type": "Hotel",
    name: acc.name,
    description: acc.description,
    url: `${baseUrl}/accommodations/${acc.slug}`,
    image: acc.featuredImage ? `${baseUrl}${acc.featuredImage}` : undefined,
    address: {
      "@type": "PostalAddress",
      addressLocality: acc.destination.name,
      addressCountry: acc.destination.country,
    },
    amenityFeature: acc.amenities.map((name) => ({
      "@type": "LocationFeatureSpecification",
      name,
      value: true,
    })),
  };

  return (
    <div className="bg-[#F3ECE0]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(hotelJsonLd) }}
      />

      {/* Hero */}
      <section className="relative flex min-h-[58vh] sm:min-h-[64vh] items-end bg-[#0F0D0C]">
        <Image
          src={acc.featuredImage || "/images/day-lodge-stillness.jpg"}
          alt={acc.name}
          fill
          priority
          sizes="100vw"
          className="object-cover opacity-80"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#0F0D0C] via-[#0F0D0C]/55 to-transparent"
        />
        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 pb-12 pt-24 text-[#FAF6EE] sm:px-6 lg:px-8">
          <Breadcrumbs
            tone="dark"
            items={[
              { label: "Home", href: "/" },
              { label: "Accommodations", href: "/accommodations" },
              { label: acc.name },
            ]}
          />
          <p className="mt-3 text-xs font-semibold tracking-[0.24em] text-[#EA7D19] uppercase">
            {acc.starRatingLabel || acc.style} · {acc.destination.name},{" "}
            {acc.destination.country}
          </p>
          <div className="mt-1 flex flex-wrap items-end justify-between gap-4">
            <h1 className="font-editorial text-4xl font-semibold sm:text-6xl">
              {acc.name}
            </h1>
            {acc.startingPriceCents != null && (
              <div className="border border-[#EA7D19]/60 bg-[#161412]/85 px-4 py-2.5 text-right backdrop-blur-xs">
                <p className="text-[10px] font-semibold tracking-[0.18em] text-[#EA7D19] uppercase">
                  Guide Rate
                </p>
                <p className="font-editorial text-2xl font-semibold text-white">
                  From {formatUsd(acc.startingPriceCents)}
                </p>
                <p className="text-[11px] text-[#FAF6EE]/80">
                  {acc.priceUnitLabel || "per night"}
                </p>
              </div>
            )}
          </div>
          {acc.tagline && (
            <p className="mt-2 max-w-2xl text-base text-[#FAF6EE]/90">
              {acc.tagline}
            </p>
          )}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="space-y-10 lg:col-span-8">
            {/* Key Location & Policy Summary */}
            <div className="grid gap-4 border border-[#E5DAC9] bg-[#FAF6EE] p-6 sm:grid-cols-3">
              <div>
                <p className="inline-flex items-center gap-1 text-[11px] font-semibold tracking-wider text-[#B4520B] uppercase">
                  <MapPin className="h-3.5 w-3.5" /> Location
                </p>
                <p className="mt-1 text-sm font-medium text-[#231F1C]">
                  {acc.locationLabel || acc.destination.name}
                </p>
              </div>
              <div>
                <p className="inline-flex items-center gap-1 text-[11px] font-semibold tracking-wider text-[#B4520B] uppercase">
                  <BedDouble className="h-3.5 w-3.5" /> Room Categories
                </p>
                <p className="mt-1 text-sm font-medium text-[#231F1C]">
                  {acc.rooms.length}{" "}
                  {acc.rooms.length === 1 ? "distinct category" : "distinct categories"}
                </p>
              </div>
              <div>
                <p className="inline-flex items-center gap-1 text-[11px] font-semibold tracking-wider text-[#B4520B] uppercase">
                  <Clock className="h-3.5 w-3.5" /> Check-In / Out
                </p>
                <p className="mt-1 text-sm font-medium text-[#231F1C]">
                  {acc.checkInOutPolicy || "Check-in 14:00 · Check-out 10:00"}
                </p>
              </div>
            </div>

            {/* Property Overview */}
            <div>
              <h2 className="font-editorial text-3xl font-semibold text-[#161412]">
                Property Overview
              </h2>
              <p className="mt-3 text-base leading-relaxed text-[#231F1C]">
                {acc.description}
              </p>
              {acc.priceGuideNote && (
                <p className="mt-3 border-l-2 border-[#D96B16] bg-[#FAF6EE] px-4 py-3 text-xs text-[#59524C]">
                  <strong className="text-[#161412]">Pricing Transparency:</strong>{" "}
                  {acc.priceGuideNote}
                </p>
              )}
            </div>

            {/* Distinct Room & Suite Categories */}
            {acc.rooms.length > 0 && (
              <div className="space-y-6">
                <div>
                  <p className="text-xs font-semibold tracking-[0.2em] text-[#B4520B] uppercase">
                    Rooms &amp; Suites
                  </p>
                  <h2 className="mt-1 font-editorial text-3xl font-semibold text-[#161412]">
                    Accommodation Categories
                  </h2>
                </div>

                <div className="space-y-6">
                  {acc.rooms.map((room) => (
                    <article
                      key={room.id}
                      className="overflow-hidden border border-[#E5DAC9] bg-[#FAF6EE]"
                    >
                      <div className="grid md:grid-cols-12">
                        <div className="relative aspect-[4/3] bg-[#161412] md:col-span-5 md:aspect-auto">
                          <Image
                            src={
                              room.featuredImage ||
                              acc.featuredImage ||
                              "/images/day-lodge-stillness.jpg"
                            }
                            alt={`${acc.name} — ${room.name}`}
                            fill
                            sizes="(max-width: 768px) 100vw, 40vw"
                            className="object-cover"
                          />
                        </div>
                        <div className="p-6 md:col-span-7">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            {room.categoryLabel && (
                              <span className="bg-[#161412] px-2.5 py-1 text-[10px] font-semibold tracking-[0.16em] text-[#EA7D19] uppercase">
                                {room.categoryLabel}
                              </span>
                            )}
                            <span className="inline-flex items-center gap-1 text-xs font-medium text-[#59524C]">
                              <Users className="h-3.5 w-3.5 text-[#B4520B]" />
                              Max {room.maxOccupancy}{" "}
                              {room.maxOccupancy === 1 ? "guest" : "guests"}
                            </span>
                          </div>
                          <h3 className="mt-2 font-editorial text-2xl font-semibold text-[#161412]">
                            {room.name}
                          </h3>
                          {room.priceCents != null && (
                            <p className="mt-1 inline-flex items-baseline gap-2 border border-[#D96B16]/40 bg-white px-2.5 py-1 text-xs">
                              <span className="font-semibold text-[#161412]">
                                From {formatUsd(room.priceCents)} / night
                              </span>
                              {room.indicativePriceNote && (
                                <span className="text-[11px] text-[#59524C]">
                                  · {room.indicativePriceNote}
                                </span>
                              )}
                            </p>
                          )}
                          <p className="mt-2 text-sm leading-relaxed text-[#59524C]">
                            {room.description}
                          </p>

                          <div className="mt-4 grid gap-2 border-y border-[#E5DAC9] py-3 text-xs sm:grid-cols-2">
                            <div>
                              <span className="font-semibold text-[#161412]">
                                Beds:{" "}
                              </span>
                              <span className="text-[#59524C]">
                                {room.bedConfiguration}
                              </span>
                            </div>
                            {room.occupancyNote && (
                              <div>
                                <span className="font-semibold text-[#161412]">
                                  Occupancy:{" "}
                                </span>
                                <span className="text-[#59524C]">
                                  {room.occupancyNote}
                                </span>
                              </div>
                            )}
                          </div>

                          {room.amenities.length > 0 && (
                            <ul className="mt-3 grid gap-1.5 text-xs text-[#231F1C] sm:grid-cols-2">
                              {room.amenities.map((am) => (
                                <li key={am} className="flex items-center gap-1.5">
                                  <Check className="h-3.5 w-3.5 shrink-0 text-[#D96B16]" />
                                  <span>{am}</span>
                                </li>
                              ))}
                            </ul>
                          )}

                          {room.galleryImages.length > 1 && (
                            <div className="mt-4 grid grid-cols-4 gap-2">
                              {room.galleryImages.slice(0, 4).map((imgUrl, idx) => (
                                <div
                                  key={`${room.id}-gal-${idx}`}
                                  className="relative aspect-[4/3] overflow-hidden border border-[#E5DAC9] bg-[#161412]"
                                >
                                  <Image
                                    src={imgUrl}
                                    alt={`${room.name} photo ${idx + 1}`}
                                    fill
                                    sizes="120px"
                                    className="object-cover"
                                  />
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            )}

            {/* Facilities & Dining */}
            <div className="grid gap-6 sm:grid-cols-2">
              {acc.facilities.length > 0 && (
                <div className="border border-[#E5DAC9] bg-[#FAF6EE] p-6">
                  <h3 className="font-editorial text-2xl font-semibold text-[#161412]">
                    Property Facilities
                  </h3>
                  <ul className="mt-3 space-y-2 text-sm text-[#231F1C]">
                    {acc.facilities.map((f) => (
                      <li key={f} className="flex items-start gap-2">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#D96B16]" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="space-y-6">
                {acc.diningSummary && (
                  <div className="border border-[#E5DAC9] bg-[#FAF6EE] p-6">
                    <h3 className="flex items-center gap-2 font-editorial text-2xl font-semibold text-[#161412]">
                      <Utensils className="h-4 w-4 text-[#B4520B]" />
                      <span>Dining &amp; Hospitality</span>
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#59524C]">
                      {acc.diningSummary}
                    </p>
                  </div>
                )}

                {acc.nearbyAttractions.length > 0 && (
                  <div className="border border-[#E5DAC9] bg-[#FAF6EE] p-6">
                    <h3 className="font-editorial text-2xl font-semibold text-[#161412]">
                      Nearby Attractions
                    </h3>
                    <ul className="mt-2 space-y-1.5 text-sm text-[#59524C]">
                      {acc.nearbyAttractions.map((n) => (
                        <li key={n} className="flex items-start gap-2">
                          <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#B4520B]" />
                          <span>{n}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>

            {/* Property Photo Strip */}
            {acc.galleryImages.length > 1 && (
              <div>
                <h2 className="font-editorial text-3xl font-semibold text-[#161412]">
                  Property Gallery
                </h2>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  {acc.galleryImages.map((imgUrl, idx) => (
                    <div
                      key={`${acc.slug}-img-${idx}`}
                      className="relative aspect-[16/10] overflow-hidden border border-[#E5DAC9] bg-[#161412]"
                    >
                      <Image
                        src={imgUrl}
                        alt={`${acc.name} gallery view ${idx + 1}`}
                        fill
                        sizes="(max-width: 768px) 100vw, 40vw"
                        className="object-cover"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Policies & Verification Note */}
            <div className="border border-[#E5DAC9] bg-[#FAF6EE] p-6 text-xs text-[#59524C]">
              <p className="flex items-center gap-1.5 font-semibold text-[#161412] uppercase">
                <ShieldCheck className="h-4 w-4 text-[#D96B16]" />
                <span>Booking &amp; Cancellation Policies</span>
              </p>
              <p className="mt-2">
                {acc.cancellationPolicy ||
                  "Cancellation terms depend on travel season and property booking rules, stated clearly on your written quotation."}
              </p>
              {acc.operatorName && (
                <p className="mt-2 text-[#7A542E]">
                  Property Source: {acc.operatorName} · Verification Status:{" "}
                  {acc.verificationStatus.replaceAll("_", " ")}
                </p>
              )}
            </div>
          </div>

          <div className="space-y-4 lg:col-span-4">
            {acc.startingPriceCents != null && (
              <div className="border border-[#E5DAC9] bg-[#FAF6EE] p-5">
                <p className="text-[11px] font-semibold tracking-[0.2em] text-[#B4520B] uppercase">
                  Indicative Nightly Rate
                </p>
                <p className="mt-1 font-editorial text-3xl font-semibold text-[#161412]">
                  From {formatUsd(acc.startingPriceCents)}
                </p>
                <p className="text-xs text-[#59524C]">
                  {acc.priceUnitLabel || "per night"}
                </p>
                {acc.priceGuideNote && (
                  <p className="mt-2 text-[11px] leading-relaxed text-[#59524C]">
                    {acc.priceGuideNote}
                  </p>
                )}
              </div>
            )}
            <AccommodationEnquiryPanel
              propertyName={acc.name}
              propertySlug={acc.slug}
              rooms={acc.rooms.map((r) => ({
                slug: r.slug,
                name: r.name,
                maxOccupancy: r.maxOccupancy,
              }))}
              selectedRoomSlug=""
            />
          </div>
        </div>

        {related.length > 0 && (
          <div className="mt-16 border-t border-[#E5DAC9] pt-14">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2 className="font-editorial text-3xl font-semibold text-[#161412]">
                Other Victoria Falls Stays
              </h2>
              <Link
                href="/accommodations"
                className="text-xs font-semibold tracking-wider text-[#B4520B] uppercase underline underline-offset-4"
              >
                View All {all.length} Properties →
              </Link>
            </div>
            <div className="mt-8 grid gap-6 md:grid-cols-3">
              {related.map((item) => (
                <AccommodationCard
                  key={item.id}
                  slug={item.slug}
                  name={item.name}
                  style={item.style}
                  tagline={item.tagline}
                  locationLabel={item.locationLabel}
                  starRatingLabel={item.starRatingLabel}
                  description={item.description}
                  startingPriceCents={item.startingPriceCents}
                  priceUnitLabel={item.priceUnitLabel}
                  priceGuideNote={item.priceGuideNote}
                  featuredImage={item.featuredImage}
                  amenities={item.amenities}
                  destinationName={item.destination.name}
                  roomCount={item._count.rooms}
                />
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

export default function AccommodationDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="p-16 text-center text-sm text-[#59524C]">
          Loading property details...
        </div>
      }
    >
      <AccommodationDetailContent params={params} />
    </Suspense>
  );
}
