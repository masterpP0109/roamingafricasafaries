import Image from "@/components/ui/CmsImage";
import Link from "next/link";
import { Calendar, Compass } from "lucide-react";
import { formatUsd } from "@/lib/money";
import { SaveButton } from "@/components/saved/SavedProvider";

export type JourneyCardProps = {
  slug: string;
  title: string;
  subtitle: string;
  durationDays: number;
  durationNights: number;
  travelStyle: string;
  destinations: string[];
  highlights: string[];
  indicativePriceCents: number | null;
  featuredImage: string;
  isIndicativeOnly?: boolean;
};

export function JourneyCard({
  slug,
  title,
  subtitle,
  durationDays,
  durationNights,
  travelStyle,
  destinations,
  highlights,
  indicativePriceCents,
  featuredImage,
  isIndicativeOnly = true,
}: JourneyCardProps) {
  return (
    <article className="group flex flex-col border border-[#E5DAC9] bg-[#FAF6EE] transition-colors hover:border-[#B4520B]">
      <div className="relative aspect-[16/10] overflow-hidden bg-[#161412]/10">
        <Image
          src={featuredImage}
          alt={title}
          fill
          sizes="(max-width: 768px) 100vw, 50vw"
          className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
        <div className="absolute inset-x-0 top-0 flex items-center justify-between p-4">
          <span className="bg-[#161412]/90 px-3 py-1 text-[11px] font-semibold tracking-[0.16em] text-[#EA7D19] uppercase">
            {durationDays} Days · {durationNights} Nights
          </span>
          <SaveButton
            compact
            item={{
              type: "journey",
              slug,
              title,
              subtitle: destinations.join(" · "),
              image: featuredImage,
              priceCents: indicativePriceCents,
            }}
          />
        </div>
      </div>

      <div className="flex flex-1 flex-col p-7">
        <p className="text-xs font-medium tracking-[0.18em] text-[#B4520B] uppercase">
          {destinations.join(" · ")}
        </p>

        <h3 className="mt-2 font-editorial text-3xl font-semibold text-[#161412]">
          <Link href={`/safaris/${slug}`} className="hover:text-[#B4520B]">
            {title}
          </Link>
        </h3>
        <p className="mt-2 text-sm text-[#59524C]">{subtitle}</p>

        <div className="mt-4 flex flex-wrap gap-4 text-xs text-[#59524C]">
          <span className="inline-flex items-center gap-1.5">
            <Compass className="h-3.5 w-3.5 text-[#B4520B]" />
            {travelStyle}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5 text-[#B4520B]" />
            Year-round departures
          </span>
        </div>

        <ul className="mt-5 space-y-1.5 border-t border-[#E5DAC9] pt-4 text-sm text-[#231F1C]">
          {highlights.slice(0, 3).map((item) => (
            <li key={item} className="flex items-start gap-2">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 bg-[#B4520B]" />
              <span>{item}</span>
            </li>
          ))}
        </ul>

        <div className="mt-auto flex flex-wrap items-end justify-between gap-4 border-t border-[#E5DAC9] pt-5">
          <div>
            <p className="text-[11px] tracking-wider text-[#59524C] uppercase">
              {isIndicativeOnly ? "Activity package price" : "From"}
            </p>
            <p className="font-editorial text-2xl font-semibold text-[#161412]">
              {formatUsd(indicativePriceCents)}
            </p>
            {isIndicativeOnly && (
              <p className="text-[11px] text-[#59524C]">
                Excludes accommodation &amp; park fees
              </p>
            )}
          </div>
          <Link
            href={`/safaris/${slug}`}
            className="bg-[#161412] px-5 py-2.5 text-xs font-semibold tracking-wider text-[#F3ECE0] uppercase transition-colors hover:bg-[#0F0D0C]"
          >
            Explore Journey
          </Link>
        </div>
      </div>
    </article>
  );
}
