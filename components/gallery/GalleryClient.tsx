"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Expand,
  Filter,
  X,
} from "lucide-react";

export type GalleryItemDTO = {
  id: string;
  url: string;
  title: string | null;
  altText: string;
  caption: string | null;
  category: string | null;
  mediaType: string;
  destinationSlug: string | null;
  experienceSlug: string | null;
  accommodationSlug: string | null;
  isFeatured: boolean;
};

export type DestinationOption = {
  slug: string;
  name: string;
  country: string;
};

export function GalleryClient({
  items,
  destinations,
}: {
  items: GalleryItemDTO[];
  destinations: DestinationOption[];
}) {
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");
  const [selectedDestination, setSelectedDestination] = useState<string>("ALL");
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const touchStartX = useRef<number | null>(null);

  // Only show categories that have >= 1 item
  const categories = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of items) {
      const cat = item.category?.trim();
      if (cat) counts.set(cat, (counts.get(cat) || 0) + 1);
    }
    return Array.from(counts.entries()).map(([name, count]) => ({ name, count }));
  }, [items]);

  const populatedDestinations = useMemo(() => {
    const slugs = new Set(
      items.map((i) => i.destinationSlug).filter(Boolean) as string[]
    );
    return destinations.filter((d) => slugs.has(d.slug));
  }, [items, destinations]);

  const filtered = useMemo(() => {
    return items.filter((item) => {
      if (selectedCategory !== "ALL" && item.category !== selectedCategory) {
        return false;
      }
      if (
        selectedDestination !== "ALL" &&
        item.destinationSlug !== selectedDestination
      ) {
        return false;
      }
      return true;
    });
  }, [items, selectedCategory, selectedDestination]);

  const activeItem =
    lightboxIndex !== null && filtered[lightboxIndex]
      ? filtered[lightboxIndex]
      : null;

  const closeLightbox = useCallback(() => setLightboxIndex(null), []);

  const showPrev = useCallback(() => {
    setLightboxIndex((prev) => {
      if (prev === null || filtered.length === 0) return null;
      return (prev - 1 + filtered.length) % filtered.length;
    });
  }, [filtered.length]);

  const showNext = useCallback(() => {
    setLightboxIndex((prev) => {
      if (prev === null || filtered.length === 0) return null;
      return (prev + 1) % filtered.length;
    });
  }, [filtered.length]);

  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeLightbox();
      else if (e.key === "ArrowLeft") showPrev();
      else if (e.key === "ArrowRight") showNext();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxIndex, closeLightbox, showPrev, showNext]);

  function getContextLink(item: GalleryItemDTO): { href: string; label: string } | null {
    if (item.accommodationSlug) {
      return {
        href: `/accommodations/${item.accommodationSlug}`,
        label: "View Accommodation",
      };
    }
    if (item.experienceSlug) {
      return {
        href: `/experiences/${item.experienceSlug}`,
        label: "View Experience",
      };
    }
    if (item.destinationSlug) {
      return {
        href: `/destinations/${item.destinationSlug}`,
        label: "Explore Destination",
      };
    }
    return null;
  }

  return (
    <div className="space-y-8">
      {/* Filters Bar */}
      <div className="space-y-4 border border-[#E5DAC9] bg-[#FAF6EE] p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-semibold tracking-[0.2em] text-[#B4520B] uppercase">
            <Filter className="h-3.5 w-3.5" />
            <span>Filter Gallery ({filtered.length} moments)</span>
          </div>
          {(selectedCategory !== "ALL" || selectedDestination !== "ALL") && (
            <button
              type="button"
              onClick={() => {
                setSelectedCategory("ALL");
                setSelectedDestination("ALL");
                setLightboxIndex(null);
              }}
              className="text-xs font-semibold text-[#161412] underline underline-offset-4 hover:text-[#B4520B]"
            >
              Reset filters
            </button>
          )}
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by category">
          <button
            type="button"
            onClick={() => {
              setSelectedCategory("ALL");
              setLightboxIndex(null);
            }}
            className={`px-3.5 py-1.5 text-xs font-semibold tracking-wider uppercase transition-colors ${
              selectedCategory === "ALL"
                ? "bg-[#161412] text-[#FAF6EE]"
                : "border border-[#E5DAC9] bg-white text-[#231F1C] hover:border-[#D96B16]"
            }`}
          >
            All ({items.length})
          </button>
          {categories.map((cat) => (
            <button
              key={cat.name}
              type="button"
              onClick={() => {
                setSelectedCategory(cat.name);
                setLightboxIndex(null);
              }}
              className={`px-3.5 py-1.5 text-xs font-semibold tracking-wider uppercase transition-colors ${
                selectedCategory === cat.name
                  ? "bg-[#D96B16] text-white"
                  : "border border-[#E5DAC9] bg-white text-[#231F1C] hover:border-[#D96B16]"
              }`}
            >
              {cat.name} ({cat.count})
            </button>
          ))}
        </div>

        {/* Destination Pills */}
        {populatedDestinations.length > 0 && (
          <div
            className="flex flex-wrap items-center gap-2 border-t border-[#E5DAC9] pt-3"
            role="group"
            aria-label="Filter by destination"
          >
            <span className="text-[11px] font-semibold tracking-wider text-[#59524C] uppercase">
              Destination:
            </span>
            <button
              type="button"
              onClick={() => {
                setSelectedDestination("ALL");
                setLightboxIndex(null);
              }}
              className={`px-3 py-1 text-xs font-medium transition-colors ${
                selectedDestination === "ALL"
                  ? "bg-[#161412] text-[#FAF6EE]"
                  : "border border-[#E5DAC9] bg-white text-[#59524C] hover:text-[#161412]"
              }`}
            >
              All Destinations
            </button>
            {populatedDestinations.map((d) => (
              <button
                key={d.slug}
                type="button"
                onClick={() => {
                  setSelectedDestination(d.slug);
                  setLightboxIndex(null);
                }}
                className={`px-3 py-1 text-xs font-medium transition-colors ${
                  selectedDestination === d.slug
                    ? "bg-[#161412] text-[#FAF6EE]"
                    : "border border-[#E5DAC9] bg-white text-[#59524C] hover:text-[#161412]"
                }`}
              >
                {d.name} ({d.country})
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Responsive Masonry Grid */}
      {filtered.length === 0 ? (
        <div className="border border-[#E5DAC9] bg-[#FAF6EE] p-12 text-center">
          <p className="font-editorial text-2xl font-semibold text-[#161412]">
            No photographs match this filter combination.
          </p>
          <p className="mt-2 text-sm text-[#59524C]">
            Clear your selected category or destination filter to browse all curated imagery.
          </p>
        </div>
      ) : (
        <div className="columns-1 gap-5 space-y-5 sm:columns-2 lg:columns-3">
          {filtered.map((item, idx) => {
            const contextLink = getContextLink(item);
            return (
              <figure
                key={item.id}
                className="group break-inside-avoid overflow-hidden border border-[#E5DAC9] bg-[#FAF6EE] transition-colors hover:border-[#D96B16]"
              >
                <button
                  type="button"
                  onClick={() => setLightboxIndex(idx)}
                  aria-label={`Open full view: ${item.title || item.altText}`}
                  className="relative block w-full overflow-hidden bg-[#161412] text-left"
                >
                  <Image
                    src={item.url}
                    alt={item.altText}
                    width={960}
                    height={720}
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="h-auto w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    loading={idx < 6 ? "eager" : "lazy"}
                  />
                  <span className="absolute right-3 top-3 inline-flex h-8 w-8 items-center justify-center bg-[#161412]/80 text-[#FAF6EE] opacity-90 transition-colors group-hover:bg-[#D96B16]">
                    <Expand className="h-4 w-4" />
                  </span>
                  {item.category && (
                    <span className="absolute left-3 top-3 bg-[#161412]/85 px-2.5 py-1 text-[10px] font-semibold tracking-[0.18em] text-[#EA7D19] uppercase">
                      {item.category}
                    </span>
                  )}
                </button>
                <figcaption className="p-4">
                  {item.title && (
                    <h2 className="font-editorial text-xl font-semibold text-[#161412]">
                      {item.title}
                    </h2>
                  )}
                  {item.caption && (
                    <p className="mt-1 text-xs leading-relaxed text-[#59524C]">
                      {item.caption}
                    </p>
                  )}
                  {contextLink && (
                    <Link
                      href={contextLink.href}
                      className="mt-3 inline-flex items-center gap-1 text-[11px] font-semibold tracking-wider text-[#B4520B] uppercase hover:text-[#161412]"
                    >
                      <span>{contextLink.label}</span>
                      <ArrowRight className="h-3 w-3" />
                    </Link>
                  )}
                </figcaption>
              </figure>
            );
          })}
        </div>
      )}

      {/* Accessible Fullscreen Lightbox */}
      {activeItem && lightboxIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.title || activeItem.altText}
          className="fixed inset-0 z-50 flex flex-col justify-between bg-[#0F0D0C]/95 p-4 text-[#FAF6EE] sm:p-6"
          onTouchStart={(e) => {
            touchStartX.current = e.changedTouches[0]?.clientX ?? null;
          }}
          onTouchEnd={(e) => {
            if (touchStartX.current === null) return;
            const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
            const delta = endX - touchStartX.current;
            if (delta > 45) showPrev();
            else if (delta < -45) showNext();
            touchStartX.current = null;
          }}
        >
          <div className="flex items-center justify-between gap-4">
            <div className="text-xs text-[#EA7D19]">
              <span className="font-semibold uppercase tracking-wider">
                {activeItem.category || "Gallery"}
              </span>
              <span className="mx-2 text-[#FAF6EE]/40">·</span>
              <span className="text-[#FAF6EE]/80">
                {lightboxIndex + 1} / {filtered.length}
              </span>
            </div>
            <button
              type="button"
              onClick={closeLightbox}
              aria-label="Close gallery lightbox"
              className="inline-flex h-10 w-10 items-center justify-center border border-[#FAF6EE]/30 bg-[#161412] text-[#FAF6EE] hover:border-[#EA7D19] hover:text-[#EA7D19]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="relative mx-auto flex min-h-0 w-full max-w-6xl flex-1 items-center justify-center py-4">
            <button
              type="button"
              onClick={showPrev}
              aria-label="Previous photograph"
              className="absolute left-0 z-10 inline-flex h-11 w-11 items-center justify-center border border-[#FAF6EE]/30 bg-[#161412]/80 text-[#FAF6EE] hover:border-[#EA7D19] hover:text-[#EA7D19] sm:left-2"
            >
              <ChevronLeft className="h-6 w-6" />
            </button>

            <div className="relative h-full max-h-[72vh] w-full">
              <Image
                src={activeItem.url}
                alt={activeItem.altText}
                fill
                sizes="100vw"
                className="object-contain"
                priority
              />
            </div>

            <button
              type="button"
              onClick={showNext}
              aria-label="Next photograph"
              className="absolute right-0 z-10 inline-flex h-11 w-11 items-center justify-center border border-[#FAF6EE]/30 bg-[#161412]/80 text-[#FAF6EE] hover:border-[#EA7D19] hover:text-[#EA7D19] sm:right-2"
            >
              <ChevronRight className="h-6 w-6" />
            </button>
          </div>

          <div className="mx-auto flex w-full max-w-4xl flex-wrap items-center justify-between gap-4 border-t border-[#FAF6EE]/15 pt-4">
            <div>
              {activeItem.title && (
                <p className="font-editorial text-2xl font-semibold text-[#FAF6EE]">
                  {activeItem.title}
                </p>
              )}
              <p className="mt-1 text-xs text-[#FAF6EE]/80">
                {activeItem.caption || activeItem.altText}
              </p>
            </div>
            {(() => {
              const ctx = getContextLink(activeItem);
              if (!ctx) return null;
              return (
                <Link
                  href={ctx.href}
                  onClick={closeLightbox}
                  className="inline-flex items-center gap-2 bg-[#D96B16] px-4 py-2.5 text-xs font-semibold tracking-wider text-white uppercase hover:bg-[#B4520B]"
                >
                  <span>{ctx.label}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              );
            })()}
          </div>
        </div>
      )}
    </div>
  );
}
