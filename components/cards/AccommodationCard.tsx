import Image from "@/components/ui/CmsImage";
import Link from "next/link";
import { ArrowRight, BedDouble, MapPin } from "lucide-react";
import { formatUsd } from "@/lib/money";

export type AccommodationCardProps = {
  slug: string;
  name: string;
  style: string;
  tagline: string | null;
  locationLabel: string | null;
  starRatingLabel: string | null;
  description: string;
  startingPriceCents?: number | null;
  priceUnitLabel?: string | null;
  priceGuideNote?: string | null;
  featuredImage: string | null;
  amenities: string[];
  destinationName: string;
  roomCount: number;
};

export function AccommodationCard({
  slug,
  name,
  style,
  tagline,
  locationLabel,
  starRatingLabel,
  description,
  startingPriceCents,
  priceUnitLabel,
  featuredImage,
  amenities,
  destinationName,
  roomCount,
}: AccommodationCardProps) {
  return (
    <article className="group flex flex-col border border-[#E5DAC9] bg-[#FAF6EE] transition-colors hover:border-[#D96B16]">
      <div className="relative aspect-[4/3] overflow-hidden bg-[#161412]">
        <Image
          src={featuredImage || "/images/day-lodge-stillness.jpg"}
          alt={`${name} — ${locationLabel || destinationName}`}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
        <div className="absolute inset-x-0 top-0 flex items-center justify-between gap-2 p-3">
          <span className="bg-[#161412]/90 px-2.5 py-1 text-[10px] font-semibold tracking-[0.18em] text-[#EA7D19] uppercase">
            {starRatingLabel || style}
          </span>
          <span className="bg-[#FAF6EE]/95 px-2.5 py-1 text-[10px] font-semibold tracking-wider text-[#161412] uppercase">
            {roomCount} {roomCount === 1 ? "Room Type" : "Room Types"}
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-6">
        <div className="mb-1.5 flex items-center gap-1.5 text-xs text-[#B4520B]">
          <MapPin className="h-3.5 w-3.5 shrink-0" />
          <span className="line-clamp-1 font-medium">
            {locationLabel || destinationName}
          </span>
        </div>

        <h3 className="font-editorial text-2xl font-semibold text-[#161412]">
          <Link href={`/accommodations/${slug}`} className="hover:text-[#B4520B]">
            {name}
          </Link>
        </h3>

        {tagline && (
          <p className="mt-1 text-xs font-medium text-[#7A542E]">{tagline}</p>
        )}

        <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-[#59524C]">
          {description}
        </p>

        {amenities.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {amenities.slice(0, 4).map((a) => (
              <span
                key={a}
                className="border border-[#E5DAC9] bg-white px-2 py-0.5 text-[11px] text-[#59524C]"
              >
                {a}
              </span>
            ))}
          </div>
        )}

        <div className="mt-auto flex items-center justify-between gap-3 border-t border-[#E5DAC9] pt-4">
          {startingPriceCents != null ? (
            <div>
              <p className="font-editorial text-xl font-semibold text-[#161412]">
                From {formatUsd(startingPriceCents)}
              </p>
              <p className="text-[11px] text-[#59524C]">
                {priceUnitLabel || "per night"}
              </p>
            </div>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-xs text-[#59524C]">
              <BedDouble className="h-3.5 w-3.5 text-[#B4520B]" />
              Rates on request
            </span>
          )}
          <Link
            href={`/accommodations/${slug}`}
            className="inline-flex shrink-0 items-center gap-1.5 border border-[#161412] px-4 py-2 text-xs font-semibold tracking-wider text-[#161412] uppercase transition-colors hover:bg-[#161412] hover:text-[#FAF6EE]"
          >
            <span>Explore Stay</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}
