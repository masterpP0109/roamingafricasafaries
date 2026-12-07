"use client";

import { useState } from "react";
import { ArrowLeft, ArrowRight, FolderOpen, Plus, Star, Trash2, Upload, X } from "lucide-react";
import type { MediaLibraryOption } from "@/components/admin/CmsMediaPicker";

export function CmsGalleryManager({
  label = "Photo Gallery",
  images,
  featuredImage,
  onChange,
  onSetFeatured,
  mediaAssets,
  defaultCategory = "Victoria Falls",
}: {
  label?: string;
  images: string[];
  featuredImage?: string | null;
  onChange: (nextImages: string[]) => void;
  onSetFeatured?: (url: string) => void;
  mediaAssets?: MediaLibraryOption[];
  defaultCategory?: string;
}) {
  const [urlInput, setUrlInput] = useState("");
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [fetchedAssets, setFetchedAssets] = useState<MediaLibraryOption[]>([]);
  const [loadingLib, setLoadingLib] = useState(false);
  const [search, setSearch] = useState("");
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const assets = mediaAssets ?? fetchedAssets;

  function addUniqueUrls(urls: string[]) {
    const clean = urls.map((u) => u.trim()).filter(Boolean);
    if (clean.length === 0) return;
    const set = new Set(images);
    const next = [...images];
    for (const u of clean) {
      if (!set.has(u)) {
        set.add(u);
        next.push(u);
      }
    }
    onChange(next);
  }

  async function openLibrary() {
    setLibraryOpen((prev) => !prev);
    if (!mediaAssets && fetchedAssets.length === 0) {
      setLoadingLib(true);
      try {
        const res = await fetch("/api/admin/gallery");
        if (res.ok) {
          const data = (await res.json()) as { assets?: MediaLibraryOption[] };
          const list = (data.assets || []).filter(
            (a) => (a.mediaType || "IMAGE").toUpperCase() === "IMAGE"
          );
          setFetchedAssets(list);
        }
      } finally {
        setLoadingLib(false);
      }
    }
  }

  async function handleFileUpload(files: FileList | null) {
    if (!files || files.length === 0) return;
    setUploading(true);
    setError(null);
    const uploadedUrls: string[] = [];
    try {
      for (const file of Array.from(files)) {
        const fd = new FormData();
        fd.set("file", file);
        fd.set("mediaType", "IMAGE");
        fd.set("title", file.name.replace(/\.[^.]+$/, ""));
        fd.set("altText", `${label} — ${file.name}`);
        fd.set("category", defaultCategory);
        const res = await fetch("/api/admin/gallery", { method: "POST", body: fd });
        const data = (await res.json()) as {
          asset?: MediaLibraryOption;
          error?: string;
        };
        if (!res.ok || !data.asset) {
          setError(data.error || `Upload failed for ${file.name}.`);
          continue;
        }
        uploadedUrls.push(data.asset.url);
        if (!mediaAssets) {
          setFetchedAssets((prev) => [data.asset!, ...prev]);
        }
      }
      if (uploadedUrls.length > 0) {
        addUniqueUrls(uploadedUrls);
      }
    } catch {
      setError("Network error while uploading image.");
    } finally {
      setUploading(false);
    }
  }

  function moveImage(index: number, delta: -1 | 1) {
    const target = index + delta;
    if (target < 0 || target >= images.length) return;
    const next = [...images];
    const [item] = next.splice(index, 1);
    next.splice(target, 0, item);
    onChange(next);
  }

  function removeImage(index: number) {
    onChange(images.filter((_, idx) => idx !== index));
  }

  const filteredAssets = assets.filter((a) => {
    if ((a.mediaType || "IMAGE").toUpperCase() !== "IMAGE") return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return `${a.title || ""} ${a.altText} ${a.category || ""} ${a.url}`
      .toLowerCase()
      .includes(q);
  });

  return (
    <div className="space-y-3 rounded-xl border border-stone-200 bg-stone-50/70 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-stone-700">
            {label} ({images.length} {images.length === 1 ? "photo" : "photos"})
          </p>
          <p className="text-[11px] text-stone-500">
            Upload, pick from the Media Library, paste URLs, reorder left/right, or promote a photo to Featured.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800">
            <Upload className="h-3.5 w-3.5" />
            {uploading ? "Uploading..." : "Upload Photos"}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              multiple
              className="hidden"
              disabled={uploading}
              onChange={(e) => {
                void handleFileUpload(e.target.files);
                e.currentTarget.value = "";
              }}
            />
          </label>
          <button
            type="button"
            onClick={() => void openLibrary()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-semibold text-stone-800 hover:bg-stone-100"
          >
            <FolderOpen className="h-3.5 w-3.5" />
            {libraryOpen ? "Close Library" : "Media Library"}
          </button>
        </div>
      </div>

      {error && (
        <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-700">{error}</p>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <input
          type="text"
          value={urlInput}
          onChange={(e) => setUrlInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              addUniqueUrls([urlInput]);
              setUrlInput("");
            }
          }}
          placeholder="Paste image path or URL (e.g. /images/... or https://...)"
          className="min-w-[220px] flex-1 rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs text-stone-900"
        />
        <button
          type="button"
          onClick={() => {
            addUniqueUrls([urlInput]);
            setUrlInput("");
          }}
          className="inline-flex items-center gap-1 rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-semibold text-stone-800 hover:bg-stone-100"
        >
          <Plus className="h-3.5 w-3.5" />
          Add URL
        </button>
      </div>

      {libraryOpen && (
        <div className="space-y-2 rounded-xl border border-stone-200 bg-white p-3">
          <div className="flex items-center justify-between gap-2">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search media library by title, alt text, category, or URL..."
              className="flex-1 rounded-lg border border-stone-300 px-3 py-1.5 text-xs text-stone-900"
            />
            <button
              type="button"
              onClick={() => setLibraryOpen(false)}
              className="rounded-lg p-1 text-stone-500 hover:bg-stone-100"
              aria-label="Close Media Library"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          {loadingLib ? (
            <p className="py-4 text-center text-xs text-stone-500">Loading Media Library...</p>
          ) : filteredAssets.length === 0 ? (
            <p className="py-4 text-center text-xs text-stone-500">No matching photos found.</p>
          ) : (
            <div className="grid max-h-56 grid-cols-2 gap-2 overflow-y-auto sm:grid-cols-4 lg:grid-cols-5">
              {filteredAssets.slice(0, 60).map((asset) => {
                const alreadyAdded = images.includes(asset.url);
                return (
                  <button
                    key={asset.url}
                    type="button"
                    disabled={alreadyAdded}
                    onClick={() => addUniqueUrls([asset.url])}
                    className={`group relative overflow-hidden rounded-lg border text-left transition ${
                      alreadyAdded
                        ? "border-emerald-500 bg-emerald-50/40 opacity-65"
                        : "border-stone-200 bg-white hover:border-emerald-600"
                    }`}
                  >
                    <div className="aspect-[4/3] w-full overflow-hidden bg-stone-100">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={asset.url}
                        alt={asset.altText || asset.title || "Media asset"}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <p className="truncate px-1.5 py-1 text-[10px] font-medium text-stone-700">
                      {alreadyAdded ? "Added" : asset.title || asset.category || "Add photo"}
                    </p>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {images.length === 0 ? (
        <p className="rounded-lg border border-dashed border-stone-300 bg-white px-4 py-5 text-center text-xs text-stone-500">
          No gallery photos yet. Upload images, choose from the Media Library, or add URLs above.
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {images.map((url, index) => {
            const isFeatured = Boolean(featuredImage && featuredImage === url);
            return (
              <div
                key={`${url}-${index}`}
                className={`overflow-hidden rounded-xl border bg-white ${
                  isFeatured ? "border-amber-400 ring-1 ring-amber-300" : "border-stone-200"
                }`}
              >
                <div className="relative aspect-[16/10] w-full bg-stone-100">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={url}
                    alt={`${label} #${index + 1}`}
                    className="h-full w-full object-cover"
                  />
                  <span className="absolute left-2 top-2 rounded bg-stone-900/80 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                    #{index + 1}
                  </span>
                  {isFeatured && (
                    <span className="absolute right-2 top-2 rounded bg-amber-500 px-2 py-0.5 text-[10px] font-semibold text-white">
                      Featured
                    </span>
                  )}
                </div>
                <div className="space-y-2 p-2.5">
                  <p className="truncate text-[11px] text-stone-600" title={url}>
                    {url}
                  </p>
                  <div className="flex flex-wrap items-center justify-between gap-1">
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={index === 0}
                        onClick={() => moveImage(index, -1)}
                        className="rounded border border-stone-200 p-1 text-stone-600 hover:bg-stone-100 disabled:opacity-35"
                        title="Move left"
                      >
                        <ArrowLeft className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={index === images.length - 1}
                        onClick={() => moveImage(index, 1)}
                        className="rounded border border-stone-200 p-1 text-stone-600 hover:bg-stone-100 disabled:opacity-35"
                        title="Move right"
                      >
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <div className="flex items-center gap-1">
                      {onSetFeatured && !isFeatured && (
                        <button
                          type="button"
                          onClick={() => onSetFeatured(url)}
                          className="inline-flex items-center gap-1 rounded border border-amber-300 bg-amber-50 px-2 py-1 text-[10px] font-semibold text-amber-800 hover:bg-amber-100"
                          title="Set as primary featured image"
                        >
                          <Star className="h-3 w-3" />
                          Feature
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => removeImage(index)}
                        className="inline-flex items-center gap-1 rounded border border-rose-200 bg-rose-50 px-2 py-1 text-[10px] font-semibold text-rose-700 hover:bg-rose-100"
                        title="Remove photo"
                      >
                        <Trash2 className="h-3 w-3" />
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
