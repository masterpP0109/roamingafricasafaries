"use client";

import { useState } from "react";
import { Edit3, Plus, Star, Trash2, X } from "lucide-react";
import { formatUsd } from "@/lib/money";
import { CmsMediaPicker } from "@/components/admin/CmsMediaPicker";

type Rec = Record<string, unknown>;

export function DestinationsAdminPanel({
  destinations,
  canEdit,
  onRefresh,
  onNotice,
}: {
  destinations: Rec[];
  canEdit: boolean;
  onRefresh: () => void;
  onNotice: (msg: string) => void;
}) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [country, setCountry] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [shortDesc, setShortDesc] = useState("");
  const [overview, setOverview] = useState("");
  const [bestPeriods, setBestPeriods] = useState("");
  const [wildlife, setWildlife] = useState("");
  const [access, setAccess] = useState("");
  const [practical, setPractical] = useState("");
  const [featuredImage, setFeaturedImage] = useState("");
  const [status, setStatus] = useState("PUBLISHED");

  function openEdit(d: Rec) {
    setEditingId(String(d.id));
    setName(String(d.name || ""));
    setCountry(String(d.country || ""));
    setSubtitle(String(d.subtitle || ""));
    setShortDesc(String(d.shortDescription || ""));
    setOverview(String(d.editorialOverview || ""));
    setBestPeriods(String(d.bestTravelPeriods || ""));
    setWildlife(String(d.wildlifeAndAttractions || ""));
    setAccess(String(d.transportAndAccess || ""));
    setPractical(String(d.practicalGuidance || ""));
    setFeaturedImage(String(d.featuredImage || ""));
    setStatus(String(d.status || "PUBLISHED"));
  }

  async function save(e: React.FormEvent, id: string) {
    e.preventDefault();
    const res = await fetch(`/api/admin/destinations/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        country,
        subtitle,
        shortDescription: shortDesc,
        editorialOverview: overview,
        bestTravelPeriods: bestPeriods,
        wildlifeAndAttractions: wildlife,
        transportAndAccess: access,
        practicalGuidance: practical,
        featuredImage,
        status,
      }),
    });
    if (res.ok) {
      setEditingId(null);
      onNotice(`Destination "${name}" updated.`);
      onRefresh();
    } else {
      onNotice("Unable to save destination changes.");
    }
  }

  return (
    <div className="space-y-4">
      <div className="border border-[#E5DAC9] bg-[#FAF6EE] p-4">
        <h2 className="font-editorial text-2xl font-semibold text-[#161412]">
          Destinations ({destinations.length})
        </h2>
        <p className="text-xs text-[#59524C]">
          Edit destination editorial copy, best travel periods, practical guidance, and hero photography.
        </p>
      </div>

      {destinations.map((d) => {
        const id = String(d.id);
        const isEditing = editingId === id;
        return (
          <div key={id} className="space-y-3 border border-[#E5DAC9] bg-[#FAF6EE] p-4 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-semibold text-[#B4520B] uppercase">
                  {String(d.country)} · {String(d.status)}
                </p>
                <p className="font-editorial text-2xl font-semibold text-[#161412]">
                  {String(d.name)}
                </p>
                <p className="text-[#59524C]">{String(d.shortDescription)}</p>
              </div>
              {canEdit && (
                <button
                  type="button"
                  onClick={() => (isEditing ? setEditingId(null) : openEdit(d))}
                  className="inline-flex items-center gap-1 border border-[#161412] bg-white px-3 py-1.5 font-semibold uppercase"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                  <span>{isEditing ? "Close" : "Edit Destination"}</span>
                </button>
              )}
            </div>

            {isEditing && (
              <form
                onSubmit={(e) => void save(e, id)}
                className="space-y-3 border border-[#D96B16] bg-white p-4"
              >
                <div className="grid gap-3 sm:grid-cols-3">
                  <input
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Name"
                    className="border border-[#E5DAC9] px-2.5 py-1.5 font-semibold"
                  />
                  <input
                    required
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    placeholder="Country"
                    className="border border-[#E5DAC9] px-2.5 py-1.5"
                  />
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="border border-[#E5DAC9] px-2.5 py-1.5"
                  >
                    <option value="PUBLISHED">PUBLISHED</option>
                    <option value="DRAFT">DRAFT</option>
                  </select>
                </div>
                <input
                  required
                  value={subtitle}
                  onChange={(e) => setSubtitle(e.target.value)}
                  placeholder="Subtitle"
                  className="w-full border border-[#E5DAC9] px-2.5 py-1.5"
                />
                <textarea
                  rows={2}
                  value={shortDesc}
                  onChange={(e) => setShortDesc(e.target.value)}
                  placeholder="Short description"
                  className="w-full border border-[#E5DAC9] px-2.5 py-1.5"
                />
                <textarea
                  rows={3}
                  value={overview}
                  onChange={(e) => setOverview(e.target.value)}
                  placeholder="Editorial overview"
                  className="w-full border border-[#E5DAC9] px-2.5 py-1.5"
                />
                <div className="grid gap-3 sm:grid-cols-2">
                  <textarea
                    rows={2}
                    value={bestPeriods}
                    onChange={(e) => setBestPeriods(e.target.value)}
                    placeholder="Best travel periods"
                    className="border border-[#E5DAC9] px-2.5 py-1.5"
                  />
                  <textarea
                    rows={2}
                    value={wildlife}
                    onChange={(e) => setWildlife(e.target.value)}
                    placeholder="Wildlife & attractions"
                    className="border border-[#E5DAC9] px-2.5 py-1.5"
                  />
                  <textarea
                    rows={2}
                    value={access}
                    onChange={(e) => setAccess(e.target.value)}
                    placeholder="Transport & access"
                    className="border border-[#E5DAC9] px-2.5 py-1.5"
                  />
                  <textarea
                    rows={2}
                    value={practical}
                    onChange={(e) => setPractical(e.target.value)}
                    placeholder="Practical guidance"
                    className="border border-[#E5DAC9] px-2.5 py-1.5"
                  />
                </div>
                <CmsMediaPicker
                  label="Destination Featured Image"
                  value={featuredImage}
                  onChange={setFeaturedImage}
                />
                <button
                  type="submit"
                  className="bg-[#161412] px-5 py-2 font-semibold text-white uppercase"
                >
                  Save Destination
                </button>
              </form>
            )}
          </div>
        );
      })}
    </div>
  );
}

export function JourneysAdminPanel({
  journeys,
  canEdit,
  onRefresh,
  onNotice,
}: {
  journeys: Rec[];
  canEdit: boolean;
  onRefresh: () => void;
  onNotice: (msg: string) => void;
}) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [days, setDays] = useState(3);
  const [nights, setNights] = useState(2);
  const [style, setStyle] = useState("");
  const [overview, setOverview] = useState("");
  const [routeOverview, setRouteOverview] = useState("");
  const [priceUsd, setPriceUsd] = useState("");
  const [pricingNote, setPricingNote] = useState("");
  const [highlightsText, setHighlightsText] = useState("");
  const [inclusionsText, setInclusionsText] = useState("");
  const [exclusionsText, setExclusionsText] = useState("");
  const [featuredImage, setFeaturedImage] = useState("");
  const [isFeatured, setIsFeatured] = useState(false);

  function openEdit(j: Rec) {
    setEditingId(String(j.id));
    setTitle(String(j.title || ""));
    setSubtitle(String(j.subtitle || ""));
    setDays(Number(j.durationDays || 3));
    setNights(Number(j.durationNights || 2));
    setStyle(String(j.travelStyle || ""));
    setOverview(String(j.overview || ""));
    setRouteOverview(String(j.routeOverview || ""));
    const cents = typeof j.indicativePriceCents === "number" ? j.indicativePriceCents : null;
    setPriceUsd(cents !== null ? (cents / 100).toFixed(cents % 100 === 0 ? 0 : 2) : "");
    setPricingNote(String(j.pricingNote || ""));
    setHighlightsText(Array.isArray(j.highlights) ? (j.highlights as string[]).join("\n") : "");
    setInclusionsText(Array.isArray(j.inclusions) ? (j.inclusions as string[]).join("\n") : "");
    setExclusionsText(Array.isArray(j.exclusions) ? (j.exclusions as string[]).join("\n") : "");
    setFeaturedImage(String(j.featuredImage || ""));
    setIsFeatured(Boolean(j.isFeatured));
  }

  async function save(e: React.FormEvent, id: string) {
    e.preventDefault();
    const numPrice = priceUsd.trim() ? Number(priceUsd.trim()) : null;
    const indicativePriceCents =
      numPrice !== null && Number.isFinite(numPrice) && numPrice >= 0
        ? Math.round(numPrice * 100)
        : null;
    const res = await fetch(`/api/admin/journeys/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        subtitle,
        durationDays: days,
        durationNights: nights,
        travelStyle: style,
        overview,
        routeOverview,
        indicativePriceCents,
        pricingNote,
        highlights: highlightsText.split("\n").map((s) => s.trim()).filter(Boolean),
        inclusions: inclusionsText.split("\n").map((s) => s.trim()).filter(Boolean),
        exclusions: exclusionsText.split("\n").map((s) => s.trim()).filter(Boolean),
        featuredImage,
        isFeatured,
      }),
    });
    if (res.ok) {
      setEditingId(null);
      onNotice(`Safari Journey "${title}" saved.`);
      onRefresh();
    } else {
      onNotice("Unable to update Safari Journey.");
    }
  }

  return (
    <div className="space-y-4">
      <div className="border border-[#E5DAC9] bg-[#FAF6EE] p-4">
        <h2 className="font-editorial text-2xl font-semibold text-[#161412]">
          Signature Safari Journeys ({journeys.length})
        </h2>
        <p className="text-xs text-[#59524C]">
          Edit multi-day itinerary copy, pricing, highlights, inclusions, exclusions, photos, and publish status.
        </p>
      </div>

      {journeys.map((j) => {
        const id = String(j.id);
        const isEditing = editingId === id;
        return (
          <div key={id} className="space-y-3 border border-[#E5DAC9] bg-[#FAF6EE] p-4 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="font-semibold text-[#B4520B] uppercase">
                  {String(j.status)} · {String(j.durationDays)} days /{" "}
                  {String(j.durationNights)} nights
                  {typeof j.indicativePriceCents === "number"
                    ? ` · From ${formatUsd(j.indicativePriceCents)}`
                    : ""}
                </p>
                <p className="font-editorial text-2xl font-semibold text-[#161412]">
                  {String(j.title)}
                </p>
                <p className="text-[#59524C]">{String(j.pricingNote)}</p>
              </div>
              {canEdit && (
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => (isEditing ? setEditingId(null) : openEdit(j))}
                    className="inline-flex items-center gap-1 border border-[#D96B16] bg-white px-3 py-1.5 font-semibold uppercase"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    <span>{isEditing ? "Close" : "Edit Package"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      const next = String(j.status) === "PUBLISHED" ? "DRAFT" : "PUBLISHED";
                      const r = await fetch(`/api/admin/journeys/${id}`, {
                        method: "PATCH",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ status: next }),
                      });
                      if (r.ok) {
                        onNotice(`Package updated to ${next}.`);
                        onRefresh();
                      }
                    }}
                    className="border border-[#161412] bg-white px-3 py-1.5 font-semibold uppercase"
                  >
                    {String(j.status) === "PUBLISHED" ? "Unpublish" : "Publish"}
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      const r = await fetch(`/api/admin/journeys/${id}`, { method: "POST" });
                      if (r.ok) {
                        onNotice("Package duplicated as draft.");
                        onRefresh();
                      }
                    }}
                    className="bg-[#161412] px-3 py-1.5 font-semibold text-[#FAF6EE] uppercase"
                  >
                    Duplicate
                  </button>
                </div>
              )}
            </div>

            {isEditing && (
              <form
                onSubmit={(e) => void save(e, id)}
                className="space-y-3 border border-[#D96B16] bg-white p-4"
              >
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <input
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Title"
                    className="border border-[#E5DAC9] px-2.5 py-1.5 font-semibold sm:col-span-2"
                  />
                  <input
                    value={priceUsd}
                    onChange={(e) => setPriceUsd(e.target.value)}
                    placeholder="Package Price USD"
                    className="border border-[#D96B16] px-2.5 py-1.5 font-semibold"
                  />
                  <input
                    value={style}
                    onChange={(e) => setStyle(e.target.value)}
                    placeholder="Travel style"
                    className="border border-[#E5DAC9] px-2.5 py-1.5"
                  />
                </div>
                <div className="grid gap-3 sm:grid-cols-4">
                  <input
                    value={subtitle}
                    onChange={(e) => setSubtitle(e.target.value)}
                    placeholder="Subtitle"
                    className="border border-[#E5DAC9] px-2.5 py-1.5 sm:col-span-2"
                  />
                  <input
                    type="number"
                    min={1}
                    value={days}
                    onChange={(e) => setDays(Number(e.target.value) || 1)}
                    placeholder="Days"
                    className="border border-[#E5DAC9] px-2.5 py-1.5"
                  />
                  <input
                    type="number"
                    min={0}
                    value={nights}
                    onChange={(e) => setNights(Number(e.target.value) || 0)}
                    placeholder="Nights"
                    className="border border-[#E5DAC9] px-2.5 py-1.5"
                  />
                </div>
                <input
                  value={pricingNote}
                  onChange={(e) => setPricingNote(e.target.value)}
                  placeholder="Pricing note"
                  className="w-full border border-[#E5DAC9] px-2.5 py-1.5"
                />
                <input
                  value={routeOverview}
                  onChange={(e) => setRouteOverview(e.target.value)}
                  placeholder="Route summary"
                  className="w-full border border-[#E5DAC9] px-2.5 py-1.5"
                />
                <textarea
                  rows={3}
                  value={overview}
                  onChange={(e) => setOverview(e.target.value)}
                  placeholder="Full overview"
                  className="w-full border border-[#E5DAC9] px-2.5 py-1.5"
                />
                <div className="grid gap-3 sm:grid-cols-3">
                  <textarea
                    rows={3}
                    value={highlightsText}
                    onChange={(e) => setHighlightsText(e.target.value)}
                    placeholder="Highlights (one per line)"
                    className="border border-[#E5DAC9] px-2.5 py-1.5"
                  />
                  <textarea
                    rows={3}
                    value={inclusionsText}
                    onChange={(e) => setInclusionsText(e.target.value)}
                    placeholder="Inclusions (one per line)"
                    className="border border-[#E5DAC9] px-2.5 py-1.5"
                  />
                  <textarea
                    rows={3}
                    value={exclusionsText}
                    onChange={(e) => setExclusionsText(e.target.value)}
                    placeholder="Exclusions (one per line)"
                    className="border border-[#E5DAC9] px-2.5 py-1.5"
                  />
                </div>
                <CmsMediaPicker
                  label="Journey Featured Photo"
                  value={featuredImage}
                  onChange={setFeaturedImage}
                />
                <div className="flex items-center justify-between pt-2">
                  <label className="inline-flex items-center gap-1.5 font-semibold">
                    <input
                      type="checkbox"
                      checked={isFeatured}
                      onChange={(e) => setIsFeatured(e.target.checked)}
                      className="accent-[#D96B16]"
                    />
                    <Star className="h-3.5 w-3.5 text-[#D96B16]" />
                    <span>Featured Journey</span>
                  </label>
                  <button
                    type="submit"
                    className="bg-[#161412] px-5 py-2 font-semibold text-white uppercase"
                  >
                    Save Journey
                  </button>
                </div>
              </form>
            )}
          </div>
        );
      })}
    </div>
  );
}

