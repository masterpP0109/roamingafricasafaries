"use client";

import { useCallback, useEffect, useState } from "react";
import { CheckCircle2, Edit3, Plus, RefreshCw, Star, Trash2, X } from "lucide-react";
import { formatUsd } from "@/lib/money";
import { CmsMediaPicker } from "@/components/admin/CmsMediaPicker";

type RoomRow = {
  id: string;
  slug: string;
  name: string;
  categoryLabel: string | null;
  description: string;
  bedConfiguration: string;
  maxOccupancy: number;
  occupancyNote: string | null;
  priceCents: number | null;
  indicativePriceNote: string | null;
  featuredImage: string | null;
  isAvailable: boolean;
};

type AccommodationRow = {
  id: string;
  slug: string;
  name: string;
  style: string;
  tagline: string | null;
  locationLabel: string | null;
  starRatingLabel: string | null;
  description: string;
  startingPriceCents: number | null;
  priceUnitLabel: string | null;
  priceSourceUrl: string | null;
  priceGuideNote: string | null;
  diningSummary: string | null;
  facilities: string[];
  amenities: string[];
  nearbyAttractions: string[];
  checkInOutPolicy: string | null;
  cancellationPolicy: string | null;
  featuredImage: string | null;
  isFeatured: boolean;
  sortOrder: number;
  status: string;
  verificationStatus: string;
  operatorName: string | null;
  destination: { id: string; name: string };
  rooms: RoomRow[];
};

function centsToUsd(cents: number | null | undefined): string {
  if (cents == null) return "";
  return (cents / 100).toFixed(cents % 100 === 0 ? 0 : 2);
}

function usdToCents(val: string): number | null {
  const t = val.trim();
  if (!t) return null;
  const n = Number(t);
  return Number.isFinite(n) && n >= 0 ? Math.round(n * 100) : null;
}

