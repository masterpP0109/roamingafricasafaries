"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, Edit3, Plus, Star, Trash2, X } from "lucide-react";
import { formatUsd } from "@/lib/money";
import { CmsMediaPicker } from "@/components/admin/CmsMediaPicker";
import { CmsGalleryManager } from "@/components/admin/CmsGalleryManager";

type Rec = Record<string, unknown>;
type FaqRow = { question: string; answer: string };
type DayRow = {
  dayNumber: number;
  title: string;
  destinationName: string;
  editorialDescription: string;
  morningActivities: string;
  afternoonActivities: string;
  eveningActivities: string;
  accommodationNote: string;
  meals: string;
  transport: string;
  estimatedTravelDuration: string;
  imageUrl: string;
  practicalNotes: string;
};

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
  const [reasonsText, setReasonsText] = useState("");
  const [geography, setGeography] = useState("");
  const [seasonal, setSeasonal] = useState("");
  const [faqs, setFaqs] = useState<FaqRow[]>([]);
  const [sortOrderStr, setSortOrderStr] = useState("0");
  const [seoTitle, setSeoTitle] = useState("");
  const [seoDescription, setSeoDescription] = useState("");
  const [ogImage, setOgImage] = useState("");
  const [featuredImage, setFeaturedImage] = useState("");
  const [galleryImages, setGalleryImages] = useState<string[]>([]);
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
    setReasonsText(
      Array.isArray(d.reasonsToVisit) ? (d.reasonsToVisit as string[]).join("\n") : ""
    );
    setGeography(String(d.geographyAndLocation || ""));
    setSeasonal(String(d.seasonalConsiderations || ""));
    setFaqs(
      Array.isArray(d.faqs)
        ? (d.faqs as Array<{ question?: string; answer?: string }>).map((f) => ({
            question: String(f.question || ""),
            answer: String(f.answer || ""),
          }))
        : []
    );
    setSortOrderStr(String(d.sortOrder ?? 0));
    setSeoTitle(String(d.seoTitle || ""));
    setSeoDescription(String(d.seoDescription || ""));
    setOgImage(String(d.ogImage || ""));
    setFeaturedImage(String(d.featuredImage || ""));
    setGalleryImages(Array.isArray(d.galleryImages) ? (d.galleryImages as string[]) : []);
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
        reasonsToVisit: reasonsText.split("\n").map((s) => s.trim()).filter(Boolean),
        geographyAndLocation: geography,
        bestTravelPeriods: bestPeriods,
        seasonalConsiderations: seasonal,
        wildlifeAndAttractions: wildlife,
        transportAndAccess: access,
        practicalGuidance: practical,
        faqs: faqs
          .map((f) => ({ question: f.question.trim(), answer: f.answer.trim() }))
          .filter((f) => f.question.length >= 2 && f.answer.length >= 2),
        sortOrder: Number.parseInt(sortOrderStr, 10) || 0,
        seoTitle: seoTitle.trim() || null,
        seoDescription: seoDescription.trim() || null,
        ogImage: ogImage.trim() || null,
        featuredImage,
        galleryImages,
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
                  <textarea
                    rows={2}
                    value={geography}
                    onChange={(e) => setGeography(e.target.value)}
                    placeholder="Geography & location context"
                    className="border border-[#E5DAC9] px-2.5 py-1.5"
                  />
                  <textarea
                    rows={2}
                    value={seasonal}
                    onChange={(e) => setSeasonal(e.target.value)}
                    placeholder="Seasonal considerations (high/low water, rains)"
                    className="border border-[#E5DAC9] px-2.5 py-1.5"
                  />
                </div>
                <textarea
                  rows={3}
                  value={reasonsText}
                  onChange={(e) => setReasonsText(e.target.value)}
                  placeholder="Reasons to visit (one highlight per line)"
                  className="w-full border border-[#E5DAC9] px-2.5 py-1.5"
                />
                <div className="space-y-2 border border-[#E5DAC9] bg-[#FAF6EE] p-3">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold uppercase text-[#161412]">
                      Destination FAQs ({faqs.length})
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setFaqs((prev) => [...prev, { question: "", answer: "" }])
                      }
                      className="inline-flex items-center gap-1 border border-[#161412] bg-white px-2 py-1 text-[11px] font-semibold uppercase"
                    >
                      <Plus className="h-3 w-3" />
                      <span>Add FAQ</span>
                    </button>
                  </div>
                  {faqs.map((faq, idx) => (
                    <div
                      key={idx}
                      className="grid gap-2 border border-[#E5DAC9] bg-white p-2 sm:grid-cols-12"
                    >
                      <input
                        value={faq.question}
                        onChange={(e) =>
                          setFaqs((prev) =>
                            prev.map((row, i) =>
                              i === idx ? { ...row, question: e.target.value } : row
                            )
                          )
                        }
                        placeholder="Question"
                        className="border border-[#E5DAC9] px-2 py-1 sm:col-span-5"
                      />
                      <input
                        value={faq.answer}
                        onChange={(e) =>
                          setFaqs((prev) =>
                            prev.map((row, i) =>
                              i === idx ? { ...row, answer: e.target.value } : row
                            )
                          )
                        }
                        placeholder="Answer"
                        className="border border-[#E5DAC9] px-2 py-1 sm:col-span-6"
                      />
                      <button
                        type="button"
                        onClick={() => setFaqs((prev) => prev.filter((_, i) => i !== idx))}
                        className="flex items-center justify-center border border-red-200 px-2 py-1 text-red-700 sm:col-span-1"
                        title="Remove FAQ"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
                <div className="grid gap-3 sm:grid-cols-4">
                  <input
                    type="number"
                    min={0}
                    value={sortOrderStr}
                    onChange={(e) => setSortOrderStr(e.target.value)}
                    placeholder="Sort order"
                    className="border border-[#E5DAC9] px-2.5 py-1.5"
                  />
                  <input
                    value={seoTitle}
                    onChange={(e) => setSeoTitle(e.target.value)}
                    placeholder="SEO Title override"
                    className="border border-[#E5DAC9] px-2.5 py-1.5"
                  />
                  <input
                    value={seoDescription}
                    onChange={(e) => setSeoDescription(e.target.value)}
                    placeholder="SEO Meta Description"
                    className="border border-[#E5DAC9] px-2.5 py-1.5"
                  />
                  <input
                    value={ogImage}
                    onChange={(e) => setOgImage(e.target.value)}
                    placeholder="OG Social Image URL"
                    className="border border-[#E5DAC9] px-2.5 py-1.5"
                  />
                </div>
                <CmsMediaPicker
                  label="Destination Featured Image"
                  value={featuredImage}
                  onChange={setFeaturedImage}
                />
                <CmsGalleryManager
                  label="Destination Photo Gallery"
                  images={galleryImages}
                  featuredImage={featuredImage}
                  onChange={setGalleryImages}
                  onSetFeatured={setFeaturedImage}
                  defaultCategory={name || "Victoria Falls"}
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
  const [showNew, setShowNew] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newSlug, setNewSlug] = useState("");
  const [newSubtitle, setNewSubtitle] = useState("");
  const [newDays, setNewDays] = useState(3);
  const [newNights, setNewNights] = useState(2);
  const [newStyle, setNewStyle] = useState("Tailored Luxury Safari");
  const [newPriceUsd, setNewPriceUsd] = useState("");
  const [newRouteOverview, setNewRouteOverview] = useState("");
  const [newOverview, setNewOverview] = useState("");
  const [newFeaturedImage, setNewFeaturedImage] = useState("/images/water-zambezi-sunset.jpg");

  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [days, setDays] = useState(3);
  const [nights, setNights] = useState(2);
  const [style, setStyle] = useState("");
  const [startLocation, setStartLocation] = useState("");
  const [endLocation, setEndLocation] = useState("");
  const [suitableForText, setSuitableForText] = useState("");
  const [motivations, setMotivations] = useState<string[]>([]);
  const [overview, setOverview] = useState("");
  const [routeOverview, setRouteOverview] = useState("");
  const [seasonalNotes, setSeasonalNotes] = useState("");
  const [bookingConditions, setBookingConditions] = useState("");
  const [priceUsd, setPriceUsd] = useState("");
  const [pricingNote, setPricingNote] = useState("");
  const [isIndicativeOnly, setIsIndicativeOnly] = useState(true);
  const [highlightsText, setHighlightsText] = useState("");
  const [inclusionsText, setInclusionsText] = useState("");
  const [exclusionsText, setExclusionsText] = useState("");
  const [faqs, setFaqs] = useState<FaqRow[]>([]);
  const [itineraryDays, setItineraryDays] = useState<DayRow[]>([]);
  const [seoTitle, setSeoTitle] = useState("");
  const [seoDescription, setSeoDescription] = useState("");
  const [ogImage, setOgImage] = useState("");
  const [featuredImage, setFeaturedImage] = useState("");
  const [galleryImages, setGalleryImages] = useState<string[]>([]);
  const [isFeatured, setIsFeatured] = useState(false);

  function openEdit(j: Rec) {
    setEditingId(String(j.id));
    setShowNew(false);
    setTitle(String(j.title || ""));
    setSubtitle(String(j.subtitle || ""));
    setDays(Number(j.durationDays || 3));
    setNights(Number(j.durationNights || 2));
    setStyle(String(j.travelStyle || ""));
    setStartLocation(String(j.startLocation || ""));
    setEndLocation(String(j.endLocation || ""));
    setSuitableForText(
      Array.isArray(j.suitableFor) ? (j.suitableFor as string[]).join(", ") : ""
    );
    setMotivations(Array.isArray(j.motivations) ? (j.motivations as string[]) : []);
    setOverview(String(j.overview || ""));
    setRouteOverview(String(j.routeOverview || ""));
    setSeasonalNotes(String(j.seasonalNotes || ""));
    setBookingConditions(String(j.bookingConditions || ""));
    const cents = typeof j.indicativePriceCents === "number" ? j.indicativePriceCents : null;
    setPriceUsd(cents !== null ? (cents / 100).toFixed(cents % 100 === 0 ? 0 : 2) : "");
    setPricingNote(String(j.pricingNote || ""));
    setIsIndicativeOnly(j.isIndicativeOnly !== false);
    setHighlightsText(Array.isArray(j.highlights) ? (j.highlights as string[]).join("\n") : "");
    setInclusionsText(Array.isArray(j.inclusions) ? (j.inclusions as string[]).join("\n") : "");
    setExclusionsText(Array.isArray(j.exclusions) ? (j.exclusions as string[]).join("\n") : "");
    setFaqs(
      Array.isArray(j.faqs)
        ? (j.faqs as Array<{ question?: string; answer?: string }>).map((f) => ({
            question: String(f.question || ""),
            answer: String(f.answer || ""),
          }))
        : []
    );
    setItineraryDays(
      Array.isArray(j.days)
        ? (j.days as Array<Record<string, unknown>>).map((d, idx) => ({
            dayNumber: Number(d.dayNumber || idx + 1),
            title: String(d.title || `Day ${idx + 1}`),
            destinationName: String(d.destinationName || "Victoria Falls"),
            editorialDescription: String(d.editorialDescription || ""),
            morningActivities: String(d.morningActivities || ""),
            afternoonActivities: String(d.afternoonActivities || ""),
            eveningActivities: String(d.eveningActivities || ""),
            accommodationNote: String(d.accommodationNote || ""),
            meals: String(d.meals || ""),
            transport: String(d.transport || ""),
            estimatedTravelDuration: String(d.estimatedTravelDuration || ""),
            imageUrl: String(d.imageUrl || ""),
            practicalNotes: String(d.practicalNotes || ""),
          }))
        : []
    );
    setSeoTitle(String(j.seoTitle || ""));
    setSeoDescription(String(j.seoDescription || ""));
    setOgImage(String(j.ogImage || ""));
    setFeaturedImage(String(j.featuredImage || ""));
    setGalleryImages(Array.isArray(j.galleryImages) ? (j.galleryImages as string[]) : []);
    setIsFeatured(Boolean(j.isFeatured));
  }

  async function createJourney(e: React.FormEvent) {
    e.preventDefault();
    const numPrice = newPriceUsd.trim() ? Number(newPriceUsd.trim()) : null;
    const indicativePriceCents =
      numPrice !== null && Number.isFinite(numPrice) && numPrice >= 0
        ? Math.round(numPrice * 100)
        : null;
    const derivedSlug =
      newSlug.trim() ||
      newTitle
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
    const res = await fetch("/api/admin/journeys", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        slug: derivedSlug,
        title: newTitle.trim(),
        subtitle: newSubtitle.trim(),
        durationDays: newDays,
        durationNights: newNights,
        travelStyle: newStyle.trim(),
        overview: newOverview.trim(),
        routeOverview: newRouteOverview.trim(),
        indicativePriceCents,
        featuredImage: newFeaturedImage.trim() || "/images/water-zambezi-sunset.jpg",
        status: "DRAFT",
      }),
    });
    if (res.ok) {
      setShowNew(false);
      setNewTitle("");
      setNewSlug("");
      setNewSubtitle("");
      setNewOverview("");
      setNewRouteOverview("");
      setNewPriceUsd("");
      onNotice(`Safari Journey "${newTitle}" created as DRAFT.`);
      onRefresh();
    } else {
      onNotice("Unable to create Safari Journey. Verify title, subtitle, overview & route.");
    }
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
        startLocation,
        endLocation,
        suitableFor: suitableForText.split(",").map((s) => s.trim()).filter(Boolean),
        motivations,
        overview,
        routeOverview,
        seasonalNotes,
        bookingConditions,
        indicativePriceCents,
        pricingNote,
        isIndicativeOnly,
        highlights: highlightsText.split("\n").map((s) => s.trim()).filter(Boolean),
        inclusions: inclusionsText.split("\n").map((s) => s.trim()).filter(Boolean),
        exclusions: exclusionsText.split("\n").map((s) => s.trim()).filter(Boolean),
        faqs: faqs
          .map((f) => ({ question: f.question.trim(), answer: f.answer.trim() }))
          .filter((f) => f.question.length >= 2 && f.answer.length >= 2),
        days: itineraryDays
          .filter((d) => d.title.trim().length >= 2)
          .map((d, idx) => ({
            dayNumber: idx + 1,
            title: d.title.trim(),
            destinationName: d.destinationName.trim() || "Victoria Falls",
            editorialDescription: d.editorialDescription.trim(),
            morningActivities: d.morningActivities.trim(),
            afternoonActivities: d.afternoonActivities.trim(),
            eveningActivities: d.eveningActivities.trim(),
            accommodationNote: d.accommodationNote.trim(),
            meals: d.meals.trim(),
            transport: d.transport.trim(),
            estimatedTravelDuration: d.estimatedTravelDuration.trim(),
            imageUrl: d.imageUrl.trim() || null,
            practicalNotes: d.practicalNotes.trim() || null,
          })),
        seoTitle: seoTitle.trim() || null,
        seoDescription: seoDescription.trim() || null,
        ogImage: ogImage.trim() || null,
        featuredImage,
        galleryImages,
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

  function moveItineraryDay(index: number, delta: -1 | 1) {
    const target = index + delta;
    if (target < 0 || target >= itineraryDays.length) return;
    setItineraryDays((prev) => {
      const next = [...prev];
      const [item] = next.splice(index, 1);
      next.splice(target, 0, item);
      return next.map((d, i) => ({ ...d, dayNumber: i + 1 }));
    });
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border border-[#E5DAC9] bg-[#FAF6EE] p-4">
        <div>
          <h2 className="font-editorial text-2xl font-semibold text-[#161412]">
            Signature Safari Journeys ({journeys.length})
          </h2>
          <p className="text-xs text-[#59524C]">
            Create &amp; edit multi-day itinerary copy, day-by-day plans, galleries, pricing, highlights, inclusions, and SEO.
          </p>
        </div>
        {canEdit && (
          <button
            type="button"
            onClick={() => setShowNew((p) => !p)}
            className="inline-flex items-center gap-1 bg-[#D96B16] px-4 py-1.5 text-xs font-semibold text-white uppercase"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>New Safari Journey</span>
          </button>
        )}
      </div>

      {showNew && (
        <form
          onSubmit={createJourney}
          className="space-y-3 border border-[#D96B16] bg-[#FAF6EE] p-4 text-xs"
        >
          <p className="font-editorial text-xl font-semibold text-[#161412]">
            Create New Safari Journey Package
          </p>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <input
              required
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Journey Title"
              className="border border-[#E5DAC9] bg-white px-2.5 py-1.5 font-semibold"
            />
            <input
              value={newSlug}
              onChange={(e) => setNewSlug(e.target.value)}
              placeholder="url-slug (auto if empty)"
              className="border border-[#E5DAC9] bg-white px-2.5 py-1.5"
            />
            <input
              required
              value={newStyle}
              onChange={(e) => setNewStyle(e.target.value)}
              placeholder="Travel Style"
              className="border border-[#E5DAC9] bg-white px-2.5 py-1.5"
            />
            <input
              value={newPriceUsd}
              onChange={(e) => setNewPriceUsd(e.target.value)}
              placeholder="Indicative USD"
              className="border border-[#D96B16] bg-white px-2.5 py-1.5 font-semibold"
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-4">
            <input
              required
              value={newSubtitle}
              onChange={(e) => setNewSubtitle(e.target.value)}
              placeholder="Subtitle"
              className="border border-[#E5DAC9] bg-white px-2.5 py-1.5 sm:col-span-2"
            />
            <input
              type="number"
              min={1}
              value={newDays}
              onChange={(e) => setNewDays(Number(e.target.value) || 1)}
              placeholder="Days"
              className="border border-[#E5DAC9] bg-white px-2.5 py-1.5"
            />
            <input
              type="number"
              min={0}
              value={newNights}
              onChange={(e) => setNewNights(Number(e.target.value) || 0)}
              placeholder="Nights"
              className="border border-[#E5DAC9] bg-white px-2.5 py-1.5"
            />
          </div>
          <input
            required
            value={newRouteOverview}
            onChange={(e) => setNewRouteOverview(e.target.value)}
            placeholder="Route overview (e.g. Victoria Falls -> Chobe -> Zambezi)"
            className="w-full border border-[#E5DAC9] bg-white px-2.5 py-1.5"
          />
          <textarea
            required
            rows={3}
            value={newOverview}
            onChange={(e) => setNewOverview(e.target.value)}
            placeholder="Editorial journey overview (10+ chars)..."
            className="w-full border border-[#E5DAC9] bg-white px-2.5 py-1.5"
          />
          <CmsMediaPicker
            label="Journey Hero Photo"
            value={newFeaturedImage}
            onChange={setNewFeaturedImage}
          />
          <button
            type="submit"
            className="bg-[#161412] px-5 py-2 font-semibold text-white uppercase"
          >
            Create Draft Journey
          </button>
        </form>
      )}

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
                  {Boolean(j.pricingReviewNeeded) && (
                    <span className="ml-2 bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-900">
                      Pricing Review Needed
                    </span>
                  )}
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
                <div className="grid gap-3 sm:grid-cols-3">
                  <input
                    value={startLocation}
                    onChange={(e) => setStartLocation(e.target.value)}
                    placeholder="Start location (e.g. Victoria Falls, Zimbabwe)"
                    className="border border-[#E5DAC9] px-2.5 py-1.5"
                  />
                  <input
                    value={endLocation}
                    onChange={(e) => setEndLocation(e.target.value)}
                    placeholder="End location"
                    className="border border-[#E5DAC9] px-2.5 py-1.5"
                  />
                  <input
                    value={suitableForText}
                    onChange={(e) => setSuitableForText(e.target.value)}
                    placeholder="Suitable for (comma separated)"
                    className="border border-[#E5DAC9] px-2.5 py-1.5"
                  />
                </div>
                <div className="flex flex-wrap items-center gap-4 border border-[#E5DAC9] bg-[#FAF6EE] px-3 py-2">
                  <label className="inline-flex items-center gap-1.5 font-semibold">
                    <input
                      type="checkbox"
                      checked={isIndicativeOnly}
                      onChange={(e) => setIsIndicativeOnly(e.target.checked)}
                      className="accent-[#D96B16]"
                    />
                    <span>Indicative Quote Rate Only</span>
                  </label>
                  <span className="font-semibold uppercase text-[#59524C]">Motivations:</span>
                  {[
                    "wildlife",
                    "romance",
                    "adventure",
                    "family",
                    "photography",
                    "relaxation",
                  ].map((mot) => (
                    <label key={mot} className="inline-flex items-center gap-1 capitalize">
                      <input
                        type="checkbox"
                        checked={motivations.includes(mot)}
                        onChange={(e) =>
                          setMotivations((prev) =>
                            e.target.checked
                              ? [...prev, mot]
                              : prev.filter((item) => item !== mot)
                          )
                        }
                        className="accent-[#D96B16]"
                      />
                      <span>{mot}</span>
                    </label>
                  ))}
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <input
                    value={pricingNote}
                    onChange={(e) => setPricingNote(e.target.value)}
                    placeholder="Pricing note"
                    className="border border-[#E5DAC9] px-2.5 py-1.5"
                  />
                  <input
                    value={routeOverview}
                    onChange={(e) => setRouteOverview(e.target.value)}
                    placeholder="Route summary"
                    className="border border-[#E5DAC9] px-2.5 py-1.5"
                  />
                </div>
                <textarea
                  rows={3}
                  value={overview}
                  onChange={(e) => setOverview(e.target.value)}
                  placeholder="Full overview"
                  className="w-full border border-[#E5DAC9] px-2.5 py-1.5"
                />
                <div className="grid gap-3 sm:grid-cols-2">
                  <textarea
                    rows={2}
                    value={seasonalNotes}
                    onChange={(e) => setSeasonalNotes(e.target.value)}
                    placeholder="Seasonal notes"
                    className="border border-[#E5DAC9] px-2.5 py-1.5"
                  />
                  <textarea
                    rows={2}
                    value={bookingConditions}
                    onChange={(e) => setBookingConditions(e.target.value)}
                    placeholder="Booking conditions"
                    className="border border-[#E5DAC9] px-2.5 py-1.5"
                  />
                </div>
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

                {/* Day-by-Day Itinerary Repeater */}
                <div className="space-y-2 border border-[#E5DAC9] bg-[#FAF6EE] p-3">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold uppercase text-[#161412]">
                      Day-by-Day Itinerary ({itineraryDays.length} days)
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setItineraryDays((prev) => [
                          ...prev,
                          {
                            dayNumber: prev.length + 1,
                            title: `Day ${prev.length + 1}`,
                            destinationName: "Victoria Falls",
                            editorialDescription: "",
                            morningActivities: "",
                            afternoonActivities: "",
                            eveningActivities: "",
                            accommodationNote: "",
                            meals: "",
                            transport: "",
                            estimatedTravelDuration: "",
                            imageUrl: "",
                            practicalNotes: "",
                          },
                        ])
                      }
                      className="inline-flex items-center gap-1 border border-[#161412] bg-white px-2.5 py-1 text-[11px] font-semibold uppercase"
                    >
                      <Plus className="h-3 w-3" />
                      <span>Add Day</span>
                    </button>
                  </div>
                  {itineraryDays.map((day, idx) => (
                    <div
                      key={idx}
                      className="space-y-2 border border-[#E5DAC9] bg-white p-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-semibold text-[#B4520B] uppercase">
                          Day {idx + 1}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => moveItineraryDay(idx, -1)}
                            className="border border-[#E5DAC9] p-1 disabled:opacity-30"
                            title="Move Up"
                          >
                            <ArrowUp className="h-3 w-3" />
                          </button>
                          <button
                            type="button"
                            disabled={idx === itineraryDays.length - 1}
                            onClick={() => moveItineraryDay(idx, 1)}
                            className="border border-[#E5DAC9] p-1 disabled:opacity-30"
                            title="Move Down"
                          >
                            <ArrowDown className="h-3 w-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setItineraryDays((prev) =>
                                prev
                                  .filter((_, i) => i !== idx)
                                  .map((row, nIdx) => ({ ...row, dayNumber: nIdx + 1 }))
                              )
                            }
                            className="border border-red-200 p-1 text-red-700"
                            title="Remove Day"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                      <div className="grid gap-2 sm:grid-cols-2">
                        <input
                          value={day.title}
                          onChange={(e) =>
                            setItineraryDays((prev) =>
                              prev.map((row, i) =>
                                i === idx ? { ...row, title: e.target.value } : row
                              )
                            )
                          }
                          placeholder="Day title"
                          className="border border-[#E5DAC9] px-2 py-1 font-semibold"
                        />
                        <input
                          value={day.destinationName}
                          onChange={(e) =>
                            setItineraryDays((prev) =>
                              prev.map((row, i) =>
                                i === idx
                                  ? { ...row, destinationName: e.target.value }
                                  : row
                              )
                            )
                          }
                          placeholder="Destination / Camp location"
                          className="border border-[#E5DAC9] px-2 py-1"
                        />
                      </div>
                      <textarea
                        rows={2}
                        value={day.editorialDescription}
                        onChange={(e) =>
                          setItineraryDays((prev) =>
                            prev.map((row, i) =>
                              i === idx
                                ? { ...row, editorialDescription: e.target.value }
                                : row
                            )
                          )
                        }
                        placeholder="Editorial day overview"
                        className="w-full border border-[#E5DAC9] px-2 py-1"
                      />
                      <div className="grid gap-2 sm:grid-cols-3">
                        <input
                          value={day.morningActivities}
                          onChange={(e) =>
                            setItineraryDays((prev) =>
                              prev.map((row, i) =>
                                i === idx
                                  ? { ...row, morningActivities: e.target.value }
                                  : row
                              )
                            )
                          }
                          placeholder="Morning activities"
                          className="border border-[#E5DAC9] px-2 py-1"
                        />
                        <input
                          value={day.afternoonActivities}
                          onChange={(e) =>
                            setItineraryDays((prev) =>
                              prev.map((row, i) =>
                                i === idx
                                  ? { ...row, afternoonActivities: e.target.value }
                                  : row
                              )
                            )
                          }
                          placeholder="Afternoon activities"
                          className="border border-[#E5DAC9] px-2 py-1"
                        />
                        <input
                          value={day.eveningActivities}
                          onChange={(e) =>
                            setItineraryDays((prev) =>
                              prev.map((row, i) =>
                                i === idx
                                  ? { ...row, eveningActivities: e.target.value }
                                  : row
                              )
                            )
                          }
                          placeholder="Evening activities"
                          className="border border-[#E5DAC9] px-2 py-1"
                        />
                      </div>
                      <div className="grid gap-2 sm:grid-cols-4">
                        <input
                          value={day.accommodationNote}
                          onChange={(e) =>
                            setItineraryDays((prev) =>
                              prev.map((row, i) =>
                                i === idx
                                  ? { ...row, accommodationNote: e.target.value }
                                  : row
                              )
                            )
                          }
                          placeholder="Accommodation"
                          className="border border-[#E5DAC9] px-2 py-1"
                        />
                        <input
                          value={day.meals}
                          onChange={(e) =>
                            setItineraryDays((prev) =>
                              prev.map((row, i) =>
                                i === idx ? { ...row, meals: e.target.value } : row
                              )
                            )
                          }
                          placeholder="Meals (B, L, D)"
                          className="border border-[#E5DAC9] px-2 py-1"
                        />
                        <input
                          value={day.transport}
                          onChange={(e) =>
                            setItineraryDays((prev) =>
                              prev.map((row, i) =>
                                i === idx ? { ...row, transport: e.target.value } : row
                              )
                            )
                          }
                          placeholder="Transport"
                          className="border border-[#E5DAC9] px-2 py-1"
                        />
                        <input
                          value={day.estimatedTravelDuration}
                          onChange={(e) =>
                            setItineraryDays((prev) =>
                              prev.map((row, i) =>
                                i === idx
                                  ? { ...row, estimatedTravelDuration: e.target.value }
                                  : row
                              )
                            )
                          }
                          placeholder="Travel time"
                          className="border border-[#E5DAC9] px-2 py-1"
                        />
                      </div>
                      <div className="grid gap-2 sm:grid-cols-2">
                        <input
                          value={day.imageUrl}
                          onChange={(e) =>
                            setItineraryDays((prev) =>
                              prev.map((row, i) =>
                                i === idx ? { ...row, imageUrl: e.target.value } : row
                              )
                            )
                          }
                          placeholder="Day photo URL (optional)"
                          className="border border-[#E5DAC9] px-2 py-1"
                        />
                        <input
                          value={day.practicalNotes}
                          onChange={(e) =>
                            setItineraryDays((prev) =>
                              prev.map((row, i) =>
                                i === idx
                                  ? { ...row, practicalNotes: e.target.value }
                                  : row
                              )
                            )
                          }
                          placeholder="Practical notes"
                          className="border border-[#E5DAC9] px-2 py-1"
                        />
                      </div>
                    </div>
                  ))}
                </div>

                {/* FAQs Repeater */}
                <div className="space-y-2 border border-[#E5DAC9] bg-[#FAF6EE] p-3">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold uppercase text-[#161412]">
                      Journey FAQs ({faqs.length})
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setFaqs((prev) => [...prev, { question: "", answer: "" }])
                      }
                      className="inline-flex items-center gap-1 border border-[#161412] bg-white px-2 py-1 text-[11px] font-semibold uppercase"
                    >
                      <Plus className="h-3 w-3" />
                      <span>Add FAQ</span>
                    </button>
                  </div>
                  {faqs.map((faq, idx) => (
                    <div
                      key={idx}
                      className="grid gap-2 border border-[#E5DAC9] bg-white p-2 sm:grid-cols-12"
                    >
                      <input
                        value={faq.question}
                        onChange={(e) =>
                          setFaqs((prev) =>
                            prev.map((row, i) =>
                              i === idx ? { ...row, question: e.target.value } : row
                            )
                          )
                        }
                        placeholder="Question"
                        className="border border-[#E5DAC9] px-2 py-1 sm:col-span-5"
                      />
                      <input
                        value={faq.answer}
                        onChange={(e) =>
                          setFaqs((prev) =>
                            prev.map((row, i) =>
                              i === idx ? { ...row, answer: e.target.value } : row
                            )
                          )
                        }
                        placeholder="Answer"
                        className="border border-[#E5DAC9] px-2 py-1 sm:col-span-6"
                      />
                      <button
                        type="button"
                        onClick={() => setFaqs((prev) => prev.filter((_, i) => i !== idx))}
                        className="flex items-center justify-center border border-red-200 px-2 py-1 text-red-700 sm:col-span-1"
                        title="Remove FAQ"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>

                <div className="grid gap-3 sm:grid-cols-3">
                  <input
                    value={seoTitle}
                    onChange={(e) => setSeoTitle(e.target.value)}
                    placeholder="SEO Title override"
                    className="border border-[#E5DAC9] px-2.5 py-1.5"
                  />
                  <input
                    value={seoDescription}
                    onChange={(e) => setSeoDescription(e.target.value)}
                    placeholder="SEO Meta Description"
                    className="border border-[#E5DAC9] px-2.5 py-1.5"
                  />
                  <input
                    value={ogImage}
                    onChange={(e) => setOgImage(e.target.value)}
                    placeholder="OG Social Image URL"
                    className="border border-[#E5DAC9] px-2.5 py-1.5"
                  />
                </div>

                <CmsMediaPicker
                  label="Journey Featured Photo"
                  value={featuredImage}
                  onChange={setFeaturedImage}
                />
                <CmsGalleryManager
                  label="Journey Photo Gallery"
                  images={galleryImages}
                  featuredImage={featuredImage}
                  onChange={setGalleryImages}
                  onSetFeatured={setFeaturedImage}
                  defaultCategory="Wildlife & Safaris"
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
  const [sourceNotes, setSourceNotes] = useState("");
  const [seoTitle, setSeoTitle] = useState("");
  const [seoDescription, setSeoDescription] = useState("");
  const [ogImage, setOgImage] = useState("");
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
    setSourceNotes(String(a.sourceNotes || ""));
    setSeoTitle(String(a.seoTitle || ""));
    setSeoDescription(String(a.seoDescription || ""));
    setOgImage(String(a.ogImage || ""));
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
        sourceNotes: sourceNotes.trim() || null,
        seoTitle: seoTitle.trim() || null,
        seoDescription: seoDescription.trim() || null,
        ogImage: ogImage.trim() || null,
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
                <div className="grid gap-3 sm:grid-cols-2">
                  <input
                    value={authorName}
                    onChange={(e) => setAuthorName(e.target.value)}
                    placeholder="Author name"
                    className="border border-[#E5DAC9] px-2.5 py-1.5"
                  />
                  <input
                    value={sourceNotes}
                    onChange={(e) => setSourceNotes(e.target.value)}
                    placeholder="Editorial source / verification notes"
                    className="border border-[#E5DAC9] px-2.5 py-1.5"
                  />
                </div>
                <div className="grid gap-3 sm:grid-cols-3">
                  <input
                    value={seoTitle}
                    onChange={(e) => setSeoTitle(e.target.value)}
                    placeholder="SEO Title override"
                    className="border border-[#E5DAC9] px-2.5 py-1.5"
                  />
                  <input
                    value={seoDescription}
                    onChange={(e) => setSeoDescription(e.target.value)}
                    placeholder="SEO Meta Description"
                    className="border border-[#E5DAC9] px-2.5 py-1.5"
                  />
                  <input
                    value={ogImage}
                    onChange={(e) => setOgImage(e.target.value)}
                    placeholder="OG Social Image URL"
                    className="border border-[#E5DAC9] px-2.5 py-1.5"
                  />
                </div>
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

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editGuestName, setEditGuestName] = useState("");
  const [editGuestOrigin, setEditGuestOrigin] = useState("");
  const [editPlatformName, setEditPlatformName] = useState("");
  const [editPlatformUrl, setEditPlatformUrl] = useState("");
  const [editRating, setEditRating] = useState(5);
  const [editQuote, setEditQuote] = useState("");
  const [editVerified, setEditVerified] = useState(true);
  const [editStatus, setEditStatus] = useState("PUBLISHED");

  function openEditReview(r: Rec) {
    setEditingId(String(r.id));
    setEditGuestName(String(r.guestName || ""));
    setEditGuestOrigin(String(r.guestOrigin || ""));
    setEditPlatformName(String(r.platformName || "Google Reviews"));
    setEditPlatformUrl(String(r.platformUrl || ""));
    setEditRating(Number(r.rating || 5));
    setEditQuote(String(r.quote || ""));
    setEditVerified(Boolean(r.isVerified));
    setEditStatus(String(r.status || "PUBLISHED"));
  }

  async function saveEditReview(e: React.FormEvent, id: string) {
    e.preventDefault();
    const res = await fetch(`/api/admin/reviews/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        guestName: editGuestName.trim(),
        guestOrigin: editGuestOrigin.trim() || null,
        platformName: editPlatformName.trim(),
        platformUrl: editPlatformUrl.trim() || null,
        rating: Math.min(5, Math.max(1, editRating)),
        quote: editQuote.trim(),
        isVerified: editVerified,
        status: editStatus,
      }),
    });
    if (res.ok) {
      setEditingId(null);
      onNotice("Traveller review updated.");
      onRefresh();
    } else {
      onNotice("Could not save review changes.");
    }
  }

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
        const isEditing = editingId === id;
        return (
          <div key={id} className="space-y-3 border border-[#E5DAC9] bg-[#FAF6EE] p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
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
                    onClick={() => (isEditing ? setEditingId(null) : openEditReview(r))}
                    className="inline-flex items-center gap-1 border border-[#D96B16] bg-white px-2.5 py-1 font-semibold uppercase"
                  >
                    <Edit3 className="h-3 w-3" />
                    <span>{isEditing ? "Close" : "Edit"}</span>
                  </button>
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

            {isEditing && (
              <form
                onSubmit={(e) => void saveEditReview(e, id)}
                className="space-y-3 border border-[#D96B16] bg-white p-3"
              >
                <div className="grid gap-2 sm:grid-cols-4">
                  <input
                    required
                    value={editGuestName}
                    onChange={(e) => setEditGuestName(e.target.value)}
                    placeholder="Guest Name"
                    className="border border-[#E5DAC9] px-2.5 py-1.5 font-semibold"
                  />
                  <input
                    value={editGuestOrigin}
                    onChange={(e) => setEditGuestOrigin(e.target.value)}
                    placeholder="Country / City"
                    className="border border-[#E5DAC9] px-2.5 py-1.5"
                  />
                  <input
                    required
                    value={editPlatformName}
                    onChange={(e) => setEditPlatformName(e.target.value)}
                    placeholder="Platform"
                    className="border border-[#E5DAC9] px-2.5 py-1.5"
                  />
                  <select
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value)}
                    className="border border-[#E5DAC9] px-2.5 py-1.5"
                  >
                    <option value="PUBLISHED">PUBLISHED</option>
                    <option value="DRAFT">DRAFT</option>
                  </select>
                </div>
                <div className="grid gap-2 sm:grid-cols-3">
                  <input
                    value={editPlatformUrl}
                    onChange={(e) => setEditPlatformUrl(e.target.value)}
                    placeholder="Verification link URL (optional)"
                    className="border border-[#E5DAC9] px-2.5 py-1.5 sm:col-span-2"
                  />
                  <input
                    type="number"
                    min={1}
                    max={5}
                    value={editRating}
                    onChange={(e) => setEditRating(Number(e.target.value) || 5)}
                    className="border border-[#E5DAC9] px-2.5 py-1.5"
                  />
                </div>
                <textarea
                  required
                  rows={3}
                  value={editQuote}
                  onChange={(e) => setEditQuote(e.target.value)}
                  className="w-full border border-[#E5DAC9] px-2.5 py-1.5"
                />
                <div className="flex items-center justify-between">
                  <label className="inline-flex items-center gap-1.5 font-semibold">
                    <input
                      type="checkbox"
                      checked={editVerified}
                      onChange={(e) => setEditVerified(e.target.checked)}
                      className="accent-[#D96B16]"
                    />
                    <span>Verified Booking Review</span>
                  </label>
                  <button
                    type="submit"
                    className="bg-[#161412] px-4 py-1.5 font-semibold text-white uppercase"
                  >
                    Save Review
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
