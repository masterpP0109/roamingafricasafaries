import Image from "next/image";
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
    <article className="group flex flex-col border border-[#E3DACB] bg-[#FAF8F3] transition-colors hover:border-[#967B52]">
      <div className="relative aspect-[16/10] overflow-hidden bg-[#23392B]/10">
        <Image
          src={featuredImage}
          alt={title}
          fill
          sizes="(max-width: 768px) 100vw, 50vw"
          className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
        <div className="absolute inset-x-0 top-0 flex items-center justify-between p-4">
          <span className="bg-[#23392B]/90 px-3 py-1 text-[11px] font-semibold tracking-[0.16em] text-[#D0B78B] uppercase">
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
        <p className="text-xs font-medium tracking-[0.18em] text-[#967B52] uppercase">
          {destinations.join(" · ")}
        </p>

        <h3 className="mt-2 font-editorial text-3xl font-semibold text-[#23392B]">
          <Link href={`/safaris/${slug}`} className="hover:text-[#967B52]">
            {title}
          </Link>
        </h3>
        <p className="mt-2 text-sm text-[#5A6058]">{subtitle}</p>

        <div className="mt-4 flex flex-wrap gap-4 text-xs text-[#5A6058]">
          <span className="inline-flex items-center gap-1.5">
            <Compass className="h-3.5 w-3.5 text-[#967B52]" />
            {travelStyle}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5 text-[#967B52]" />
            Year-round departures
          </span>
        </div>

        <ul className="mt-5 space-y-1.5 border-t border-[#E3DACB] pt-4 text-sm text-[#222622]">
          {highlights.slice(0, 3).map((item) => (
            <li key={item} className="flex items-start gap-2">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 bg-[#967B52]" />
              <span>{item}</span>
            </li>
          ))}
        </ul>

        <div className="mt-auto flex flex-wrap items-end justify-between gap-4 border-t border-[#E3DACB] pt-5">
          <div>
            <p className="text-[11px] tracking-wider text-[#5A6058] uppercase">
              {isIndicativeOnly ? "Indicative activity baseline" : "From"}
            </p>
            <p className="font-editorial text-2xl font-semibold text-[#23392B]">
              {formatUsd(indicativePriceCents)}
            </p>
          </div>
          <Link
            href={`/safaris/${slug}`}
            className="bg-[#23392B] px-5 py-2.5 text-xs font-semibold tracking-wider text-[#F4F0E7] uppercase transition-colors hover:bg-[#18281E]"
          >
            Explore Journey
          </Link>
        </div>
      </div>
    </article>
  );
}