export function JournalAdminPanel({
  articles,
  canEdit,
  onRefresh,
  onNotice,
}: {
  articles: Rec[];
  canEdit: boolean;
  onRefresh: () => void;
  onNotice: (msg: string) => void;
}) {
  const [showNew, setShowNew] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [slug, setSlug] = useState("");
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Planning Guide");
  const [excerpt, setExcerpt] = useState("");
  const [content, setContent] = useState("");
  const [featuredImage, setFeaturedImage] = useState("/images/hero-victoria-falls.jpg");
  const [authorName, setAuthorName] = useState("Victoria Falls Safari Desk");
  const [status, setStatus] = useState("PUBLISHED");

  function openEdit(a: Rec) {
    setEditingId(String(a.id));
    setShowNew(false);
    setTitle(String(a.title || ""));
    setCategory(String(a.category || "Planning Guide"));
    setExcerpt(String(a.excerpt || ""));
    setContent(String(a.content || ""));
    setFeaturedImage(String(a.featuredImage || "/images/hero-victoria-falls.jpg"));
    setAuthorName(String(a.authorName || "Victoria Falls Safari Desk"));
    setStatus(String(a.status || "PUBLISHED"));
  }

  async function saveNew(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/journal", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        slug:
          slug.trim() ||
          title
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-|-$/g, ""),
        title,
        category,
        excerpt,
        content,
        featuredImage,
        authorName,
        status,
      }),
    });
    if (res.ok) {
      setShowNew(false);
      setTitle("");
      setSlug("");
      setExcerpt("");
      setContent("");
      onNotice("Journal article created.");
      onRefresh();
    } else {
      onNotice("Unable to create journal article.");
    }
  }

  async function saveEdit(e: React.FormEvent, id: string) {
    e.preventDefault();
    const res = await fetch(`/api/admin/journal/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        category,
        excerpt,
        content,
        featuredImage,
        authorName,
        status,
      }),
    });
    if (res.ok) {
      setEditingId(null);
      onNotice("Journal article updated.");
      onRefresh();
    }
  }

  async function remove(id: string) {
    if (!window.confirm("Delete this journal article?")) return;
    const res = await fetch(`/api/admin/journal/${id}`, { method: "DELETE" });
    if (res.ok) {
      onNotice("Journal article deleted.");
      onRefresh();
    }
  }

  return (
    <div className="space-y-4 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-3 border border-[#E5DAC9] bg-[#FAF6EE] p-4">
        <div>
          <h2 className="font-editorial text-2xl font-semibold text-[#161412]">
            Travel Journal Articles ({articles.length})
          </h2>
        </div>
        {canEdit && (
          <button
            type="button"
            onClick={() => {
              setEditingId(null);
              setShowNew((p) => !p);
            }}
            className="inline-flex items-center gap-1 bg-[#D96B16] px-4 py-1.5 font-semibold text-white uppercase"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>New Article</span>
          </button>
        )}
      </div>

      {showNew && (
        <form onSubmit={saveNew} className="space-y-3 border border-[#D96B16] bg-[#FAF6EE] p-4">
          <div className="grid gap-3 sm:grid-cols-3">
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Title"
              className="border border-[#E5DAC9] bg-white px-2.5 py-1.5"
            />
            <input
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder="url-slug (optional)"
              className="border border-[#E5DAC9] bg-white px-2.5 py-1.5"
            />
            <input
              required
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="Category"
              className="border border-[#E5DAC9] bg-white px-2.5 py-1.5"
            />
          </div>
          <input
            required
            value={excerpt}
            onChange={(e) => setExcerpt(e.target.value)}
            placeholder="Short excerpt (10+ characters)"
            className="w-full border border-[#E5DAC9] bg-white px-2.5 py-1.5"
          />
          <textarea
            required
            rows={4}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Full article content..."
            className="w-full border border-[#E5DAC9] bg-white px-2.5 py-1.5"
          />
          <CmsMediaPicker label="Article Photo" value={featuredImage} onChange={setFeaturedImage} />
          <button type="submit" className="bg-[#161412] px-4 py-2 font-semibold text-white uppercase">
            Publish Article
          </button>
        </form>
      )}

      {articles.map((a) => {
        const id = String(a.id);
        const isEditing = editingId === id;
        return (
          <div key={id} className="space-y-3 border border-[#E5DAC9] bg-[#FAF6EE] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-[#B4520B] uppercase">
                  {String(a.category)} · {String(a.status)}
                </p>
                <p className="font-editorial text-2xl font-semibold text-[#161412]">
                  {String(a.title)}
                </p>
              </div>
              {canEdit && (
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => (isEditing ? setEditingId(null) : openEdit(a))}
                    className="inline-flex items-center gap-1 border border-[#161412] bg-white px-3 py-1 font-semibold uppercase"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    <span>{isEditing ? "Close" : "Edit"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => void remove(id)}
                    className="text-red-700"
                    aria-label="Delete article"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>

            {isEditing && (
              <form
                onSubmit={(e) => void saveEdit(e, id)}
                className="space-y-3 border border-[#D96B16] bg-white p-4"
              >
                <div className="grid gap-3 sm:grid-cols-3">
                  <input
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="border border-[#E5DAC9] px-2.5 py-1.5 font-semibold"
                  />
                  <input
                    required
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="border border-[#E5DAC9] px-2.5 py-1.5"
                  />
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="border border-[#E5DAC9] px-2.5 py-1.5"
                  >
                    <option value="PUBLISHED">PUBLISHED</option>
                    <option value="DRAFT">DRAFT</option>
                  </select>
                </div>
                <input
                  required
                  value={excerpt}
                  onChange={(e) => setExcerpt(e.target.value)}
                  className="w-full border border-[#E5DAC9] px-2.5 py-1.5"
                />
                <textarea
                  required
                  rows={4}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  className="w-full border border-[#E5DAC9] px-2.5 py-1.5"
                />
                <CmsMediaPicker label="Article Photo" value={featuredImage} onChange={setFeaturedImage} />
                <button type="submit" className="bg-[#161412] px-4 py-2 font-semibold text-white uppercase">
                  Save Article
                </button>
              </form>
            )}
          </div>
        );
      })}
    </div>
  );
}

export function ReviewsAdminPanel({
  reviews,
  canEdit,
  onRefresh,
  onNotice,
}: {
  reviews: Rec[];
  canEdit: boolean;
  onRefresh: () => void;
  onNotice: (msg: string) => void;
}) {
  const [showNew, setShowNew] = useState(false);
  const [guestName, setGuestName] = useState("");
  const [guestOrigin, setGuestOrigin] = useState("");
  const [platformName, setPlatformName] = useState("Google Reviews");
  const [quote, setQuote] = useState("");
  const [rating, setRating] = useState(5);

  async function createReview(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        guestName,
        guestOrigin: guestOrigin || undefined,
        platformName,
        rating,
        quote,
        isVerified: true,
        status: "PUBLISHED",
      }),
    });
    if (res.ok) {
      setShowNew(false);
      setGuestName("");
      setGuestOrigin("");
      setQuote("");
      onNotice("Traveller review added.");
      onRefresh();
    } else {
      onNotice("Could not add review.");
    }
  }

  return (
    <div className="space-y-4 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-3 border border-[#E5DAC9] bg-[#FAF6EE] p-4">
        <div>
          <h2 className="font-editorial text-2xl font-semibold text-[#161412]">
            Verified Traveller Reviews ({reviews.length})
          </h2>
        </div>
        {canEdit && (
          <button
            type="button"
            onClick={() => setShowNew((p) => !p)}
            className="inline-flex items-center gap-1 bg-[#D96B16] px-4 py-1.5 font-semibold text-white uppercase"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Review</span>
          </button>
        )}
      </div>

      {showNew && (
        <form onSubmit={createReview} className="space-y-3 border border-[#D96B16] bg-[#FAF6EE] p-4">
          <div className="grid gap-3 sm:grid-cols-4">
            <input
              required
              value={guestName}
              onChange={(e) => setGuestName(e.target.value)}
              placeholder="Guest Name"
              className="border border-[#E5DAC9] bg-white px-2.5 py-1.5"
            />
            <input
              value={guestOrigin}
              onChange={(e) => setGuestOrigin(e.target.value)}
              placeholder="Country / City"
              className="border border-[#E5DAC9] bg-white px-2.5 py-1.5"
            />
            <input
              required
              value={platformName}
              onChange={(e) => setPlatformName(e.target.value)}
              placeholder="Platform (e.g. TripAdvisor)"
              className="border border-[#E5DAC9] bg-white px-2.5 py-1.5"
            />
            <input
              type="number"
              min={1}
              max={5}
              value={rating}
              onChange={(e) => setRating(Number(e.target.value) || 5)}
              className="border border-[#E5DAC9] bg-white px-2.5 py-1.5"
            />
          </div>
          <textarea
            required
            rows={3}
            value={quote}
            onChange={(e) => setQuote(e.target.value)}
            placeholder="Verified guest testimonial..."
            className="w-full border border-[#E5DAC9] bg-white px-2.5 py-1.5"
          />
          <button type="submit" className="bg-[#161412] px-4 py-2 font-semibold text-white uppercase">
            Save Review
          </button>
        </form>
      )}

      {reviews.map((r) => {
        const id = String(r.id);
        return (
          <div key={id} className="flex flex-wrap items-start justify-between gap-3 border border-[#E5DAC9] bg-[#FAF6EE] p-4">
            <div>
              <p className="font-semibold text-[#161412]">
                {String(r.guestName)} · {String(r.platformName)} · {String(r.status)}
              </p>
              <p className="mt-1 text-[#59524C]">&ldquo;{String(r.quote)}&rdquo;</p>
            </div>
            {canEdit && (
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={async () => {
                    const nextStatus = String(r.status) === "PUBLISHED" ? "DRAFT" : "PUBLISHED";
                    const res = await fetch(`/api/admin/reviews/${id}`, {
                      method: "PATCH",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ status: nextStatus }),
                    });
                    if (res.ok) onRefresh();
                  }}
                  className="border border-[#161412] bg-white px-2.5 py-1 font-semibold uppercase"
                >
                  {String(r.status) === "PUBLISHED" ? "Hide" : "Publish"}
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    if (!window.confirm("Delete review?")) return;
                    const res = await fetch(`/api/admin/reviews/${id}`, { method: "DELETE" });
                    if (res.ok) onRefresh();
                  }}
                  className="text-red-700"
                  aria-label="Delete review"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

export function SuppliersAdminPanel({
  suppliers,
  canEdit,
  onRefresh,
  onNotice,
}: {
  suppliers: Rec[];
  canEdit: boolean;
  onRefresh: () => void;
  onNotice: (msg: string) => void;
}) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [verificationStatus, setVerificationStatus] = useState("VERIFIED");
  const [notes, setNotes] = useState("");

  function openEdit(s: Rec) {
    setEditingId(String(s.id));
    setName(String(s.name || ""));
    setContactEmail(String(s.contactEmail || ""));
    setContactPhone(String(s.contactPhone || ""));
    setWebsiteUrl(String(s.websiteUrl || ""));
    setVerificationStatus(String(s.verificationStatus || "PENDING_REVIEW"));
    setNotes(String(s.internalNotes || ""));
  }

  async function save(e: React.FormEvent, id: string) {
    e.preventDefault();
    const res = await fetch(`/api/admin/suppliers/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        contactEmail: contactEmail || null,
        contactPhone: contactPhone || null,
        websiteUrl: websiteUrl || null,
        verificationStatus,
        internalNotes: notes || null,
      }),
    });
    if (res.ok) {
      setEditingId(null);
      onNotice(`Supplier "${name}" updated.`);
      onRefresh();
    }
  }

  return (
    <div className="space-y-3 text-xs">
      <div className="border border-[#E5DAC9] bg-[#FAF6EE] p-4">
        <h2 className="font-editorial text-2xl font-semibold text-[#161412]">
          Operators &amp; Suppliers ({suppliers.length})
        </h2>
      </div>
      {suppliers.map((s) => {
        const id = String(s.id);
        const isEditing = editingId === id;
        return (
          <div key={id} className="space-y-3 border border-[#E5DAC9] bg-[#FAF6EE] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-sm font-semibold text-[#161412]">{String(s.name)}</p>
                <p className="text-[#59524C]">
                  Status: {String(s.verificationStatus)}
                  {s.websiteUrl ? ` · ${String(s.websiteUrl)}` : ""}
                </p>
              </div>
              {canEdit && (
                <button
                  type="button"
                  onClick={() => (isEditing ? setEditingId(null) : openEdit(s))}
                  className="inline-flex items-center gap-1 border border-[#161412] bg-white px-3 py-1 font-semibold uppercase"
                >
                  {isEditing ? <X className="h-3.5 w-3.5" /> : <Edit3 className="h-3.5 w-3.5" />}
                  <span>{isEditing ? "Close" : "Edit"}</span>
                </button>
              )}
            </div>
            {isEditing && (
              <form
                onSubmit={(e) => void save(e, id)}
                className="grid gap-3 border border-[#D96B16] bg-white p-3 sm:grid-cols-2"
              >
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Supplier Name"
                  className="border border-[#E5DAC9] px-2.5 py-1.5"
                />
                <input
                  value={websiteUrl}
                  onChange={(e) => setWebsiteUrl(e.target.value)}
                  placeholder="https://..."
                  className="border border-[#E5DAC9] px-2.5 py-1.5"
                />
                <input
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  placeholder="Email"
                  className="border border-[#E5DAC9] px-2.5 py-1.5"
                />
                <input
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  placeholder="Phone"
                  className="border border-[#E5DAC9] px-2.5 py-1.5"
                />
                <select
                  value={verificationStatus}
                  onChange={(e) => setVerificationStatus(e.target.value)}
                  className="border border-[#E5DAC9] px-2.5 py-1.5"
                >
                  <option value="VERIFIED">VERIFIED</option>
                  <option value="PENDING_REVIEW">PENDING_REVIEW</option>
                </select>
                <input
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Internal notes"
                  className="border border-[#E5DAC9] px-2.5 py-1.5"
                />
                <div className="sm:col-span-2">
                  <button type="submit" className="bg-[#161412] px-4 py-1.5 font-semibold text-white uppercase">
                    Save Supplier
                  </button>
                </div>
              </form>
            )}
          </div>
        );
      })}
    </div>
  );
}
