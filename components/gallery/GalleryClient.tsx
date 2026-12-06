"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Expand,
  Film,
  Filter,
  Play,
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
  const videoItems = useMemo(
    () => items.filter((item) => item.mediaType.toUpperCase() === "VIDEO"),
    [items]
  );

  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");
  const [selectedDestination, setSelectedDestination] = useState<string>("ALL");
  const [lightboxItemId, setLightboxItemId] = useState<string | null>(null);
  const touchStartX = useRef<number | null>(null);

  const categories = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of videoItems) {
      const cat = item.category?.trim();
      if (cat) counts.set(cat, (counts.get(cat) || 0) + 1);
    }
    return Array.from(counts.entries()).map(([name, count]) => ({ name, count }));
  }, [videoItems]);

  const populatedDestinations = useMemo(() => {
    const slugs = new Set(
      videoItems.map((i) => i.destinationSlug).filter(Boolean) as string[]
    );
    return destinations.filter((d) => slugs.has(d.slug));
  }, [videoItems, destinations]);

  const filtered = useMemo(() => {
    return videoItems.filter((item) => {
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
  }, [videoItems, selectedCategory, selectedDestination]);

  const lightboxIndex = useMemo(() => {
    if (!lightboxItemId) return null;
    const idx = filtered.findIndex((i) => i.id === lightboxItemId);
    return idx !== -1 ? idx : null;
  }, [lightboxItemId, filtered]);

  const activeItem =
    lightboxIndex !== null && filtered[lightboxIndex]
      ? filtered[lightboxIndex]
      : null;

  const closeLightbox = useCallback(() => setLightboxItemId(null), []);

  const showPrev = useCallback(() => {
    setLightboxItemId((currentId) => {
      if (!currentId || filtered.length === 0) return null;
      const idx = filtered.findIndex((i) => i.id === currentId);
      if (idx === -1) return null;
      const nextIdx = (idx - 1 + filtered.length) % filtered.length;
      return filtered[nextIdx]?.id ?? null;
    });
  }, [filtered]);

  const showNext = useCallback(() => {
    setLightboxItemId((currentId) => {
      if (!currentId || filtered.length === 0) return null;
      const idx = filtered.findIndex((i) => i.id === currentId);
      if (idx === -1) return null;
      const nextIdx = (idx + 1) % filtered.length;
      return filtered[nextIdx]?.id ?? null;
    });
  }, [filtered]);

  useEffect(() => {
    if (!lightboxItemId) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeLightbox();
      else if (e.key === "ArrowLeft") showPrev();
      else if (e.key === "ArrowRight") showNext();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxItemId, closeLightbox, showPrev, showNext]);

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
      {/* Video Filters Bar */}
      <div className="space-y-4 border border-[#E5DAC9] bg-[#FAF6EE] p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-semibold tracking-[0.2em] text-[#B4520B] uppercase">
            <Filter className="h-3.5 w-3.5" />
            <span>Safari Video Gallery ({filtered.length} videos)</span>
          </div>
          {(selectedCategory !== "ALL" || selectedDestination !== "ALL") && (
            <button
              type="button"
              onClick={() => {
                setSelectedCategory("ALL");
                setSelectedDestination("ALL");
                setLightboxItemId(null);
              }}
              className="text-xs font-semibold text-[#161412] underline underline-offset-4 hover:text-[#B4520B]"
            >
              Reset filters
            </button>
          )}
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter videos by category">
          <button
            type="button"
            onClick={() => {
              setSelectedCategory("ALL");
              setLightboxItemId(null);
            }}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold tracking-wider uppercase transition-colors ${
              selectedCategory === "ALL"
                ? "bg-[#161412] text-[#FAF6EE]"
                : "border border-[#E5DAC9] bg-white text-[#231F1C] hover:border-[#D96B16]"
            }`}
          >
            <Film className="h-3.5 w-3.5" />
            <span>All Videos ({videoItems.length})</span>
          </button>
          {categories.map((cat) => (
            <button
              key={cat.name}
              type="button"
              onClick={() => {
                setSelectedCategory(cat.name);
                setLightboxItemId(null);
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
            aria-label="Filter videos by destination"
          >
            <span className="text-[11px] font-semibold tracking-wider text-[#59524C] uppercase">
              Destination:
            </span>
            <button
              type="button"
              onClick={() => {
                setSelectedDestination("ALL");
                setLightboxItemId(null);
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
                  setLightboxItemId(null);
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

      {/* Video Grid */}
      {filtered.length === 0 ? (
        <div className="border border-[#E5DAC9] bg-[#FAF6EE] p-12 text-center">
          <p className="font-editorial text-2xl font-semibold text-[#161412]">
            No safari videos match this filter combination.
          </p>
          <p className="mt-2 text-sm text-[#59524C]">
            Clear your selected category or destination filter to browse all safari videos.
          </p>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => {
            const contextLink = getContextLink(item);
            return (
              <figure
                key={item.id}
                className="group flex flex-col overflow-hidden border border-[#E5DAC9] bg-[#FAF6EE] transition-colors hover:border-[#D96B16]"
              >
                <div className="relative aspect-video overflow-hidden bg-black">
                  <video
                    src={item.url}
                    controls
                    playsInline
                    preload="metadata"
                    aria-label={item.title || item.altText}
                    className="h-full w-full object-contain bg-black"
                  />
                  {item.category && (
                    <span className="pointer-events-none absolute left-3 top-3 bg-[#161412]/85 px-2.5 py-1 text-[10px] font-semibold tracking-[0.18em] text-[#EA7D19] uppercase">
                      {item.category}
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => setLightboxItemId(item.id)}
                    aria-label={`Fullscreen video: ${item.title || item.altText}`}
                    className="absolute right-3 top-3 inline-flex items-center gap-1 bg-[#161412]/85 px-2.5 py-1 text-[10px] font-semibold tracking-wider text-white uppercase transition-colors hover:bg-[#D96B16]"
                  >
                    <Expand className="h-3 w-3" />
                    <span>Theatre</span>
                  </button>
                </div>
                <figcaption className="flex flex-1 flex-col p-5">
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="font-editorial text-xl font-semibold text-[#161412]">
                      {item.title || item.altText}
                    </h2>
                    <button
                      type="button"
                      onClick={() => setLightboxItemId(item.id)}
                      aria-label={`Play ${item.title || item.altText} in fullscreen`}
                      className="inline-flex shrink-0 items-center gap-1 border border-[#E5DAC9] bg-white px-2 py-1 text-[10px] font-semibold text-[#161412] uppercase hover:border-[#D96B16]"
                    >
                      <Play className="h-3 w-3 text-[#D96B16]" />
                      <span>Play</span>
                    </button>
                  </div>
                  {item.caption && (
                    <p className="mt-1.5 text-xs leading-relaxed text-[#59524C]">
                      {item.caption}
                    </p>
                  )}
                  {contextLink && (
                    <Link
                      href={contextLink.href}
                      className="mt-auto pt-3 inline-flex items-center gap-1 text-[11px] font-semibold tracking-wider text-[#B4520B] uppercase hover:text-[#161412]"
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

      {/* Accessible Fullscreen Video Lightbox */}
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
                {activeItem.category || "Safari Video"}
              </span>
              <span className="mx-2 text-[#FAF6EE]/40">·</span>
              <span className="text-[#FAF6EE]/80">
                {lightboxIndex + 1} / {filtered.length}
              </span>
            </div>
            <button
              type="button"
              onClick={closeLightbox}
              aria-label="Close video lightbox"
              className="inline-flex h-10 w-10 items-center justify-center border border-[#FAF6EE]/30 bg-[#161412] text-[#FAF6EE] hover:border-[#EA7D19] hover:text-[#EA7D19]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="relative mx-auto flex min-h-0 w-full max-w-6xl flex-1 items-center justify-center py-4">
            <button
              type="button"
              onClick={showPrev}
              aria-label="Previous video"
              className="absolute left-0 z-10 inline-flex h-11 w-11 items-center justify-center border border-[#FAF6EE]/30 bg-[#161412]/80 text-[#FAF6EE] hover:border-[#EA7D19] hover:text-[#EA7D19] sm:left-2"
            >
              <ChevronLeft className="h-6 w-6" />
            </button>

            <video
              key={activeItem.id}
              src={activeItem.url}
              controls
              autoPlay
              playsInline
              aria-label={activeItem.title || activeItem.altText}
              className="max-h-[72vh] max-w-full bg-black"
            />

            <button
              type="button"
              onClick={showNext}
              aria-label="Next video"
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
