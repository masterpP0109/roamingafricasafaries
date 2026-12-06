import Image from "@/components/ui/CmsImage";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export type DestinationCardProps = {
  slug: string;
  name: string;
  country: string;
  subtitle: string;
  shortDescription: string;
  featuredImage: string;
  experienceCount: number;
};

export function DestinationCard({
  slug,
  name,
  country,
  subtitle,
  shortDescription,
  featuredImage,
  experienceCount,
}: DestinationCardProps) {
  return (
    <article className="group flex flex-col border border-[#E5DAC9] bg-[#FAF6EE] transition-colors hover:border-[#B4520B]">
      <div className="relative aspect-[4/3] overflow-hidden bg-[#161412]/10">
        <Image
          src={featuredImage}
          alt={`${name}, ${country}`}
          fill
          sizes="(max-width: 768px) 100vw, 33vw"
          className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
        <span className="absolute left-4 top-4 bg-[#161412]/90 px-3 py-1 text-[10px] font-semibold tracking-[0.2em] text-[#EA7D19] uppercase">
          {country}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-6">
        <h3 className="font-editorial text-3xl font-semibold text-[#161412]">
          <Link href={`/destinations/${slug}`} className="hover:text-[#B4520B]">
            {name}
          </Link>
        </h3>
        <p className="mt-1 text-xs font-medium tracking-wider text-[#B4520B] uppercase">
          {subtitle}
        </p>
        <p className="mt-3 text-sm leading-relaxed text-[#59524C]">
          {shortDescription}
        </p>
        <div className="mt-auto flex items-center justify-between border-t border-[#E5DAC9] pt-4 text-xs">
          <span className="text-[#59524C]">
            {experienceCount} curated {experienceCount === 1 ? "experience" : "experiences"}
          </span>
          <Link
            href={`/destinations/${slug}`}
            className="inline-flex items-center gap-1.5 font-semibold tracking-wider text-[#161412] uppercase hover:text-[#B4520B]"
          >
            <span>Discover</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}
