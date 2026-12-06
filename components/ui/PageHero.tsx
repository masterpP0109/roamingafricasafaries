import type { ReactNode } from "react";
import Image from "@/components/ui/CmsImage";
import { Breadcrumbs, type BreadcrumbItem } from "@/components/ui/Breadcrumbs";

type PageHeroProps = {
  eyebrow: string;
  title: string;
  description?: string;
  image: string;
  imageAlt: string;
  size?: "default" | "compact";
  breadcrumbs?: BreadcrumbItem[];
  maxWidthClass?: string;
  action?: ReactNode;
};

export function PageHero({
  eyebrow,
  title,
  description,
  image,
  imageAlt,
  size = "default",
  breadcrumbs,
  maxWidthClass = "max-w-7xl",
  action,
}: PageHeroProps) {
  const heightClasses =
    size === "compact"
      ? "min-h-[40vh] sm:min-h-[44vh]"
      : "min-h-[54vh] sm:min-h-[58vh] lg:min-h-[62vh]";

  return (
    <section
      className={`relative flex ${heightClasses} items-end overflow-hidden border-b border-[#E5DAC9] bg-[#0F0D0C] text-[#F3ECE0]`}
    >
      <Image
        src={image}
        alt={imageAlt}
        fill
        priority
        sizes="100vw"
        className="object-cover object-center opacity-85"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-[#0F0D0C] via-[#0F0D0C]/55 to-[#0F0D0C]/25"
      />
      <div
        className={`relative z-10 mx-auto w-full ${maxWidthClass} px-4 pb-12 pt-28 sm:px-6 sm:pb-16 lg:px-8`}
      >
        {breadcrumbs && breadcrumbs.length > 0 && (
          <div className="mb-4">
            <Breadcrumbs tone="dark" items={breadcrumbs} />
          </div>
        )}
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold tracking-[0.26em] text-[#EA7D19] uppercase">
              {eyebrow}
            </p>
            <h1 className="mt-2 font-editorial text-4xl leading-[1.08] font-semibold text-[#F3ECE0] sm:text-5xl lg:text-6xl">
              {title}
            </h1>
            {description && (
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#F3ECE0]/90 sm:text-lg">
                {description}
              </p>
            )}
          </div>
          {action && <div className="shrink-0">{action}</div>}
        </div>
      </div>
    </section>
  );
}