export function AccommodationsAdminPanel({
  canEdit,
  destinations,
}: {
  canEdit: boolean;
  destinations: Array<{ id: string; name: string }>;
}) {
  const [rows, setRows] = useState<AccommodationRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<string | null>(null);

  // Add room state
  const [addingRoomFor, setAddingRoomFor] = useState<string | null>(null);
  const [roomName, setRoomName] = useState("");
  const [roomBeds, setRoomBeds] = useState("King or Twin beds");
  const [roomMaxOcc, setRoomMaxOcc] = useState(2);
  const [roomDesc, setRoomDesc] = useState("");
  const [roomPriceUsd, setRoomPriceUsd] = useState("");
  const [roomPriceNote, setRoomPriceNote] = useState("");
  const [roomImage, setRoomImage] = useState("");

  // Edit room state
  const [editingRoom, setEditingRoom] = useState<{
    accId: string;
    room: RoomRow;
  } | null>(null);
  const [editRoomName, setEditRoomName] = useState("");
  const [editRoomBeds, setEditRoomBeds] = useState("");
  const [editRoomOcc, setEditRoomOcc] = useState(2);
  const [editRoomDesc, setEditRoomDesc] = useState("");
  const [editRoomPriceUsd, setEditRoomPriceUsd] = useState("");
  const [editRoomPriceNote, setEditRoomPriceNote] = useState("");
  const [editRoomImage, setEditRoomImage] = useState("");

  // Edit property state
  const [editingAccId, setEditingAccId] = useState<string | null>(null);
  const [eName, setEName] = useState("");
  const [eStyle, setEStyle] = useState("");
  const [eTagline, setETagline] = useState("");
  const [eLocation, setELocation] = useState("");
  const [eStar, setEStar] = useState("");
  const [ePriceUsd, setEPriceUsd] = useState("");
  const [eUnitLabel, setEUnitLabel] = useState("per night");
  const [ePriceGuide, setEPriceGuide] = useState("");
  const [eDescription, setEDescription] = useState("");
  const [eDining, setEDining] = useState("");
  const [eFacilities, setEFacilities] = useState("");
  const [eAmenities, setEAmenities] = useState("");
  const [eImage, setEImage] = useState("");
  const [eFeatured, setEFeatured] = useState(false);

  // New property modal
  const [showNewProp, setShowNewProp] = useState(false);
  const [newPropName, setNewPropName] = useState("");
  const [newPropSlug, setNewPropSlug] = useState("");
  const [newPropStyle, setNewPropStyle] = useState("4-Star Boutique & Safari");
  const [newPropDestId, setNewPropDestId] = useState(destinations[0]?.id || "");
  const [newPropPriceUsd, setNewPropPriceUsd] = useState("");
  const [newPropDesc, setNewPropDesc] = useState("");
  const [newPropImage, setNewPropImage] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/accommodations");
      if (res.ok) {
        const data = await res.json();
        setRows(data.accommodations || []);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/accommodations")
      .then(async (res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data) return;
        setRows(data.accommodations || []);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  function openPropertyEditor(acc: AccommodationRow) {
    setEditingAccId(acc.id);
    setEName(acc.name);
    setEStyle(acc.style);
    setETagline(acc.tagline || "");
    setELocation(acc.locationLabel || "");
    setEStar(acc.starRatingLabel || "");
    setEPriceUsd(centsToUsd(acc.startingPriceCents));
    setEUnitLabel(acc.priceUnitLabel || "per night");
    setEPriceGuide(acc.priceGuideNote || "");
    setEDescription(acc.description);
    setEDining(acc.diningSummary || "");
    setEFacilities((acc.facilities || []).join("\n"));
    setEAmenities((acc.amenities || []).join(", "));
    setEImage(acc.featuredImage || "");
    setEFeatured(Boolean(acc.isFeatured));
  }

  async function saveProperty(e: React.FormEvent, accId: string) {
    e.preventDefault();
    const res = await fetch(`/api/admin/accommodations/${accId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: eName.trim(),
        style: eStyle.trim(),
        tagline: eTagline.trim() || null,
        locationLabel: eLocation.trim() || null,
        starRatingLabel: eStar.trim() || null,
        startingPriceCents: usdToCents(ePriceUsd),
        priceUnitLabel: eUnitLabel.trim() || "per night",
        priceGuideNote: ePriceGuide.trim() || null,
        description: eDescription.trim(),
        diningSummary: eDining.trim() || null,
        facilities: eFacilities
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean),
        amenities: eAmenities
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        featuredImage: eImage.trim() || null,
        isFeatured: eFeatured,
      }),
    });
    if (res.ok) {
      setEditingAccId(null);
      setNotice(`Updated "${eName}" details, image & pricing.`);
      await load();
    } else {
      setNotice("Could not save accommodation edits.");
    }
  }

  async function togglePublish(acc: AccommodationRow) {
    const nextStatus = acc.status === "PUBLISHED" ? "DRAFT" : "PUBLISHED";
    const res = await fetch(`/api/admin/accommodations/${acc.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });
    if (res.ok) {
      setNotice(`${acc.name} updated to ${nextStatus}.`);
      await load();
    }
  }

  async function markVerified(acc: AccommodationRow) {
    const res = await fetch(`/api/admin/accommodations/${acc.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ verificationStatus: "VERIFIED" }),
    });
    if (res.ok) {
      setNotice(`${acc.name} marked VERIFIED.`);
      await load();
    }
  }

  async function createProperty(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/accommodations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: newPropName,
        slug: newPropSlug,
        style: newPropStyle,
        destinationId: newPropDestId || destinations[0]?.id,
        startingPriceCents: usdToCents(newPropPriceUsd),
        priceUnitLabel: "per night",
        description: newPropDesc,
        featuredImage: newPropImage || undefined,
        status: "DRAFT",
      }),
    });
    const data = await res.json();
    if (res.ok) {
      setShowNewProp(false);
      setNewPropName("");
      setNewPropSlug("");
      setNewPropPriceUsd("");
      setNewPropDesc("");
      setNewPropImage("");
      setNotice(`Created accommodation ${data.accommodation.name}`);
      await load();
    } else {
      setNotice(data.error || "Unable to create property.");
    }
  }

  async function addRoom(e: React.FormEvent, accommodationId: string) {
    e.preventDefault();
    const slug = roomName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    const res = await fetch(`/api/admin/accommodations/${accommodationId}/rooms`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        slug,
        name: roomName,
        bedConfiguration: roomBeds,
        maxOccupancy: roomMaxOcc,
        description: roomDesc || `${roomName} with private en-suite facilities.`,
        priceCents: usdToCents(roomPriceUsd),
        indicativePriceNote: roomPriceNote || undefined,
        featuredImage: roomImage || undefined,
      }),
    });
    if (res.ok) {
      setAddingRoomFor(null);
      setRoomName("");
      setRoomDesc("");
      setRoomPriceUsd("");
      setRoomPriceNote("");
      setRoomImage("");
      setNotice("Room category added.");
      await load();
    }
  }

  function startEditRoom(accId: string, rm: RoomRow) {
    setEditingRoom({ accId, room: rm });
    setEditRoomName(rm.name);
    setEditRoomBeds(rm.bedConfiguration);
    setEditRoomOcc(rm.maxOccupancy);
    setEditRoomDesc(rm.description);
    setEditRoomPriceUsd(centsToUsd(rm.priceCents));
    setEditRoomPriceNote(rm.indicativePriceNote || "");
    setEditRoomImage(rm.featuredImage || "");
  }

  async function saveEditedRoom(e: React.FormEvent) {
    e.preventDefault();
    if (!editingRoom) return;
    const res = await fetch(
      `/api/admin/accommodations/${editingRoom.accId}/rooms`,
      {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          roomId: editingRoom.room.id,
          name: editRoomName.trim(),
          bedConfiguration: editRoomBeds.trim(),
          maxOccupancy: editRoomOcc,
          description: editRoomDesc.trim(),
          priceCents: usdToCents(editRoomPriceUsd),
          indicativePriceNote: editRoomPriceNote.trim() || null,
          featuredImage: editRoomImage.trim() || null,
        }),
      }
    );
    if (res.ok) {
      setEditingRoom(null);
      setNotice("Room updated.");
      await load();
    }
  }

  async function deleteRoom(accommodationId: string, roomId: string) {
    if (!window.confirm("Delete this room category?")) return;
    const res = await fetch(
      `/api/admin/accommodations/${accommodationId}/rooms?roomId=${encodeURIComponent(roomId)}`,
      { method: "DELETE" }
    );
    if (res.ok) {
      setNotice("Room category removed.");
      await load();
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border border-[#E5DAC9] bg-[#FAF6EE] p-4">
        <div>
          <h2 className="font-editorial text-2xl font-semibold text-[#161412]">
            Accommodations, Prices &amp; Rooms ({rows.length})
          </h2>
          <p className="text-xs text-[#59524C]">
            Edit Victoria Falls hotels &amp; lodges, nightly USD rates, descriptions, photos,
            and room categories.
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
              onClick={() => setShowNewProp((p) => !p)}
              className="inline-flex items-center gap-1 bg-[#D96B16] px-4 py-1.5 text-xs font-semibold text-white uppercase"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Property</span>
            </button>
          )}
        </div>
      </div>

      {notice && (
        <div className="border border-[#D96B16] bg-[#FAF6EE] px-4 py-2.5 text-xs font-medium text-[#161412]">
          {notice}
        </div>
      )}

      {showNewProp && (
        <form
          onSubmit={createProperty}
          className="space-y-3 border border-[#D96B16] bg-[#FAF6EE] p-5 text-xs"
        >
          <p className="font-editorial text-xl font-semibold text-[#161412]">
            New Accommodation Property
          </p>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <input
              required
              value={newPropName}
              onChange={(e) => setNewPropName(e.target.value)}
              placeholder="Property Name"
              className="border border-[#E5DAC9] bg-white px-3 py-2"
            />
            <input
              required
              value={newPropSlug}
              onChange={(e) => setNewPropSlug(e.target.value)}
              placeholder="url-slug"
              className="border border-[#E5DAC9] bg-white px-3 py-2"
            />
            <input
              required
              value={newPropStyle}
              onChange={(e) => setNewPropStyle(e.target.value)}
              placeholder="Category / Star Tier"
              className="border border-[#E5DAC9] bg-white px-3 py-2"
            />
            <input
              value={newPropPriceUsd}
              onChange={(e) => setNewPropPriceUsd(e.target.value)}
              placeholder="Starting USD / night"
              className="border border-[#E5DAC9] bg-white px-3 py-2"
            />
            <select
              value={newPropDestId}
              onChange={(e) => setNewPropDestId(e.target.value)}
              className="border border-[#E5DAC9] bg-white px-3 py-2"
            >
              {destinations.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>
          <CmsMediaPicker
            label="Property Hero Image"
            value={newPropImage}
            onChange={setNewPropImage}
          />
          <textarea
            required
            rows={2}
            value={newPropDesc}
            onChange={(e) => setNewPropDesc(e.target.value)}
            placeholder="Editorial property overview..."
            className="w-full border border-[#E5DAC9] bg-white px-3 py-2"
          />
          <button
            type="submit"
            className="bg-[#161412] px-4 py-2 font-semibold text-[#FAF6EE] uppercase"
          >
            Save Draft Property
          </button>
        </form>
      )}

      <div className="space-y-4">
        {rows.map((acc) => {
          const isEditingAcc = editingAccId === acc.id;
          return (
            <div
              key={acc.id}
              className="space-y-3 border border-[#E5DAC9] bg-[#FAF6EE] p-5 text-xs"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-semibold text-[#B4520B] uppercase">
                    {acc.style} · {acc.destination.name} · {acc.status} ·{" "}
                    {acc.verificationStatus}
                    {acc.startingPriceCents != null
                      ? ` · From ${formatUsd(acc.startingPriceCents)} (${acc.priceUnitLabel || "per night"})`
                      : ""}
                  </p>
                  <h3 className="font-editorial text-2xl font-semibold text-[#161412]">
                    {acc.name}
                  </h3>
                  {acc.locationLabel && (
                    <p className="text-[#59524C]">{acc.locationLabel}</p>
                  )}
                </div>
                {canEdit && (
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        isEditingAcc ? setEditingAccId(null) : openPropertyEditor(acc)
                      }
                      className="inline-flex items-center gap-1 border border-[#D96B16] bg-white px-3 py-1 font-semibold text-[#161412] uppercase"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      <span>{isEditingAcc ? "Close Edit" : "Edit Property"}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => void togglePublish(acc)}
                      className="border border-[#161412] bg-white px-3 py-1 font-semibold uppercase"
                    >
                      {acc.status === "PUBLISHED" ? "Unpublish" : "Publish"}
                    </button>
                    {acc.verificationStatus !== "VERIFIED" && (
                      <button
                        type="button"
                        onClick={() => void markVerified(acc)}
                        className="inline-flex items-center gap-1 border border-[#D96B16] bg-white px-3 py-1 font-semibold text-[#B4520B] uppercase"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>Verify</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() =>
                        setAddingRoomFor((cur) => (cur === acc.id ? null : acc.id))
                      }
                      className="inline-flex items-center gap-1 bg-[#161412] px-3 py-1 font-semibold text-[#FAF6EE] uppercase"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Add Room Type</span>
                    </button>
                  </div>
                )}
              </div>

              {isEditingAcc && (
                <form
                  onSubmit={(e) => void saveProperty(e, acc.id)}
                  className="space-y-3 border border-[#D96B16] bg-white p-4"
                >
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    <div>
                      <label className="block font-semibold uppercase">Property Name</label>
                      <input
                        required
                        value={eName}
                        onChange={(e) => setEName(e.target.value)}
                        className="mt-1 w-full border border-[#E5DAC9] px-2.5 py-1.5"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold uppercase">Style / Tier</label>
                      <input
                        required
                        value={eStyle}
                        onChange={(e) => setEStyle(e.target.value)}
                        className="mt-1 w-full border border-[#E5DAC9] px-2.5 py-1.5"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold uppercase">Starting Price (USD)</label>
                      <input
                        value={ePriceUsd}
                        onChange={(e) => setEPriceUsd(e.target.value)}
                        placeholder="e.g. 280"
                        className="mt-1 w-full border border-[#D96B16] px-2.5 py-1.5 font-semibold"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold uppercase">Price Unit Label</label>
                      <input
                        value={eUnitLabel}
                        onChange={(e) => setEUnitLabel(e.target.value)}
                        placeholder="per night"
                        className="mt-1 w-full border border-[#E5DAC9] px-2.5 py-1.5"
                      />
                    </div>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-3">
                    <input
                      value={eTagline}
                      onChange={(e) => setETagline(e.target.value)}
                      placeholder="Tagline"
                      className="border border-[#E5DAC9] px-2.5 py-1.5"
                    />
                    <input
                      value={eLocation}
                      onChange={(e) => setELocation(e.target.value)}
                      placeholder="Location Label"
                      className="border border-[#E5DAC9] px-2.5 py-1.5"
                    />
                    <input
                      value={eStar}
                      onChange={(e) => setEStar(e.target.value)}
                      placeholder="Star Rating Badge"
                      className="border border-[#E5DAC9] px-2.5 py-1.5"
                    />
                  </div>
                  <input
                    value={ePriceGuide}
                    onChange={(e) => setEPriceGuide(e.target.value)}
                    placeholder="Price guide note"
                    className="w-full border border-[#E5DAC9] px-2.5 py-1.5"
                  />
                  <textarea
                    rows={3}
                    value={eDescription}
                    onChange={(e) => setEDescription(e.target.value)}
                    placeholder="Overview description"
                    className="w-full border border-[#E5DAC9] px-2.5 py-1.5"
                  />
                  <div className="grid gap-3 sm:grid-cols-2">
                    <textarea
                      rows={3}
                      value={eFacilities}
                      onChange={(e) => setEFacilities(e.target.value)}
                      placeholder="Facilities (one per line)"
                      className="border border-[#E5DAC9] px-2.5 py-1.5"
                    />
                    <div className="space-y-2">
                      <input
                        value={eAmenities}
                        onChange={(e) => setEAmenities(e.target.value)}
                        placeholder="Amenities (comma separated)"
                        className="w-full border border-[#E5DAC9] px-2.5 py-1.5"
                      />
                      <textarea
                        rows={2}
                        value={eDining}
                        onChange={(e) => setEDining(e.target.value)}
                        placeholder="Dining summary"
                        className="w-full border border-[#E5DAC9] px-2.5 py-1.5"
                      />
                    </div>
                  </div>
                  <CmsMediaPicker
                    label="Featured Property Image"
                    value={eImage}
                    onChange={setEImage}
                  />
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                    <label className="inline-flex items-center gap-1.5 font-semibold">
                      <input
                        type="checkbox"
                        checked={eFeatured}
                        onChange={(e) => setEFeatured(e.target.checked)}
                        className="accent-[#D96B16]"
                      />
                      <Star className="h-3.5 w-3.5 text-[#D96B16]" />
                      <span>Feature on Homepage</span>
                    </label>
                    <button
                      type="submit"
                      className="bg-[#161412] px-5 py-2 font-semibold text-white uppercase"
                    >
                      Save Property Changes
                    </button>
                  </div>
                </form>
              )}

              {addingRoomFor === acc.id && (
                <form
                  onSubmit={(e) => void addRoom(e, acc.id)}
                  className="space-y-2 border border-[#D96B16] bg-white p-4"
                >
                  <div className="grid gap-2 sm:grid-cols-4">
                    <input
                      required
                      value={roomName}
                      onChange={(e) => setRoomName(e.target.value)}
                      placeholder="Room Category Name"
                      className="border border-[#E5DAC9] px-2.5 py-1.5"
                    />
                    <input
                      required
                      value={roomBeds}
                      onChange={(e) => setRoomBeds(e.target.value)}
                      placeholder="Bed Configuration"
                      className="border border-[#E5DAC9] px-2.5 py-1.5"
                    />
                    <input
                      type="number"
                      min={1}
                      max={12}
                      value={roomMaxOcc}
                      onChange={(e) => setRoomMaxOcc(Number(e.target.value) || 2)}
                      placeholder="Max Occupancy"
                      className="border border-[#E5DAC9] px-2.5 py-1.5"
                    />
                    <input
                      value={roomPriceUsd}
                      onChange={(e) => setRoomPriceUsd(e.target.value)}
                      placeholder="Nightly USD (e.g. 295)"
                      className="border border-[#E5DAC9] px-2.5 py-1.5"
                    />
                  </div>
                  <input
                    value={roomDesc}
                    onChange={(e) => setRoomDesc(e.target.value)}
                    placeholder="Room description"
                    className="w-full border border-[#E5DAC9] px-2.5 py-1.5"
                  />
                  <input
                    value={roomPriceNote}
                    onChange={(e) => setRoomPriceNote(e.target.value)}
                    placeholder="Price note (e.g. From US$295 per night)"
                    className="w-full border border-[#E5DAC9] px-2.5 py-1.5"
                  />
                  <CmsMediaPicker
                    label="Room Image"
                    value={roomImage}
                    onChange={setRoomImage}
                  />
                  <button
                    type="submit"
                    className="bg-[#D96B16] px-4 py-1.5 font-semibold text-white uppercase"
                  >
                    Save Room Category
                  </button>
                </form>
              )}

              {acc.rooms.length > 0 && (
                <div className="grid gap-2 border-t border-[#E5DAC9] pt-3 sm:grid-cols-2">
                  {acc.rooms.map((rm) => {
                    const isEditingThisRoom = editingRoom?.room.id === rm.id;
                    return (
                      <div
                        key={rm.id}
                        className="border border-[#E5DAC9] bg-white p-3"
                      >
                        {isEditingThisRoom ? (
                          <form onSubmit={(e) => void saveEditedRoom(e)} className="space-y-2">
                            <div className="flex items-center justify-between">
                              <span className="font-semibold uppercase text-[#B4520B]">
                                Edit Room
                              </span>
                              <button
                                type="button"
                                onClick={() => setEditingRoom(null)}
                                aria-label="Cancel room edit"
                              >
                                <X className="h-3.5 w-3.5" />
                              </button>
                            </div>
                            <input
                              required
                              value={editRoomName}
                              onChange={(e) => setEditRoomName(e.target.value)}
                              className="w-full border border-[#E5DAC9] px-2 py-1"
                            />
                            <div className="grid grid-cols-3 gap-1.5">
                              <input
                                value={editRoomBeds}
                                onChange={(e) => setEditRoomBeds(e.target.value)}
                                className="border border-[#E5DAC9] px-2 py-1"
                              />
                              <input
                                type="number"
                                min={1}
                                value={editRoomOcc}
                                onChange={(e) => setEditRoomOcc(Number(e.target.value) || 2)}
                                className="border border-[#E5DAC9] px-2 py-1"
                              />
                              <input
                                value={editRoomPriceUsd}
                                onChange={(e) => setEditRoomPriceUsd(e.target.value)}
                                placeholder="USD/night"
                                className="border border-[#D96B16] px-2 py-1"
                              />
                            </div>
                            <textarea
                              rows={2}
                              value={editRoomDesc}
                              onChange={(e) => setEditRoomDesc(e.target.value)}
                              className="w-full border border-[#E5DAC9] px-2 py-1"
                            />
                            <input
                              value={editRoomPriceNote}
                              onChange={(e) => setEditRoomPriceNote(e.target.value)}
                              placeholder="Price note"
                              className="w-full border border-[#E5DAC9] px-2 py-1"
                            />
                            <CmsMediaPicker
                              label="Room Image"
                              value={editRoomImage}
                              onChange={setEditRoomImage}
                            />
                            <button
                              type="submit"
                              className="bg-[#161412] px-3 py-1 font-semibold text-white uppercase"
                            >
                              Save Room
                            </button>
                          </form>
                        ) : (
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <p className="font-semibold text-[#161412]">{rm.name}</p>
                              <p className="text-[#59524C]">
                                {rm.bedConfiguration} · Max {rm.maxOccupancy} guests
                                {rm.priceCents != null ? ` · From ${formatUsd(rm.priceCents)}/night` : ""}
                              </p>
                            </div>
                            {canEdit && (
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => startEditRoom(acc.id, rm)}
                                  aria-label={`Edit ${rm.name}`}
                                  className="text-[#161412] hover:text-[#D96B16]"
                                >
                                  <Edit3 className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => void deleteRoom(acc.id, rm.id)}
                                  aria-label={`Delete ${rm.name}`}
                                  className="text-red-700 hover:text-red-900"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
