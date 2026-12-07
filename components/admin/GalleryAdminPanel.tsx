"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Camera,
  Check,
  Edit3,
  Eye,
  EyeOff,
  Film,
  Plus,
  RefreshCw,
  Star,
  Trash2,
  Upload,
  X,
} from "lucide-react";

type MediaRow = {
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
  imageSource: string | null;
  licenseInfo: string | null;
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
  const [typeFilter, setTypeFilter] = useState<"ALL" | "IMAGE" | "VIDEO">("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [bulkCategory, setBulkCategory] = useState("Victoria Falls");

  const [file, setFile] = useState<File | null>(null);
  const [mediaType, setMediaType] = useState<"IMAGE" | "VIDEO">("IMAGE");
  const [urlInput, setUrlInput] = useState("");
  const [title, setTitle] = useState("");
  const [altText, setAltText] = useState("");
  const [caption, setCaption] = useState("");
  const [category, setCategory] = useState("Victoria Falls");
  const [destinationSlug, setDestinationSlug] = useState("victoria-falls");
  const [experienceSlug, setExperienceSlug] = useState("");
  const [accommodationSlug, setAccommodationSlug] = useState("");
  const [imageSource, setImageSource] = useState("");
  const [licenseInfo, setLicenseInfo] = useState("");

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editAltText, setEditAltText] = useState("");
  const [editCaption, setEditCaption] = useState("");
  const [editCategory, setEditCategory] = useState("Victoria Falls");
  const [editMediaType, setEditMediaType] = useState<"IMAGE" | "VIDEO">("IMAGE");
  const [editDest, setEditDest] = useState("");
  const [editExpSlug, setEditExpSlug] = useState("");
  const [editAccSlug, setEditAccSlug] = useState("");
  const [editImageSource, setEditImageSource] = useState("");
  const [editLicenseInfo, setEditLicenseInfo] = useState("");
  const [editSortOrder, setEditSortOrder] = useState("100");
  const [savingId, setSavingId] = useState<string | null>(null);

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

  const videoCount = useMemo(
    () => assets.filter((a) => a.mediaType.toUpperCase() === "VIDEO").length,
    [assets]
  );
  const photoCount = useMemo(
    () => assets.filter((a) => a.mediaType.toUpperCase() !== "VIDEO").length,
    [assets]
  );
  const visibleAssets = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return assets.filter((a) => {
      if (typeFilter === "VIDEO" && a.mediaType.toUpperCase() !== "VIDEO") return false;
      if (typeFilter === "IMAGE" && a.mediaType.toUpperCase() === "VIDEO") return false;
      if (categoryFilter !== "ALL" && (a.category || "") !== categoryFilter) return false;
      if (q) {
        const hay = `${a.title || ""} ${a.altText} ${a.caption || ""} ${a.category || ""} ${a.destinationSlug || ""} ${a.experienceSlug || ""} ${a.accommodationSlug || ""} ${a.url}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [assets, typeFilter, categoryFilter, searchQuery]);

  async function runBulkAction(
    action: "PUBLISH" | "UNPUBLISH" | "FEATURE" | "UNFEATURE" | "SET_CATEGORY"
  ) {
    if (selectedIds.length === 0) return;
    const res = await fetch("/api/admin/gallery/bulk", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ids: selectedIds,
        action,
        category: action === "SET_CATEGORY" ? bulkCategory : undefined,
      }),
    });
    if (res.ok) {
      const data = await res.json();
      setNotice(`Updated ${data.updatedCount ?? selectedIds.length} gallery items.`);
      setSelectedIds([]);
      await load();
    } else {
      setNotice("Could not apply bulk gallery action.");
    }
  }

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
      fd.set("mediaType", mediaType);
      fd.set("destinationSlug", destinationSlug);
      if (experienceSlug.trim()) fd.set("experienceSlug", experienceSlug.trim());
      if (accommodationSlug.trim()) fd.set("accommodationSlug", accommodationSlug.trim());
      if (imageSource.trim()) fd.set("imageSource", imageSource.trim());
      if (licenseInfo.trim()) fd.set("licenseInfo", licenseInfo.trim());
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
          mediaType,
          destinationSlug: destinationSlug || null,
          experienceSlug: experienceSlug.trim() || null,
          accommodationSlug: accommodationSlug.trim() || null,
          imageSource: imageSource.trim() || null,
          licenseInfo: licenseInfo.trim() || null,
        }),
      });
    }

    const data = await res.json();
    if (res.ok) {
      setShowAdd(false);
      setFile(null);
      setMediaType("IMAGE");
      setUrlInput("");
      setTitle("");
      setAltText("");
      setCaption("");
      setExperienceSlug("");
      setAccommodationSlug("");
      setImageSource("");
      setLicenseInfo("");
      setNotice("Gallery item added and public cache revalidated.");
      await load();
    } else {
      setNotice(data.error || "Could not add gallery item.");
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

  function startEdit(asset: MediaRow) {
    setEditingId(asset.id);
    setEditTitle(asset.title || "");
    setEditAltText(asset.altText || "");
    setEditCaption(asset.caption || "");
    setEditCategory(asset.category || "Victoria Falls");
    setEditMediaType(asset.mediaType.toUpperCase() === "VIDEO" ? "VIDEO" : "IMAGE");
    setEditDest(asset.destinationSlug || "");
    setEditExpSlug(asset.experienceSlug || "");
    setEditAccSlug(asset.accommodationSlug || "");
    setEditImageSource(asset.imageSource || "");
    setEditLicenseInfo(asset.licenseInfo || "");
    setEditSortOrder(String(asset.sortOrder ?? 100));
  }

  async function saveEdit(assetId: string) {
    setSavingId(assetId);
    setNotice(null);
    try {
      const res = await fetch(`/api/admin/gallery/${assetId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: editTitle.trim() || null,
          altText: editAltText.trim() || editTitle.trim() || "Safari media",
          caption: editCaption.trim() || null,
          category: editCategory,
          mediaType: editMediaType,
          destinationSlug: editDest || null,
          experienceSlug: editExpSlug.trim() || null,
          accommodationSlug: editAccSlug.trim() || null,
          imageSource: editImageSource.trim() || null,
          licenseInfo: editLicenseInfo.trim() || null,
          sortOrder: Number.parseInt(editSortOrder, 10) || 100,
        }),
      });
      if (res.ok) {
        setEditingId(null);
        setNotice("Gallery item updated.");
        await load();
      } else {
        setNotice("Could not save gallery item edits.");
      }
    } finally {
      setSavingId(null);
    }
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
            Gallery Media ({assets.length})
          </h2>
          <p className="text-xs text-[#59524C]">
            Upload images or videos (up to 4 MB direct upload or paste larger MP4/WebM URLs),
            feature homepage highlights &amp; video reels, and edit captions inline.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex border border-[#E5DAC9] bg-white text-xs">
            <button
              type="button"
              onClick={() => setTypeFilter("ALL")}
              className={`px-3 py-1.5 font-semibold ${
                typeFilter === "ALL" ? "bg-[#161412] text-white" : "text-[#161412]"
              }`}
            >
              All ({assets.length})
            </button>
            <button
              type="button"
              onClick={() => setTypeFilter("VIDEO")}
              className={`inline-flex items-center gap-1 px-3 py-1.5 font-semibold ${
                typeFilter === "VIDEO" ? "bg-[#D96B16] text-white" : "text-[#161412]"
              }`}
            >
              <Film className="h-3 w-3" />
              Videos ({videoCount})
            </button>
            <button
              type="button"
              onClick={() => setTypeFilter("IMAGE")}
              className={`inline-flex items-center gap-1 px-3 py-1.5 font-semibold ${
                typeFilter === "IMAGE" ? "bg-[#161412] text-white" : "text-[#161412]"
              }`}
            >
              <Camera className="h-3 w-3" />
              Photos ({photoCount})
            </button>
          </div>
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
              <span>Add Media</span>
            </button>
          )}
        </div>
      </div>

      {notice && (
        <div className="border border-[#D96B16] bg-[#FAF6EE] px-4 py-2.5 text-xs font-medium text-[#161412]">
          {notice}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 border border-[#E5DAC9] bg-[#FAF6EE] px-4 py-2.5 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search gallery title, caption, entity slug, URL..."
            className="w-64 border border-[#E5DAC9] bg-white px-2.5 py-1.5"
          />
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="border border-[#E5DAC9] bg-white px-2.5 py-1.5"
          >
            <option value="ALL">All Categories</option>
            {GALLERY_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
        {canEdit && selectedIds.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-semibold text-[#B4520B]">
              {selectedIds.length} selected:
            </span>
            <button
              type="button"
              onClick={() => void runBulkAction("PUBLISH")}
              className="border border-[#161412] bg-white px-2.5 py-1 font-semibold uppercase"
            >
              Publish
            </button>
            <button
              type="button"
              onClick={() => void runBulkAction("UNPUBLISH")}
              className="border border-[#E5DAC9] bg-white px-2.5 py-1 font-semibold uppercase"
            >
              Hide
            </button>
            <button
              type="button"
              onClick={() => void runBulkAction("FEATURE")}
              className="border border-[#D96B16] bg-white px-2.5 py-1 font-semibold uppercase"
            >
              Feature
            </button>
            <button
              type="button"
              onClick={() => void runBulkAction("UNFEATURE")}
              className="border border-[#E5DAC9] bg-white px-2.5 py-1 font-semibold uppercase"
            >
              Unfeature
            </button>
            <select
              value={bulkCategory}
              onChange={(e) => setBulkCategory(e.target.value)}
              className="border border-[#E5DAC9] bg-white px-2 py-1"
            >
              {GALLERY_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => void runBulkAction("SET_CATEGORY")}
              className="bg-[#161412] px-2.5 py-1 font-semibold text-white uppercase"
            >
              Set Category
            </button>
            <button
              type="button"
              onClick={() => setSelectedIds([])}
              className="px-2 py-1 text-[#59524C] underline"
            >
              Clear
            </button>
          </div>
        )}
      </div>

      {showAdd && (
        <form
          onSubmit={handleCreate}
          className="space-y-3 border border-[#D96B16] bg-[#FAF6EE] p-5 text-xs"
        >
          <p className="font-editorial text-xl font-semibold text-[#161412]">
            Add an Image or Video
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block font-semibold uppercase">Media Type</label>
              <select
                value={mediaType}
                onChange={(e) => {
                  setMediaType(e.target.value === "VIDEO" ? "VIDEO" : "IMAGE");
                  setFile(null);
                  setUrlInput("");
                }}
                className="mt-1 w-full border border-[#E5DAC9] bg-white px-3 py-2"
              >
                <option value="IMAGE">Image</option>
                <option value="VIDEO">Video</option>
              </select>
              <label className="mt-3 block font-semibold uppercase">
                Upload {mediaType === "VIDEO" ? "Video" : "Image"} File (
                {mediaType === "VIDEO"
                  ? "MP4/WebM, max 4 MB"
                  : "JPG/PNG/WebP/AVIF, max 4 MB"}
                )
              </label>
              <label className="mt-1 flex cursor-pointer items-center gap-2 border border-dashed border-[#D96B16] bg-white px-3 py-2">
                <Upload className="h-4 w-4 text-[#D96B16]" />
                <span>
                  {file
                    ? file.name
                    : `Choose ${mediaType === "VIDEO" ? "video" : "image"} file...`}
                </span>
                <input
                  type="file"
                  accept={
                    mediaType === "VIDEO"
                      ? "video/mp4,video/webm,.mp4,.webm"
                      : "image/jpeg,image/png,image/webp,image/avif"
                  }
                  onChange={(e) => setFile(e.target.files?.[0] || null)}
                  className="hidden"
                />
              </label>
            </div>
            <div>
              <label className="block font-semibold uppercase">
                Or Direct Media URL / Public Path
              </label>
              <input
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                disabled={Boolean(file)}
                placeholder={
                  mediaType === "VIDEO"
                    ? "https://.../safari-clip.mp4 or /images/gallery/..."
                    : "/images/..."
                }
                className="mt-1 w-full border border-[#E5DAC9] bg-white px-3 py-2 disabled:bg-[#F3ECE0]"
              />
              {mediaType === "VIDEO" && (
                <p className="mt-2 text-[11px] text-[#59524C]">
                  Use a direct MP4 or WebM file URL (or upload a clip up to 4 MB).
                </p>
              )}
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Title"
              className="border border-[#E5DAC9] bg-white px-3 py-2"
            />
            <input
              required
              value={altText}
              onChange={(e) => setAltText(e.target.value)}
              placeholder="Description / Alt Text"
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
          <div className="grid gap-3 sm:grid-cols-4">
            <input
              value={experienceSlug}
              onChange={(e) => setExperienceSlug(e.target.value)}
              placeholder="Experience slug (optional)"
              className="border border-[#E5DAC9] bg-white px-3 py-2"
            />
            <input
              value={accommodationSlug}
              onChange={(e) => setAccommodationSlug(e.target.value)}
              placeholder="Accommodation slug (optional)"
              className="border border-[#E5DAC9] bg-white px-3 py-2"
            />
            <input
              value={imageSource}
              onChange={(e) => setImageSource(e.target.value)}
              placeholder="Image source / photographer"
              className="border border-[#E5DAC9] bg-white px-3 py-2"
            />
            <input
              value={licenseInfo}
              onChange={(e) => setLicenseInfo(e.target.value)}
              placeholder="License / usage rights"
              className="border border-[#E5DAC9] bg-white px-3 py-2"
            />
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
        {visibleAssets.map((asset) => {
          const isEditing = editingId === asset.id;
          return (
            <div
              key={asset.id}
              className="flex flex-col border border-[#E5DAC9] bg-[#FAF6EE] text-xs"
            >
              <div className="relative aspect-[4/3] bg-[#161412]">
                {asset.mediaType.toUpperCase() === "VIDEO" ? (
                  <video
                    src={asset.url}
                    controls
                    playsInline
                    preload="metadata"
                    aria-label={asset.title || asset.altText}
                    className={`h-full w-full object-contain ${asset.isPublished ? "" : "opacity-45"}`}
                  />
                ) : (
                  <Image
                    src={asset.url}
                    alt={asset.altText}
                    fill
                    sizes="300px"
                    unoptimized={asset.url.startsWith("/api/media/") || asset.url.startsWith("http")}
                    className={`object-cover ${asset.isPublished ? "" : "opacity-45"}`}
                  />
                )}
                <span className="absolute left-2 top-2 flex items-center gap-1.5 bg-[#161412]/90 px-2 py-0.5 text-[10px] font-semibold text-[#EA7D19] uppercase">
                  {canEdit && (
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(asset.id)}
                      onChange={(e) =>
                        setSelectedIds((prev) =>
                          e.target.checked
                            ? [...prev, asset.id]
                            : prev.filter((id) => id !== asset.id)
                        )
                      }
                      aria-label={`Select ${asset.title || asset.altText}`}
                      className="accent-[#D96B16]"
                    />
                  )}
                  {asset.category || "Uncategorized"}
                </span>
                {asset.mediaType.toUpperCase() === "VIDEO" && (
                  <span className="absolute right-2 top-2 inline-flex items-center gap-1 bg-[#161412]/90 px-2 py-0.5 text-[10px] font-semibold text-white uppercase">
                    <Film className="h-3 w-3" />
                    Video
                  </span>
                )}
              </div>
              <div className="flex flex-1 flex-col p-3.5">
                {isEditing ? (
                  <div className="space-y-2">
                    <input
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      placeholder="Title"
                      className="w-full border border-[#E5DAC9] bg-white px-2 py-1"
                    />
                    <input
                      value={editAltText}
                      onChange={(e) => setEditAltText(e.target.value)}
                      placeholder="Alt text"
                      className="w-full border border-[#E5DAC9] bg-white px-2 py-1"
                    />
                    <textarea
                      rows={2}
                      value={editCaption}
                      onChange={(e) => setEditCaption(e.target.value)}
                      placeholder="Caption"
                      className="w-full border border-[#E5DAC9] bg-white px-2 py-1"
                    />
                    <div className="grid grid-cols-2 gap-1.5">
                      <select
                        value={editCategory}
                        onChange={(e) => setEditCategory(e.target.value)}
                        className="border border-[#E5DAC9] bg-white px-2 py-1"
                      >
                        {GALLERY_CATEGORIES.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                      <select
                        value={editMediaType}
                        onChange={(e) =>
                          setEditMediaType(e.target.value === "VIDEO" ? "VIDEO" : "IMAGE")
                        }
                        className="border border-[#E5DAC9] bg-white px-2 py-1"
                      >
                        <option value="IMAGE">Image</option>
                        <option value="VIDEO">Video</option>
                      </select>
                      <select
                        value={editDest}
                        onChange={(e) => setEditDest(e.target.value)}
                        className="border border-[#E5DAC9] bg-white px-2 py-1"
                      >
                        <option value="">No destination</option>
                        <option value="victoria-falls">Victoria Falls</option>
                        <option value="zambezi-national-park">Zambezi NP</option>
                        <option value="chobe-national-park">Chobe NP</option>
                      </select>
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                      <input
                        value={editExpSlug}
                        onChange={(e) => setEditExpSlug(e.target.value)}
                        placeholder="Experience slug"
                        className="border border-[#E5DAC9] bg-white px-2 py-1"
                      />
                      <input
                        value={editAccSlug}
                        onChange={(e) => setEditAccSlug(e.target.value)}
                        placeholder="Accommodation slug"
                        className="border border-[#E5DAC9] bg-white px-2 py-1"
                      />
                      <input
                        value={editImageSource}
                        onChange={(e) => setEditImageSource(e.target.value)}
                        placeholder="Image source"
                        className="border border-[#E5DAC9] bg-white px-2 py-1"
                      />
                      <input
                        value={editLicenseInfo}
                        onChange={(e) => setEditLicenseInfo(e.target.value)}
                        placeholder="License info"
                        className="border border-[#E5DAC9] bg-white px-2 py-1"
                      />
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <label className="flex items-center gap-1 text-[11px] text-[#59524C]">
                        Sort:
                        <input
                          type="number"
                          value={editSortOrder}
                          onChange={(e) => setEditSortOrder(e.target.value)}
                          className="w-16 border border-[#E5DAC9] bg-white px-2 py-0.5 text-[#161412]"
                        />
                      </label>
                      <div className="flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => void saveEdit(asset.id)}
                          disabled={savingId === asset.id}
                          className="inline-flex items-center gap-1 bg-[#161412] px-2.5 py-1 text-white"
                        >
                          <Check className="h-3 w-3" />
                          <span>Save</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="inline-flex items-center gap-1 border border-[#E5DAC9] bg-white px-2 py-1"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <>
                    <p className="font-semibold text-[#161412]">
                      {asset.title || asset.altText}
                    </p>
                    {asset.caption && (
                      <p className="mt-1 line-clamp-2 text-[#59524C]">
                        {asset.caption}
                      </p>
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
                          onClick={() => startEdit(asset)}
                          className="inline-flex items-center gap-1 border border-[#E5DAC9] bg-white px-2 py-1"
                        >
                          <Edit3 className="h-3 w-3" />
                          <span>Edit</span>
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
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
