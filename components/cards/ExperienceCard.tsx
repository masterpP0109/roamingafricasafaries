import Image from "@/components/ui/CmsImage";
import Link from "next/link";
import { Clock, MapPin, Users } from "lucide-react";
import {
  formatExperiencePriceDisplay,
  formatPricingUnitLabel,
} from "@/lib/money";
import { SaveButton } from "@/components/saved/SavedProvider";

export type ExperienceCardProps = {
  slug: string;
  title: string;
  subtitle: string;
  category: "AIR" | "LAND" | "WATER";
  destinationName: string;
  durationLabel: string;
  priceCents: number | null;
  approvedSellingPriceCents?: number | null;
  priceDisplayMode?: "FIXED" | "FROM" | "RANGE" | "ON_REQUEST";
  priceRangeMaxCents?: number | null;
  pricingModel?: "PER_PERSON" | "PER_GROUP" | "PER_VEHICLE" | "PER_BOAT";
  statutoryFeeCents?: number;
  compulsoryFeesConfirmed?: boolean;
  promoPriceCents?: number | null;
  promoValidFrom?: Date | string | null;
  promoValidTo?: Date | string | null;
  referenceIso?: string | null;
  shortDescription: string;
  featuredImage: string;
  minAge?: number;
  bookingMode?: "ASSISTED" | "INSTANT";
};

export function ExperienceCard({
  slug,
  title,
  category,
  destinationName,
  durationLabel,
  priceCents,
  approvedSellingPriceCents,
  priceDisplayMode,
  priceRangeMaxCents,
  pricingModel,
  statutoryFeeCents,
  compulsoryFeesConfirmed,
  promoPriceCents,
  promoValidFrom,
  promoValidTo,
  referenceIso,
  shortDescription,
  featuredImage,
  minAge = 0,
  bookingMode = "ASSISTED",
}: ExperienceCardProps) {
  const display = formatExperiencePriceDisplay({
    priceCents,
    approvedSellingPriceCents,
    priceDisplayMode,
    priceRangeMaxCents,
    pricingModel,
    statutoryFeeCents,
    compulsoryFeesConfirmed,
    promoPriceCents,
    promoValidFrom,
    promoValidTo,
  }, referenceIso);

  const unitText = display.isOnRequest
    ? bookingMode === "INSTANT"
      ? "Quoted per group"
      : "Custom quotation"
    : formatPricingUnitLabel(pricingModel);

  return (
    <article className="group flex flex-col border border-[#E5DAC9] bg-[#FAF6EE] transition-colors hover:border-[#B4520B]">
      <div className="relative aspect-[4/3] overflow-hidden bg-[#161412]/10">
        <Image
          src={featuredImage}
          alt={`${title} in ${destinationName}`}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
        <div className="absolute inset-x-0 top-0 flex items-center justify-between p-3">
          <span className="bg-[#161412]/90 px-2.5 py-1 text-[10px] font-semibold tracking-[0.18em] text-[#F3ECE0] uppercase">
            {category}
          </span>
          <SaveButton
            compact
            item={{
              type: "experience",
              slug,
              title,
              subtitle: destinationName,
              image: featuredImage,
              priceCents: display.displayedAdultTotalCents,
            }}
          />
        </div>
      </div>

      <div className="flex flex-1 flex-col p-6">
        <div className="mb-2 flex items-center gap-2 text-xs text-[#B4520B]">
          <MapPin className="h-3.5 w-3.5" />
          <span className="font-medium tracking-wider uppercase">{destinationName}</span>
        </div>

        <h3 className="font-editorial text-2xl font-semibold text-[#161412]">
          <Link href={`/experiences/${slug}`} className="hover:text-[#B4520B]">
            {title}
          </Link>
        </h3>

        <p className="mt-2 line-clamp-2 text-sm text-[#59524C]">{shortDescription}</p>

        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#59524C]">
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5 text-[#B4520B]" />
            {durationLabel}
          </span>
          {minAge > 0 && (
            <span className="inline-flex items-center gap-1">
              <Users className="h-3.5 w-3.5 text-[#B4520B]" />
              Ages {minAge}+
            </span>
          )}
        </div>

        <div className="mt-auto flex items-end justify-between gap-2 border-t border-[#E5DAC9] pt-4">
          <div className="min-w-0">
            <p className="text-[11px] tracking-wider text-[#59524C] uppercase">
              {unitText}
            </p>
            <p className="font-editorial text-2xl font-semibold text-[#161412]">
              {display.compactAmount}
            </p>
            {display.promoBadge && (
              <p className="mt-0.5 text-[10px] font-semibold text-[#B4520B]">
                {display.promoBadge}
              </p>
            )}
            {display.sublabel && (
              <p className="mt-0.5 text-[10px] text-[#59524C]">{display.sublabel}</p>
            )}
          </div>
          <Link
            href={`/experiences/${slug}`}
            className="shrink-0 border border-[#161412] px-4 py-2 text-xs font-semibold tracking-wider text-[#161412] uppercase transition-colors hover:bg-[#161412] hover:text-[#F3ECE0]"
          >
            Explore Experience
          </Link>
        </div>
      </div>
    </article>
  );
}
