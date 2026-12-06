"use client";

import Image from "next/image";
import { useState } from "react";
import { FolderOpen, Upload, X } from "lucide-react";

export type MediaLibraryOption = {
  url: string;
  title: string | null;
  altText: string;
  category?: string | null;
  mediaType?: string;
};

export function CmsMediaPicker({
  label,
  value,
  onChange,
  mediaAssets,
  accept = "IMAGE",
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (nextUrl: string) => void;
  mediaAssets?: MediaLibraryOption[];
  accept?: "IMAGE" | "VIDEO";
  placeholder?: string;
}) {
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [fetchedAssets, setFetchedAssets] = useState<MediaLibraryOption[]>([]);
  const [loadingLib, setLoadingLib] = useState(false);
  const [search, setSearch] = useState("");
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const assets = mediaAssets ?? fetchedAssets;

  async function openLibrary() {
    setLibraryOpen(true);
    if (!mediaAssets && fetchedAssets.length === 0) {
      setLoadingLib(true);
      try {
        const res = await fetch("/api/admin/gallery");
        if (res.ok) {
          const data = (await res.json()) as { assets?: MediaLibraryOption[] };
          const list = (data.assets || []).filter(
            (a) => (a.mediaType || "IMAGE").toUpperCase() === accept
          );
          setFetchedAssets(list);
        }
      } finally {
        setLoadingLib(false);
      }
    }
  }

  async function handleFileUpload(file: File) {
    setUploading(true);
    setUploadError(null);
    try {
      const fd = new FormData();
      fd.set("file", file);
      fd.set("mediaType", accept);
      fd.set("title", file.name.replace(/\.[^.]+$/, ""));
      fd.set("altText", `${label} — ${file.name}`);
      fd.set("category", "Victoria Falls");
      const res = await fetch("/api/admin/gallery", { method: "POST", body: fd });
      const data = (await res.json()) as {
        asset?: MediaLibraryOption;
        error?: string;
      };
      if (!res.ok || !data.asset) {
        setUploadError(data.error || "Upload failed.");
        return;
      }
      onChange(data.asset.url);
      if (!mediaAssets) {
        setFetchedAssets((prev) => [data.asset!, ...prev]);
      }
    } catch {
      setUploadError("Network error uploading file.");
    } finally {
      setUploading(false);
    }
  }

  const filteredAssets = assets.filter((a) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return `${a.title || ""} ${a.altText} ${a.category || ""} ${a.url}`
      .toLowerCase()
      .includes(q);
  });

  const isVideo =
    accept === "VIDEO" ||
    /\.(mp4|webm)$/i.test(value.split("?")[0] || "");

  return (
    <div className="space-y-1.5 text-xs">
      <label className="block font-semibold text-[#161412] uppercase">
        {label}
      </label>
      <div className="flex flex-wrap items-center gap-2">
        {value && (
          <div className="relative h-12 w-16 shrink-0 overflow-hidden border border-[#E5DAC9] bg-[#161412]">
            {isVideo ? (
              <video
                src={value}
                muted
                playsInline
                preload="metadata"
                className="h-full w-full object-cover"
              />
            ) : (
              <Image
                src={value}
                alt={label}
                fill
                sizes="64px"
                unoptimized={
                  value.startsWith("/api/media/") || value.startsWith("http")
                }
                className="object-cover"
              />
            )}
          </div>
        )}
        <input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder || "/images/... or /api/media/..."}
          className="min-w-[180px] flex-1 border border-[#E5DAC9] bg-white px-2.5 py-2 text-xs text-[#161412]"
        />
        <label className="inline-flex cursor-pointer items-center gap-1 border border-[#D96B16] bg-white px-2.5 py-2 font-semibold text-[#B4520B] hover:bg-[#FAF6EE]">
          <Upload className="h-3.5 w-3.5" />
          <span>{uploading ? "Uploading..." : "Upload"}</span>
          <input
            type="file"
            accept={
              accept === "VIDEO"
                ? "video/mp4,video/webm,.mp4,.webm"
                : "image/jpeg,image/png,image/webp,image/avif"
            }
            disabled={uploading}
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void handleFileUpload(f);
              e.target.value = "";
            }}
            className="hidden"
          />
        </label>
        <button
          type="button"
          onClick={() => void openLibrary()}
          className="inline-flex items-center gap-1 border border-[#161412] bg-white px-2.5 py-2 font-semibold text-[#161412] hover:bg-[#161412] hover:text-white"
        >
          <FolderOpen className="h-3.5 w-3.5" />
          <span>Library</span>
        </button>
      </div>
      {uploadError && <p className="text-[11px] text-red-700">{uploadError}</p>}

      {libraryOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
        >
          <div className="flex max-h-[85vh] w-full max-w-4xl flex-col border border-[#E5DAC9] bg-[#FAF6EE] p-5">
            <div className="flex items-center justify-between gap-3 border-b border-[#E5DAC9] pb-3">
              <p className="font-editorial text-2xl font-semibold text-[#161412]">
                Choose from Media Library
              </p>
              <button
                type="button"
                onClick={() => setLibraryOpen(false)}
                className="border border-[#E5DAC9] bg-white p-1.5"
                aria-label="Close library picker"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-3">
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search library by title, category, or filename..."
                className="w-full border border-[#E5DAC9] bg-white px-3 py-2 text-xs"
              />
            </div>

            <div className="mt-4 flex-1 overflow-y-auto">
              {loadingLib ? (
                <p className="py-8 text-center text-xs text-[#59524C]">
                  Loading media library...
                </p>
              ) : filteredAssets.length === 0 ? (
                <p className="py-8 text-center text-xs text-[#59524C]">
                  No matching media items found.
                </p>
              ) : (
                <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-4">
                  {filteredAssets.map((asset) => (
                    <button
                      key={asset.url}
                      type="button"
                      onClick={() => {
                        onChange(asset.url);
                        setLibraryOpen(false);
                      }}
                      className={`group overflow-hidden border text-left transition-colors ${
                        value === asset.url
                          ? "border-[#D96B16] bg-white ring-2 ring-[#D96B16]"
                          : "border-[#E5DAC9] bg-white hover:border-[#D96B16]"
                      }`}
                    >
                      <div className="relative aspect-[4/3] bg-[#161412]">
                        {accept === "VIDEO" ? (
                          <video
                            src={asset.url}
                            muted
                            playsInline
                            preload="metadata"
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <Image
                            src={asset.url}
                            alt={asset.altText}
                            fill
                            sizes="200px"
                            unoptimized={
                              asset.url.startsWith("/api/media/") ||
                              asset.url.startsWith("http")
                            }
                            className="object-cover"
                          />
                        )}
                      </div>
                      <div className="p-2">
                        <p className="truncate font-semibold text-[#161412]">
                          {asset.title || asset.altText}
                        </p>
                        <p className="truncate text-[10px] text-[#59524C]">
                          {asset.category || "Gallery"}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
