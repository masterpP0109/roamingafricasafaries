import Image from "next/image";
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
    <article className="group flex flex-col border border-[#E3DACB] bg-[#FAF8F3] transition-colors hover:border-[#967B52]">
      <div className="relative aspect-[4/3] overflow-hidden bg-[#23392B]/10">
        <Image
          src={featuredImage}
          alt={`${name}, ${country}`}
          fill
          sizes="(max-width: 768px) 100vw, 33vw"
          className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
        <span className="absolute left-4 top-4 bg-[#23392B]/90 px-3 py-1 text-[10px] font-semibold tracking-[0.2em] text-[#D0B78B] uppercase">
          {country}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-6">
        <h3 className="font-editorial text-3xl font-semibold text-[#23392B]">
          <Link href={`/destinations/${slug}`} className="hover:text-[#967B52]">
            {name}
          </Link>
        </h3>
        <p className="mt-1 text-xs font-medium tracking-wider text-[#967B52] uppercase">
          {subtitle}
        </p>
        <p className="mt-3 text-sm leading-relaxed text-[#5A6058]">
          {shortDescription}
        </p>
        <div className="mt-auto flex items-center justify-between border-t border-[#E3DACB] pt-4 text-xs">
          <span className="text-[#5A6058]">
            {experienceCount} curated {experienceCount === 1 ? "experience" : "experiences"}
          </span>
          <Link
            href={`/destinations/${slug}`}
            className="inline-flex items-center gap-1.5 font-semibold tracking-wider text-[#23392B] uppercase hover:text-[#967B52]"
          >
            <span>Discover</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}
