"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { Eye, EyeOff, Plus, RefreshCw, Star, Trash2, Upload } from "lucide-react";

type MediaRow = {
  id: string;
  url: string;
  title: string | null;
  altText: string;
  caption: string | null;
  category: string | null;
  destinationSlug: string | null;
  experienceSlug: string | null;
  accommodationSlug: string | null;
  isPublished: boolean;
  isFeatured: boolean;
  sortOrder: number;
};

const GALLERY_CATEGORIES = [
  "Victoria Falls",
  "Wildlife & Safaris",
  "Accommodation",
  "Adventure Activities",
  "Cultural Experiences",
  "Landscapes & Nature",
  "Zambezi River Experiences",
  "Botswana",
  "Zimbabwe",
];

export function GalleryAdminPanel({ canEdit }: { canEdit: boolean }) {
  const [assets, setAssets] = useState<MediaRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<string | null>(null);
  const [showAdd, setShowAdd] = useState(false);

  const [file, setFile] = useState<File | null>(null);
  const [urlInput, setUrlInput] = useState("");
  const [title, setTitle] = useState("");
  const [altText, setAltText] = useState("");
  const [caption, setCaption] = useState("");
  const [category, setCategory] = useState("Victoria Falls");
  const [destinationSlug, setDestinationSlug] = useState("victoria-falls");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/gallery");
      if (res.ok) {
        const data = await res.json();
        setAssets(data.assets || []);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/gallery")
      .then(async (res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data) return;
        setAssets(data.assets || []);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setNotice(null);
    let res: Response;
    if (file) {
      const fd = new FormData();
      fd.set("file", file);
      fd.set("title", title);
      fd.set("altText", altText || title);
      fd.set("caption", caption);
      fd.set("category", category);
      fd.set("destinationSlug", destinationSlug);
      res = await fetch("/api/admin/gallery", { method: "POST", body: fd });
    } else {
      res = await fetch("/api/admin/gallery", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          url: urlInput,
          title: title || null,
          altText: altText || title,
          caption: caption || null,
          category,
          destinationSlug: destinationSlug || null,
        }),
      });
    }

    const data = await res.json();
    if (res.ok) {
      setShowAdd(false);
      setFile(null);
      setUrlInput("");
      setTitle("");
      setAltText("");
      setCaption("");
      setNotice("Gallery photograph added and public cache revalidated.");
      await load();
    } else {
      setNotice(data.error || "Could not add gallery photograph.");
    }
  }

  async function togglePublished(asset: MediaRow) {
    const res = await fetch(`/api/admin/gallery/${asset.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isPublished: !asset.isPublished }),
    });
    if (res.ok) await load();
  }

  async function toggleFeatured(asset: MediaRow) {
    const res = await fetch(`/api/admin/gallery/${asset.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isFeatured: !asset.isFeatured }),
    });
    if (res.ok) await load();
  }

  async function updateCaption(asset: MediaRow) {
    const nextCap = window.prompt("Edit gallery caption:", asset.caption || "");
    if (nextCap === null) return;
    const res = await fetch(`/api/admin/gallery/${asset.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ caption: nextCap }),
    });
    if (res.ok) await load();
  }

  async function deleteAsset(asset: MediaRow) {
    if (!window.confirm(`Remove "${asset.title || asset.url}" from gallery?`))
      return;
    const res = await fetch(`/api/admin/gallery/${asset.id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setNotice("Gallery item removed.");
      await load();
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border border-[#E5DAC9] bg-[#FAF6EE] p-4">
        <div>
          <h2 className="font-editorial text-2xl font-semibold text-[#161412]">
            Photography Gallery ({assets.length})
          </h2>
          <p className="text-xs text-[#59524C]">
            Upload images or register local photographs, assign categories and
            destinations, feature homepage highlights, or publish/unpublish.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => void load()}
            className="inline-flex items-center gap-1 border border-[#E5DAC9] bg-white px-3 py-1.5 text-xs font-semibold"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </button>
          {canEdit && (
            <button
              type="button"
              onClick={() => setShowAdd((p) => !p)}
              className="inline-flex items-center gap-1 bg-[#D96B16] px-4 py-1.5 text-xs font-semibold text-white uppercase"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Photograph</span>
            </button>
          )}
        </div>
      </div>

      {notice && (
        <div className="border border-[#D96B16] bg-[#FAF6EE] px-4 py-2.5 text-xs font-medium text-[#161412]">
          {notice}
        </div>
      )}

      {showAdd && (
        <form
          onSubmit={handleCreate}
          className="space-y-3 border border-[#D96B16] bg-[#FAF6EE] p-5 text-xs"
        >
          <p className="font-editorial text-xl font-semibold text-[#161412]">
            Upload or Register Gallery Image
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block font-semibold uppercase">
                Upload Image File (JPG/PNG/WebP, max 6MB)
              </label>
              <label className="mt-1 flex cursor-pointer items-center gap-2 border border-dashed border-[#D96B16] bg-white px-3 py-2">
                <Upload className="h-4 w-4 text-[#D96B16]" />
                <span>{file ? file.name : "Choose local image file..."}</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  onChange={(e) => setFile(e.target.files?.[0] || null)}
                  className="hidden"
                />
              </label>
            </div>
            <div>
              <label className="block font-semibold uppercase">
                Or Existing Public Path
              </label>
              <input
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                disabled={Boolean(file)}
                placeholder="/images/..."
                className="mt-1 w-full border border-[#E5DAC9] bg-white px-3 py-2 disabled:bg-[#F3ECE0]"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Photo Title"
              className="border border-[#E5DAC9] bg-white px-3 py-2"
            />
            <input
              required
              value={altText}
              onChange={(e) => setAltText(e.target.value)}
              placeholder="Descriptive Alt Text (SEO)"
              className="border border-[#E5DAC9] bg-white px-3 py-2"
            />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="border border-[#E5DAC9] bg-white px-3 py-2"
            >
              {GALLERY_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <input
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="Caption displayed in gallery & lightbox"
              className="border border-[#E5DAC9] bg-white px-3 py-2"
            />
            <select
              value={destinationSlug}
              onChange={(e) => setDestinationSlug(e.target.value)}
              className="border border-[#E5DAC9] bg-white px-3 py-2"
            >
              <option value="">No Destination Link</option>
              <option value="victoria-falls">Victoria Falls</option>
              <option value="zambezi-national-park">Zambezi National Park</option>
              <option value="chobe-national-park">Chobe National Park</option>
            </select>
          </div>

          <button
            type="submit"
            className="bg-[#161412] px-5 py-2 font-semibold text-[#FAF6EE] uppercase"
          >
            Save to Gallery
          </button>
        </form>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {assets.map((asset) => (
          <div
            key={asset.id}
            className="flex flex-col border border-[#E5DAC9] bg-[#FAF6EE] text-xs"
          >
            <div className="relative aspect-[4/3] bg-[#161412]">
              <Image
                src={asset.url}
                alt={asset.altText}
                fill
                sizes="300px"
                className={`object-cover ${asset.isPublished ? "" : "opacity-45"}`}
              />
              <span className="absolute left-2 top-2 bg-[#161412]/90 px-2 py-0.5 text-[10px] font-semibold text-[#EA7D19] uppercase">
                {asset.category || "Uncategorized"}
              </span>
            </div>
            <div className="flex flex-1 flex-col p-3.5">
              <p className="font-semibold text-[#161412]">
                {asset.title || asset.altText}
              </p>
              {asset.caption && (
                <p className="mt-1 line-clamp-2 text-[#59524C]">{asset.caption}</p>
              )}
              {canEdit && (
                <div className="mt-auto flex flex-wrap items-center gap-1.5 border-t border-[#E5DAC9] pt-3">
                  <button
                    type="button"
                    onClick={() => void togglePublished(asset)}
                    className="inline-flex items-center gap-1 border border-[#E5DAC9] bg-white px-2 py-1"
                  >
                    {asset.isPublished ? (
                      <>
                        <Eye className="h-3 w-3 text-emerald-700" /> Published
                      </>
                    ) : (
                      <>
                        <EyeOff className="h-3 w-3 text-[#59524C]" /> Hidden
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => void toggleFeatured(asset)}
                    className={`inline-flex items-center gap-1 border px-2 py-1 ${
                      asset.isFeatured
                        ? "border-[#D96B16] bg-[#D96B16] text-white"
                        : "border-[#E5DAC9] bg-white"
                    }`}
                  >
                    <Star className="h-3 w-3" />
                    <span>Featured</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => void updateCaption(asset)}
                    className="border border-[#E5DAC9] bg-white px-2 py-1"
                  >
                    Edit Caption
                  </button>
                  <button
                    type="button"
                    onClick={() => void deleteAsset(asset)}
                    aria-label="Delete asset"
                    className="ml-auto text-red-700"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
