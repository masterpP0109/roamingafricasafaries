"use client";

import Image from "@/components/ui/CmsImage";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  Camera,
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

type MediaTypeFilter = "ALL" | "VIDEO" | "IMAGE";

function normalizeMediaTypeFilter(raw: string | null): MediaTypeFilter {
  const value = (raw || "").trim().toUpperCase();
  if (value === "VIDEO" || value === "VIDEOS") return "VIDEO";
  if (value === "IMAGE" || value === "PHOTO" || value === "PHOTOS") return "IMAGE";
  return "ALL";
}

export function GalleryClient({
  items,
  destinations,
}: {
  items: GalleryItemDTO[];
  destinations: DestinationOption[];
}) {
  const searchParams = useSearchParams();
  const initialType = normalizeMediaTypeFilter(searchParams.get("type"));

  const [selectedMediaType, setSelectedMediaType] =
    useState<MediaTypeFilter>(initialType);
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");
  const [selectedDestination, setSelectedDestination] = useState<string>("ALL");
  const [lightboxItemId, setLightboxItemId] = useState<string | null>(null);
  const touchStartX = useRef<number | null>(null);

  const videoCount = useMemo(
    () => items.filter((item) => item.mediaType.toUpperCase() === "VIDEO").length,
    [items]
  );
  const photoCount = useMemo(
    () => items.filter((item) => item.mediaType.toUpperCase() !== "VIDEO").length,
    [items]
  );

  const featuredVideos = useMemo(() => {
    const videos = items.filter((item) => item.mediaType.toUpperCase() === "VIDEO");
    const featured = videos.filter((v) => v.isFeatured);
    return (featured.length > 0 ? featured : videos).slice(0, 4);
  }, [items]);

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
      const isVideo = item.mediaType.toUpperCase() === "VIDEO";
      if (selectedMediaType === "VIDEO" && !isVideo) return false;
      if (selectedMediaType === "IMAGE" && isVideo) return false;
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
  }, [items, selectedMediaType, selectedCategory, selectedDestination]);

  const lightboxIndex = useMemo(() => {
    if (!lightboxItemId) return null;
    const idx = filtered.findIndex((i) => i.id === lightboxItemId);
    if (idx !== -1) return idx;
    const fallbackIdx = items.findIndex((i) => i.id === lightboxItemId);
    return fallbackIdx !== -1 ? fallbackIdx : null;
  }, [lightboxItemId, filtered, items]);

  const activeLightboxCollection = useMemo(() => {
    if (!lightboxItemId) return filtered;
    return filtered.some((i) => i.id === lightboxItemId) ? filtered : items;
  }, [lightboxItemId, filtered, items]);

  const activeItem =
    lightboxIndex !== null && activeLightboxCollection[lightboxIndex]
      ? activeLightboxCollection[lightboxIndex]
      : null;

  const closeLightbox = useCallback(() => setLightboxItemId(null), []);

  const showPrev = useCallback(() => {
    setLightboxItemId((currentId) => {
      if (!currentId || activeLightboxCollection.length === 0) return null;
      const idx = activeLightboxCollection.findIndex((i) => i.id === currentId);
      if (idx === -1) return null;
      const nextIdx =
        (idx - 1 + activeLightboxCollection.length) %
        activeLightboxCollection.length;
      return activeLightboxCollection[nextIdx]?.id ?? null;
    });
  }, [activeLightboxCollection]);

  const showNext = useCallback(() => {
    setLightboxItemId((currentId) => {
      if (!currentId || activeLightboxCollection.length === 0) return null;
      const idx = activeLightboxCollection.findIndex((i) => i.id === currentId);
      if (idx === -1) return null;
      const nextIdx = (idx + 1) % activeLightboxCollection.length;
      return activeLightboxCollection[nextIdx]?.id ?? null;
    });
  }, [activeLightboxCollection]);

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

  const showVideoShowcase =
    selectedMediaType === "ALL" &&
    selectedCategory === "ALL" &&
    selectedDestination === "ALL" &&
    featuredVideos.length > 0;

  return (
    <div className="space-y-8">
      {/* Filters Bar */}
      <div className="space-y-4 border border-[#E5DAC9] bg-[#FAF6EE] p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-semibold tracking-[0.2em] text-[#B4520B] uppercase">
            <Filter className="h-3.5 w-3.5" />
            <span>
              Filter Gallery ({filtered.length} moments · {photoCount} photos ·{" "}
              {videoCount} videos)
            </span>
          </div>
          {(selectedMediaType !== "ALL" ||
            selectedCategory !== "ALL" ||
            selectedDestination !== "ALL") && (
            <button
              type="button"
              onClick={() => {
                setSelectedMediaType("ALL");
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

        {/* Media Type Pills */}
        <div
          className="flex flex-wrap gap-2"
          role="group"
          aria-label="Filter by media type"
        >
          <button
            type="button"
            onClick={() => {
              setSelectedMediaType("ALL");
              setLightboxItemId(null);
            }}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold tracking-wider uppercase transition-colors ${
              selectedMediaType === "ALL"
                ? "bg-[#161412] text-[#FAF6EE]"
                : "border border-[#E5DAC9] bg-white text-[#231F1C] hover:border-[#D96B16]"
            }`}
          >
            <span>All Media ({items.length})</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setSelectedMediaType("VIDEO");
              setLightboxItemId(null);
            }}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold tracking-wider uppercase transition-colors ${
              selectedMediaType === "VIDEO"
                ? "bg-[#D96B16] text-white"
                : "border border-[#E5DAC9] bg-white text-[#231F1C] hover:border-[#D96B16]"
            }`}
          >
            <Film className="h-3.5 w-3.5" />
            <span>Videos ({videoCount})</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setSelectedMediaType("IMAGE");
              setLightboxItemId(null);
            }}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold tracking-wider uppercase transition-colors ${
              selectedMediaType === "IMAGE"
                ? "bg-[#161412] text-[#FAF6EE]"
                : "border border-[#E5DAC9] bg-white text-[#231F1C] hover:border-[#D96B16]"
            }`}
          >
            <Camera className="h-3.5 w-3.5" />
            <span>Photos ({photoCount})</span>
          </button>
        </div>

        {/* Category Pills */}
        <div
          className="flex flex-wrap gap-2 border-t border-[#E5DAC9] pt-3"
          role="group"
          aria-label="Filter by category"
        >
          <button
            type="button"
            onClick={() => {
              setSelectedCategory("ALL");
              setLightboxItemId(null);
            }}
            className={`px-3.5 py-1.5 text-xs font-semibold tracking-wider uppercase transition-colors ${
              selectedCategory === "ALL"
                ? "bg-[#161412] text-[#FAF6EE]"
                : "border border-[#E5DAC9] bg-white text-[#231F1C] hover:border-[#D96B16]"
            }`}
          >
            All Categories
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
            aria-label="Filter by destination"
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

      {/* Featured Safari Videos Showcase */}
      {showVideoShowcase && (
        <section className="border border-[#E5DAC9] bg-[#161412] p-6 text-[#FAF6EE] sm:p-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.22em] text-[#EA7D19] uppercase">
                <Film className="h-3.5 w-3.5" />
                <span>In Motion Across Victoria Falls &amp; Zambezi</span>
              </p>
              <h2 className="mt-1 font-editorial text-3xl font-semibold text-white">
                Safari Films &amp; Field Reels
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setSelectedMediaType("VIDEO")}
              className="border border-[#EA7D19]/70 px-4 py-2 text-xs font-semibold tracking-wider text-[#EA7D19] uppercase transition-colors hover:bg-[#EA7D19] hover:text-[#161412]"
            >
              View All {videoCount} Videos →
            </button>
          </div>

          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {featuredVideos.map((vid) => (
              <div
                key={vid.id}
                className="group flex flex-col overflow-hidden border border-[#FAF6EE]/15 bg-[#0F0D0C]"
              >
                <div className="relative aspect-video overflow-hidden bg-black">
                  <video
                    src={vid.url}
                    preload="metadata"
                    muted
                    playsInline
                    aria-label={vid.title || vid.altText}
                    className="h-full w-full object-cover opacity-90 transition-opacity group-hover:opacity-100"
                  />
                  <button
                    type="button"
                    onClick={() => setLightboxItemId(vid.id)}
                    aria-label={`Play video: ${vid.title || vid.altText}`}
                    className="absolute inset-0 flex items-center justify-center bg-[#0F0D0C]/25 transition-colors hover:bg-[#0F0D0C]/10"
                  >
                    <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#EA7D19] text-[#0F0D0C] shadow-lg transition-transform group-hover:scale-110">
                      <Play className="ml-0.5 h-5 w-5 fill-current" />
                    </span>
                  </button>
                  <span className="absolute left-2.5 top-2.5 inline-flex items-center gap-1 bg-[#161412]/85 px-2 py-0.5 text-[10px] font-semibold tracking-wider text-[#EA7D19] uppercase">
                    <Film className="h-3 w-3" />
                    Video
                  </span>
                </div>
                <div className="p-3.5">
                  <p className="font-editorial text-lg font-semibold text-white">
                    {vid.title || vid.altText}
                  </p>
                  {vid.category && (
                    <p className="mt-0.5 text-[11px] text-[#FAF6EE]/65">
                      {vid.category}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Responsive Masonry Grid */}
      {filtered.length === 0 ? (
        <div className="border border-[#E5DAC9] bg-[#FAF6EE] p-12 text-center">
          <p className="font-editorial text-2xl font-semibold text-[#161412]">
            No gallery items match this filter combination.
          </p>
          <p className="mt-2 text-sm text-[#59524C]">
            Clear your selected media type, category, or destination filter to browse all gallery media.
          </p>
        </div>
      ) : (
        <div className="columns-1 gap-5 space-y-5 sm:columns-2 lg:columns-3">
          {filtered.map((item, idx) => {
            const contextLink = getContextLink(item);
            const isVideo = item.mediaType.toUpperCase() === "VIDEO";
            return (
              <figure
                key={item.id}
                className="group break-inside-avoid overflow-hidden border border-[#E5DAC9] bg-[#FAF6EE] transition-colors hover:border-[#D96B16]"
              >
                <div className="relative overflow-hidden bg-[#161412]">
                  {isVideo ? (
                    <video
                      src={item.url}
                      controls
                      playsInline
                      preload="metadata"
                      aria-label={item.title || item.altText}
                      className="aspect-video w-full object-contain bg-black"
                    />
                  ) : (
                    <button
                      type="button"
                      onClick={() => setLightboxItemId(item.id)}
                      aria-label={`Open full view: ${item.title || item.altText}`}
                      className="relative block w-full overflow-hidden text-left"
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
                    </button>
                  )}
                  {isVideo && (
                    <span className="absolute right-3 top-3 inline-flex items-center gap-1 bg-[#161412]/85 px-2.5 py-1 text-[10px] font-semibold tracking-wider text-white uppercase">
                      <Film className="h-3 w-3" />
                      Video
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => setLightboxItemId(item.id)}
                    aria-label={`Open full view: ${item.title || item.altText}`}
                    className={`absolute right-3 inline-flex h-8 w-8 items-center justify-center bg-[#161412]/80 text-[#FAF6EE] opacity-90 transition-colors hover:bg-[#D96B16] ${
                      isVideo ? "top-11" : "bottom-3"
                    }`}
                  >
                    <Expand className="h-4 w-4" />
                  </button>
                  {item.category && (
                    <span className="absolute left-3 top-3 bg-[#161412]/85 px-2.5 py-1 text-[10px] font-semibold tracking-[0.18em] text-[#EA7D19] uppercase">
                      {item.category}
                    </span>
                  )}
                </div>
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
                {lightboxIndex + 1} / {activeLightboxCollection.length}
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
              aria-label="Previous gallery item"
              className="absolute left-0 z-10 inline-flex h-11 w-11 items-center justify-center border border-[#FAF6EE]/30 bg-[#161412]/80 text-[#FAF6EE] hover:border-[#EA7D19] hover:text-[#EA7D19] sm:left-2"
            >
              <ChevronLeft className="h-6 w-6" />
            </button>

            {activeItem.mediaType.toUpperCase() === "VIDEO" ? (
              <video
                key={activeItem.id}
                src={activeItem.url}
                controls
                autoPlay
                playsInline
                aria-label={activeItem.title || activeItem.altText}
                className="max-h-[72vh] max-w-full"
              />
            ) : (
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
            )}

            <button
              type="button"
              onClick={showNext}
              aria-label="Next gallery item"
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
