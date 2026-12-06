import Image from "@/components/ui/CmsImage";
import { BRAND } from "@/lib/brand";

export function BrandMark({
  variant = "light",
  size = "sm",
  showSubline = true,
  showText = true,
}: {
  variant?: "light" | "dark";
  size?: "sm" | "md" | "lg" | "xl";
  showSubline?: boolean;
  showText?: boolean;
}) {
  const isXl = size === "xl";
  const dim = size === "lg" ? 54 : size === "md" ? 44 : 38;
  const titleClass =
    size === "lg"
      ? "text-2xl sm:text-3xl"
      : size === "md"
        ? "text-xl sm:text-2xl"
        : "text-lg sm:text-xl";

  const frameClass =
    !showText && variant === "light"
      ? ""
      : `rounded-sm border ${
          variant === "dark"
            ? "border-[#EA7D19]/40 bg-[#FAF6EE]"
            : "border-[#E5DAC9] bg-[#FAF6EE]"
        }`;

  return (
    <span className="inline-flex items-center gap-3">
      <span
        className={`relative shrink-0 overflow-hidden ${frameClass} ${
          isXl ? "h-[72px] w-[72px] sm:h-[96px] sm:w-[96px]" : ""
        }`}
        style={isXl ? undefined : { width: dim, height: dim }}
      >
        <Image
          src={BRAND.logoPath}
          alt={
            showText
              ? "Roaming Africa Safaris official emblem"
              : "Roaming Africa Safaris"
          }
          fill
          sizes={isXl ? "(min-width: 640px) 96px, 72px" : `${dim}px`}
          className={showText ? "object-cover" : "object-contain"}
          preload={size === "sm" || size === "xl"}
        />
      </span>
      {showText && (
        <span className="flex flex-col leading-none">
          <span
            className={`font-editorial font-semibold tracking-[0.12em] uppercase ${titleClass} ${
              variant === "dark" ? "text-[#FAF6EE]" : "text-[#161412]"
            }`}
          >
            Roaming Africa
          </span>
          {showSubline && (
            <span
              className={`mt-1 text-[10px] font-semibold tracking-[0.26em] uppercase ${
                variant === "dark" ? "text-[#EA7D19]" : "text-[#B4520B]"
              }`}
            >
              Safaris · Victoria Falls
            </span>
          )}
        </span>
      )}
    </span>
  );
}
