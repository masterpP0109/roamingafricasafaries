"use client";

import { useCallback, useEffect, useState } from "react";
import { ArrowDown, ArrowUp, CheckCircle2, Copy, Edit3, Layers, Plus, RefreshCw, Star, Trash2, X } from "lucide-react";
import { formatUsd } from "@/lib/money";
import { CmsMediaPicker } from "@/components/admin/CmsMediaPicker";
import { CmsGalleryManager } from "@/components/admin/CmsGalleryManager";
import type { SharedLibrariesStore, SharedLibraryKind } from "@/lib/shared-libraries";

type RoomRow = {
  id: string;
  slug: string;
  name: string;
  categoryLabel: string | null;
  description: string;
  bedConfiguration: string;
  maxOccupancy: number;
  occupancyNote: string | null;
  roomSizeNote: string | null;
  amenities: string[];
  priceCents: number | null;
  indicativePriceNote: string | null;
  internalSupplierRateCents: number | null;
  internalNotes: string | null;
  featuredImage: string | null;
  galleryImages: string[];
  sortOrder: number;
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
  galleryImages: string[];
  seoTitle: string | null;
  seoDescription: string | null;
  ogImage: string | null;
  isFeatured: boolean;
  sortOrder: number;
  status: string;
  verificationStatus: string;
  operatorName: string | null;
  sourceUrl: string | null;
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
  const [roomCategoryLabel, setRoomCategoryLabel] = useState("");
  const [roomBeds, setRoomBeds] = useState("King or Twin beds");
  const [roomMaxOcc, setRoomMaxOcc] = useState(2);
  const [roomOccNote, setRoomOccNote] = useState("");
  const [roomSizeNote, setRoomSizeNote] = useState("");
  const [roomAmenities, setRoomAmenities] = useState("");
  const [roomDesc, setRoomDesc] = useState("");
  const [roomPriceUsd, setRoomPriceUsd] = useState("");
  const [roomPriceNote, setRoomPriceNote] = useState("");
  const [roomInternalRateUsd, setRoomInternalRateUsd] = useState("");
  const [roomInternalNotes, setRoomInternalNotes] = useState("");
  const [roomImage, setRoomImage] = useState("");
  const [roomGallery, setRoomGallery] = useState<string[]>([]);

  // Edit room state
  const [editingRoom, setEditingRoom] = useState<{
    accId: string;
    room: RoomRow;
  } | null>(null);
  const [editRoomName, setEditRoomName] = useState("");
  const [editRoomCategoryLabel, setEditRoomCategoryLabel] = useState("");
  const [editRoomBeds, setEditRoomBeds] = useState("");
  const [editRoomOcc, setEditRoomOcc] = useState(2);
  const [editRoomOccNote, setEditRoomOccNote] = useState("");
  const [editRoomSizeNote, setEditRoomSizeNote] = useState("");
  const [editRoomAmenities, setEditRoomAmenities] = useState("");
  const [editRoomDesc, setEditRoomDesc] = useState("");
  const [editRoomPriceUsd, setEditRoomPriceUsd] = useState("");
  const [editRoomPriceNote, setEditRoomPriceNote] = useState("");
  const [editRoomInternalRateUsd, setEditRoomInternalRateUsd] = useState("");
  const [editRoomInternalNotes, setEditRoomInternalNotes] = useState("");
  const [editRoomAvailable, setEditRoomAvailable] = useState(true);
  const [editRoomImage, setEditRoomImage] = useState("");
  const [editRoomGallery, setEditRoomGallery] = useState<string[]>([]);

  // Edit property state
  const [editingAccId, setEditingAccId] = useState<string | null>(null);
  const [eName, setEName] = useState("");
  const [eStyle, setEStyle] = useState("");
  const [eTagline, setETagline] = useState("");
  const [eLocation, setELocation] = useState("");
  const [eStar, setEStar] = useState("");
  const [ePriceUsd, setEPriceUsd] = useState("");
  const [eUnitLabel, setEUnitLabel] = useState("per night");
  const [ePriceSourceUrl, setEPriceSourceUrl] = useState("");
  const [ePriceGuide, setEPriceGuide] = useState("");
  const [eDescription, setEDescription] = useState("");
  const [eDining, setEDining] = useState("");
  const [eFacilities, setEFacilities] = useState("");
  const [eAmenities, setEAmenities] = useState("");
  const [eNearbyAttractions, setENearbyAttractions] = useState("");
  const [eCheckInOutPolicy, setECheckInOutPolicy] = useState("");
  const [eCancellationPolicy, setECancellationPolicy] = useState("");
  const [eOperatorName, setEOperatorName] = useState("");
  const [eSourceUrl, setESourceUrl] = useState("");
  const [eSortOrder, setESortOrder] = useState("0");
  const [eSeoTitle, setESeoTitle] = useState("");
  const [eSeoDescription, setESeoDescription] = useState("");
  const [eOgImage, setEOgImage] = useState("");
  const [eImage, setEImage] = useState("");
  const [eGallery, setEGallery] = useState<string[]>([]);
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

  // Bulk lifecycle, shared libraries & two-step delete impact state
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [deleteImpact, setDeleteImpact] = useState<{
    id: string;
    name: string;
    slug: string;
    roomCount: number;
    galleryLinks: number;
  } | null>(null);
  const [confirmDeleteSlug, setConfirmDeleteSlug] = useState("");
  const [showSharedLib, setShowSharedLib] = useState(false);
  const [sharedLibs, setSharedLibs] = useState<SharedLibrariesStore | null>(null);
  const [sharedDeps, setSharedDeps] = useState<Record<string, number>>({});
  const [libKind, setLibKind] = useState<SharedLibraryKind>("property_amenities");
  const [libName, setLibName] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [accRes, libRes] = await Promise.all([
        fetch("/api/admin/accommodations"),
        fetch("/api/admin/shared-libraries"),
      ]);
      if (accRes.ok) {
        const data = await accRes.json();
        setRows(data.accommodations || []);
      }
      if (libRes.ok) {
        const ld = await libRes.json();
        setSharedLibs(ld.libraries || null);
        setSharedDeps(ld.dependencies || {});
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch("/api/admin/accommodations").then((r) => (r.ok ? r.json() : null)),
      fetch("/api/admin/shared-libraries").then((r) => (r.ok ? r.json() : null)),
    ])
      .then(([accData, libData]) => {
        if (!active) return;
        if (accData) setRows(accData.accommodations || []);
        if (libData) {
          setSharedLibs(libData.libraries || null);
          setSharedDeps(libData.dependencies || {});
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  function appendUniqueCommaValue(current: string, addition: string): string {
    const existing = current
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    if (!existing.includes(addition)) existing.push(addition);
    return existing.join(", ");
  }

  function appendUniqueLineValue(current: string, addition: string): string {
    const existing = current
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);
    if (!existing.includes(addition)) existing.push(addition);
    return existing.join("\n");
  }

  function openPropertyEditor(acc: AccommodationRow) {
    setEditingAccId(acc.id);
    setEName(acc.name);
    setEStyle(acc.style);
    setETagline(acc.tagline || "");
    setELocation(acc.locationLabel || "");
    setEStar(acc.starRatingLabel || "");
    setEPriceUsd(centsToUsd(acc.startingPriceCents));
    setEUnitLabel(acc.priceUnitLabel || "per night");
    setEPriceSourceUrl(acc.priceSourceUrl || "");
    setEPriceGuide(acc.priceGuideNote || "");
    setEDescription(acc.description);
    setEDining(acc.diningSummary || "");
    setEFacilities((acc.facilities || []).join("\n"));
    setEAmenities((acc.amenities || []).join(", "));
    setENearbyAttractions((acc.nearbyAttractions || []).join("\n"));
    setECheckInOutPolicy(acc.checkInOutPolicy || "");
    setECancellationPolicy(acc.cancellationPolicy || "");
    setEOperatorName(acc.operatorName || "");
    setESourceUrl(acc.sourceUrl || "");
    setESortOrder(String(acc.sortOrder ?? 0));
    setESeoTitle(acc.seoTitle || "");
    setESeoDescription(acc.seoDescription || "");
    setEOgImage(acc.ogImage || "");
    setEImage(acc.featuredImage || "");
    setEGallery(acc.galleryImages || []);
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
        priceSourceUrl: ePriceSourceUrl.trim() || null,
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
        nearbyAttractions: eNearbyAttractions
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean),
        checkInOutPolicy: eCheckInOutPolicy.trim() || null,
        cancellationPolicy: eCancellationPolicy.trim() || null,
        operatorName: eOperatorName.trim() || null,
        sourceUrl: eSourceUrl.trim() || null,
        sortOrder: Number.parseInt(eSortOrder, 10) || 0,
        seoTitle: eSeoTitle.trim() || null,
        seoDescription: eSeoDescription.trim() || null,
        ogImage: eOgImage.trim() || null,
        featuredImage: eImage.trim() || null,
        galleryImages: eGallery,
        isFeatured: eFeatured,
      }),
    });
    if (res.ok) {
      setEditingAccId(null);
      setNotice(`Updated "${eName}" details, gallery & pricing.`);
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
        categoryLabel: roomCategoryLabel.trim() || null,
        bedConfiguration: roomBeds,
        maxOccupancy: roomMaxOcc,
        occupancyNote: roomOccNote.trim() || null,
        roomSizeNote: roomSizeNote.trim() || null,
        amenities: roomAmenities
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        description: roomDesc || `${roomName} with private en-suite facilities.`,
        priceCents: usdToCents(roomPriceUsd),
        indicativePriceNote: roomPriceNote || undefined,
        internalSupplierRateCents: usdToCents(roomInternalRateUsd),
        internalNotes: roomInternalNotes.trim() || null,
        featuredImage: roomImage || undefined,
        galleryImages: roomGallery,
      }),
    });
    if (res.ok) {
      setAddingRoomFor(null);
      setRoomName("");
      setRoomCategoryLabel("");
      setRoomOccNote("");
      setRoomSizeNote("");
      setRoomAmenities("");
      setRoomDesc("");
      setRoomPriceUsd("");
      setRoomPriceNote("");
      setRoomInternalRateUsd("");
      setRoomInternalNotes("");
      setRoomImage("");
      setRoomGallery([]);
      setNotice("Room category added.");
      await load();
    }
  }

  function startEditRoom(accId: string, rm: RoomRow) {
    setEditingRoom({ accId, room: rm });
    setEditRoomName(rm.name);
    setEditRoomCategoryLabel(rm.categoryLabel || "");
    setEditRoomBeds(rm.bedConfiguration);
    setEditRoomOcc(rm.maxOccupancy);
    setEditRoomOccNote(rm.occupancyNote || "");
    setEditRoomSizeNote(rm.roomSizeNote || "");
    setEditRoomAmenities((rm.amenities || []).join(", "));
    setEditRoomDesc(rm.description);
    setEditRoomPriceUsd(centsToUsd(rm.priceCents));
    setEditRoomPriceNote(rm.indicativePriceNote || "");
    setEditRoomInternalRateUsd(centsToUsd(rm.internalSupplierRateCents));
    setEditRoomInternalNotes(rm.internalNotes || "");
    setEditRoomAvailable(rm.isAvailable);
    setEditRoomImage(rm.featuredImage || "");
    setEditRoomGallery(rm.galleryImages || []);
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
          categoryLabel: editRoomCategoryLabel.trim() || null,
          bedConfiguration: editRoomBeds.trim(),
          maxOccupancy: editRoomOcc,
          occupancyNote: editRoomOccNote.trim() || null,
          roomSizeNote: editRoomSizeNote.trim() || null,
          amenities: editRoomAmenities
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean),
          description: editRoomDesc.trim(),
          priceCents: usdToCents(editRoomPriceUsd),
          indicativePriceNote: editRoomPriceNote.trim() || null,
          internalSupplierRateCents: usdToCents(editRoomInternalRateUsd),
          internalNotes: editRoomInternalNotes.trim() || null,
          isAvailable: editRoomAvailable,
          featuredImage: editRoomImage.trim() || null,
          galleryImages: editRoomGallery,
        }),
      }
    );
    if (res.ok) {
      setEditingRoom(null);
      setNotice("Room updated.");
      await load();
    }
  }

  async function moveRoomOrder(accId: string, rooms: RoomRow[], index: number, delta: -1 | 1) {
    const targetIdx = index + delta;
    if (targetIdx < 0 || targetIdx >= rooms.length) return;
    const currentRoom = rooms[index];
    const swapRoom = rooms[targetIdx];
    await Promise.all([
      fetch(`/api/admin/accommodations/${accId}/rooms/${currentRoom.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sortOrder: targetIdx }),
      }),
      fetch(`/api/admin/accommodations/${accId}/rooms/${swapRoom.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sortOrder: index }),
      }),
    ]);
    await load();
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
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => void load()}
            className="inline-flex items-center gap-1 border border-[#E5DAC9] bg-white px-3 py-1.5 text-xs font-semibold"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </button>
          {canEdit && (
            <>
              <button
                type="button"
                onClick={() => {
                  setShowSharedLib((p) => !p);
                  if (!sharedLibs) void load();
                }}
                className="inline-flex items-center gap-1 border border-[#161412] bg-white px-3 py-1.5 text-xs font-semibold uppercase"
              >
                <Layers className="h-3.5 w-3.5 text-[#D96B16]" />
                <span>Shared Libraries</span>
              </button>
              <button
                type="button"
                onClick={() => setShowNewProp((p) => !p)}
                className="inline-flex items-center gap-1 bg-[#D96B16] px-4 py-1.5 text-xs font-semibold text-white uppercase"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Property</span>
              </button>
            </>
          )}
        </div>
      </div>

      {canEdit && selectedIds.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2 border border-[#161412] bg-white p-3 text-xs">
          <span className="font-semibold">{selectedIds.length} property selected</span>
          <div className="flex gap-2">
            {(["PUBLISHED", "DRAFT", "ARCHIVED"] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={async () => {
                  const res = await fetch("/api/admin/accommodations/bulk", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ ids: selectedIds, status: st }),
                  });
                  if (res.ok) {
                    setSelectedIds([]);
                    setNotice(`Bulk status updated to ${st}.`);
                    await load();
                  }
                }}
                className="border border-[#161412] px-3 py-1 font-semibold uppercase"
              >
                Set {st}
              </button>
            ))}
          </div>
        </div>
      )}

      {showSharedLib && sharedLibs && (
        <div className="space-y-3 border border-[#161412] bg-white p-4 text-xs">
          <div className="flex items-center justify-between">
            <h3 className="font-editorial text-xl font-semibold">
              Shared Accommodation Libraries (Amenities, Rates &amp; Offers)
            </h3>
            <button type="button" onClick={() => setShowSharedLib(false)}>
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {(
              [
                ["property_amenities", "Property Amenities"],
                ["room_amenities", "Room Amenities"],
                ["rate_templates", "Rate Templates"],
                ["offer_templates", "Offer Templates"],
              ] as const
            ).map(([k, label]) => (
              <button
                key={k}
                type="button"
                onClick={() => setLibKind(k)}
                className={`px-3 py-1 font-semibold uppercase ${
                  libKind === k ? "bg-[#161412] text-white" : "border border-[#E5DAC9]"
                }`}
              >
                {label} ({sharedLibs[k].length})
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <input
              value={libName}
              onChange={(e) => setLibName(e.target.value)}
              placeholder="New shared library item name..."
              className="flex-1 border border-[#E5DAC9] px-2.5 py-1.5"
            />
            <button
              type="button"
              onClick={async () => {
                if (!libName.trim()) return;
                const r = await fetch("/api/admin/shared-libraries", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ kind: libKind, name: libName }),
                });
                if (r.ok) {
                  setLibName("");
                  await load();
                }
              }}
              className="bg-[#D96B16] px-3 py-1.5 font-semibold text-white uppercase"
            >
              Add Item
            </button>
          </div>
          <div className="grid gap-2 sm:grid-cols-3">
            {sharedLibs[libKind].map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between border border-[#E5DAC9] bg-[#FAF6EE] px-2.5 py-1.5"
              >
                <span>
                  {item.name}{" "}
                  <span className="text-[#59524C]">
                    ({sharedDeps[item.id] ?? 0} in use)
                  </span>
                </span>
                <button
                  type="button"
                  onClick={async () => {
                    await fetch(
                      `/api/admin/shared-libraries?kind=${libKind}&id=${encodeURIComponent(item.id)}`,
                      { method: "DELETE" }
                    );
                    await load();
                  }}
                  className="text-red-700"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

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
                <div className="flex items-start gap-2.5">
                  {canEdit && (
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(acc.id)}
                      onChange={(e) =>
                        setSelectedIds((prev) =>
                          e.target.checked
                            ? [...prev, acc.id]
                            : prev.filter((x) => x !== acc.id)
                        )
                      }
                      aria-label={`Select ${acc.name}`}
                      className="mt-1 accent-[#D96B16]"
                    />
                  )}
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
                      onClick={async () => {
                        const r = await fetch(`/api/admin/accommodations/${acc.id}`, {
                          method: "POST",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({ action: "DUPLICATE" }),
                        });
                        if (r.ok) {
                          setNotice(`Duplicated "${acc.name}" as DRAFT copy.`);
                          await load();
                        }
                      }}
                      className="inline-flex items-center gap-1 border border-[#E5DAC9] bg-white px-2.5 py-1 font-semibold uppercase"
                    >
                      <Copy className="h-3 w-3" />
                      <span>Duplicate</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => void togglePublish(acc)}
                      className="border border-[#161412] bg-white px-3 py-1 font-semibold uppercase"
                    >
                      {acc.status === "PUBLISHED" ? "Unpublish" : "Publish"}
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        const r = await fetch(`/api/admin/accommodations/${acc.id}`, {
                          method: "POST",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({ action: "DELETE_IMPACT" }),
                        });
                        if (r.ok) {
                          const d = await r.json();
                          setConfirmDeleteSlug("");
                          setDeleteImpact(d.impact);
                        }
                      }}
                      className="border border-red-200 bg-white px-2.5 py-1 text-red-700"
                      title="Delete / Impact Audit"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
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
                    <div className="space-y-2">
                      <textarea
                        rows={3}
                        value={eFacilities}
                        onChange={(e) => setEFacilities(e.target.value)}
                        placeholder="Facilities (one per line)"
                        className="w-full border border-[#E5DAC9] px-2.5 py-1.5"
                      />
                      {sharedLibs?.property_amenities?.length ? (
                        <div className="flex flex-wrap gap-1">
                          {sharedLibs.property_amenities.map((chip) => (
                            <button
                              key={chip.id}
                              type="button"
                              onClick={() =>
                                setEFacilities((cur) => appendUniqueLineValue(cur, chip.name))
                              }
                              className="border border-[#E5DAC9] bg-[#FAF6EE] px-1.5 py-0.5 text-[10px] hover:border-[#D96B16]"
                            >
                              + {chip.name}
                            </button>
                          ))}
                        </div>
                      ) : null}
                    </div>
                    <div className="space-y-2">
                      <input
                        value={eAmenities}
                        onChange={(e) => setEAmenities(e.target.value)}
                        placeholder="Amenities (comma separated)"
                        className="w-full border border-[#E5DAC9] px-2.5 py-1.5"
                      />
                      {sharedLibs?.property_amenities?.length ? (
                        <div className="flex flex-wrap gap-1">
                          {sharedLibs.property_amenities.map((chip) => (
                            <button
                              key={chip.id}
                              type="button"
                              onClick={() =>
                                setEAmenities((cur) => appendUniqueCommaValue(cur, chip.name))
                              }
                              className="border border-[#E5DAC9] bg-[#FAF6EE] px-1.5 py-0.5 text-[10px] hover:border-[#D96B16]"
                            >
                              + {chip.name}
                            </button>
                          ))}
                        </div>
                      ) : null}
                      <textarea
                        rows={2}
                        value={eDining}
                        onChange={(e) => setEDining(e.target.value)}
                        placeholder="Dining summary"
                        className="w-full border border-[#E5DAC9] px-2.5 py-1.5"
                      />
                    </div>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <textarea
                      rows={3}
                      value={eNearbyAttractions}
                      onChange={(e) => setENearbyAttractions(e.target.value)}
                      placeholder="Nearby attractions & transfer distances (one per line)"
                      className="border border-[#E5DAC9] px-2.5 py-1.5"
                    />
                    <div className="space-y-2">
                      <input
                        value={eCheckInOutPolicy}
                        onChange={(e) => setECheckInOutPolicy(e.target.value)}
                        placeholder="Check-in / Check-out policy (e.g. Check-in 14:00 / Check-out 10:00)"
                        className="w-full border border-[#E5DAC9] px-2.5 py-1.5"
                      />
                      <textarea
                        rows={2}
                        value={eCancellationPolicy}
                        onChange={(e) => setECancellationPolicy(e.target.value)}
                        placeholder="Cancellation & child policy"
                        className="w-full border border-[#E5DAC9] px-2.5 py-1.5"
                      />
                    </div>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-4">
                    <input
                      value={eOperatorName}
                      onChange={(e) => setEOperatorName(e.target.value)}
                      placeholder="Operator / Lodge group name"
                      className="border border-[#E5DAC9] px-2.5 py-1.5"
                    />
                    <input
                      value={eSourceUrl}
                      onChange={(e) => setESourceUrl(e.target.value)}
                      placeholder="Official lodge URL"
                      className="border border-[#E5DAC9] px-2.5 py-1.5"
                    />
                    <input
                      value={ePriceSourceUrl}
                      onChange={(e) => setEPriceSourceUrl(e.target.value)}
                      placeholder="Price source / rate sheet URL"
                      className="border border-[#E5DAC9] px-2.5 py-1.5"
                    />
                    <input
                      type="number"
                      min={0}
                      value={eSortOrder}
                      onChange={(e) => setESortOrder(e.target.value)}
                      placeholder="Sort order"
                      className="border border-[#E5DAC9] px-2.5 py-1.5"
                    />
                  </div>
                  <div className="grid gap-3 sm:grid-cols-3">
                    <input
                      value={eSeoTitle}
                      onChange={(e) => setESeoTitle(e.target.value)}
                      placeholder="SEO Title override"
                      className="border border-[#E5DAC9] px-2.5 py-1.5"
                    />
                    <input
                      value={eSeoDescription}
                      onChange={(e) => setESeoDescription(e.target.value)}
                      placeholder="SEO Meta Description override"
                      className="border border-[#E5DAC9] px-2.5 py-1.5"
                    />
                    <input
                      value={eOgImage}
                      onChange={(e) => setEOgImage(e.target.value)}
                      placeholder="OG Social Image URL (optional)"
                      className="border border-[#E5DAC9] px-2.5 py-1.5"
                    />
                  </div>
                  <CmsMediaPicker
                    label="Featured Property Image"
                    value={eImage}
                    onChange={setEImage}
                  />
                  <CmsGalleryManager
                    label="Property Multi-Photo Gallery"
                    images={eGallery}
                    featuredImage={eImage}
                    onChange={setEGallery}
                    onSetFeatured={setEImage}
                    defaultCategory="Accommodation"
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
                  <div className="grid gap-2 sm:grid-cols-3">
                    <input
                      value={roomCategoryLabel}
                      onChange={(e) => setRoomCategoryLabel(e.target.value)}
                      placeholder="Category label (e.g. Suite, Luxury Tent)"
                      className="border border-[#E5DAC9] px-2.5 py-1.5"
                    />
                    <input
                      value={roomOccNote}
                      onChange={(e) => setRoomOccNote(e.target.value)}
                      placeholder="Occupancy note (e.g. 2 adults + 1 child)"
                      className="border border-[#E5DAC9] px-2.5 py-1.5"
                    />
                    <input
                      value={roomSizeNote}
                      onChange={(e) => setRoomSizeNote(e.target.value)}
                      placeholder="Room size (e.g. 54 sqm / River terrace)"
                      className="border border-[#E5DAC9] px-2.5 py-1.5"
                    />
                  </div>
                  <div className="space-y-1">
                    <input
                      value={roomAmenities}
                      onChange={(e) => setRoomAmenities(e.target.value)}
                      placeholder="Room amenities (comma separated)"
                      className="w-full border border-[#E5DAC9] px-2.5 py-1.5"
                    />
                    {sharedLibs?.room_amenities?.length ? (
                      <div className="flex flex-wrap gap-1">
                        {sharedLibs.room_amenities.map((chip) => (
                          <button
                            key={chip.id}
                            type="button"
                            onClick={() =>
                              setRoomAmenities((cur) => appendUniqueCommaValue(cur, chip.name))
                            }
                            className="border border-[#E5DAC9] bg-[#FAF6EE] px-1.5 py-0.5 text-[10px] hover:border-[#D96B16]"
                          >
                            + {chip.name}
                          </button>
                        ))}
                      </div>
                    ) : null}
                  </div>
                  <input
                    value={roomDesc}
                    onChange={(e) => setRoomDesc(e.target.value)}
                    placeholder="Room description"
                    className="w-full border border-[#E5DAC9] px-2.5 py-1.5"
                  />
                  <div className="grid gap-2 sm:grid-cols-3">
                    <input
                      value={roomPriceNote}
                      onChange={(e) => setRoomPriceNote(e.target.value)}
                      placeholder="Price note (e.g. From US$295 per night)"
                      className="border border-[#E5DAC9] px-2.5 py-1.5"
                    />
                    <input
                      value={roomInternalRateUsd}
                      onChange={(e) => setRoomInternalRateUsd(e.target.value)}
                      placeholder="Internal Net Cost USD (private)"
                      className="border border-[#E5DAC9] bg-[#FAF6EE] px-2.5 py-1.5"
                    />
                    <input
                      value={roomInternalNotes}
                      onChange={(e) => setRoomInternalNotes(e.target.value)}
                      placeholder="Internal supplier notes (private)"
                      className="border border-[#E5DAC9] bg-[#FAF6EE] px-2.5 py-1.5"
                    />
                  </div>
                  <CmsMediaPicker
                    label="Room Image"
                    value={roomImage}
                    onChange={setRoomImage}
                  />
                  <CmsGalleryManager
                    label="Room Photo Gallery"
                    images={roomGallery}
                    featuredImage={roomImage}
                    onChange={setRoomGallery}
                    onSetFeatured={setRoomImage}
                    defaultCategory="Accommodation"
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
                  {acc.rooms.map((rm, rmIdx) => {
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
                            <div className="grid grid-cols-2 gap-1.5">
                              <input
                                required
                                value={editRoomName}
                                onChange={(e) => setEditRoomName(e.target.value)}
                                placeholder="Room name"
                                className="border border-[#E5DAC9] px-2 py-1"
                              />
                              <input
                                value={editRoomCategoryLabel}
                                onChange={(e) => setEditRoomCategoryLabel(e.target.value)}
                                placeholder="Category label"
                                className="border border-[#E5DAC9] px-2 py-1"
                              />
                            </div>
                            <div className="grid grid-cols-3 gap-1.5">
                              <input
                                value={editRoomBeds}
                                onChange={(e) => setEditRoomBeds(e.target.value)}
                                placeholder="Beds"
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
                            <div className="grid grid-cols-2 gap-1.5">
                              <input
                                value={editRoomOccNote}
                                onChange={(e) => setEditRoomOccNote(e.target.value)}
                                placeholder="Occupancy note"
                                className="border border-[#E5DAC9] px-2 py-1"
                              />
                              <input
                                value={editRoomSizeNote}
                                onChange={(e) => setEditRoomSizeNote(e.target.value)}
                                placeholder="Room size note"
                                className="border border-[#E5DAC9] px-2 py-1"
                              />
                            </div>
                            <div className="space-y-1">
                              <input
                                value={editRoomAmenities}
                                onChange={(e) => setEditRoomAmenities(e.target.value)}
                                placeholder="Room amenities (comma separated)"
                                className="w-full border border-[#E5DAC9] px-2 py-1"
                              />
                              {sharedLibs?.room_amenities?.length ? (
                                <div className="flex flex-wrap gap-1">
                                  {sharedLibs.room_amenities.map((chip) => (
                                    <button
                                      key={chip.id}
                                      type="button"
                                      onClick={() =>
                                        setEditRoomAmenities((cur) =>
                                          appendUniqueCommaValue(cur, chip.name)
                                        )
                                      }
                                      className="border border-[#E5DAC9] bg-[#FAF6EE] px-1.5 py-0.5 text-[10px] hover:border-[#D96B16]"
                                    >
                                      + {chip.name}
                                    </button>
                                  ))}
                                </div>
                              ) : null}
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
                            <div className="grid grid-cols-2 gap-1.5">
                              <input
                                value={editRoomInternalRateUsd}
                                onChange={(e) => setEditRoomInternalRateUsd(e.target.value)}
                                placeholder="Internal Net USD (private)"
                                className="border border-[#E5DAC9] bg-[#FAF6EE] px-2 py-1"
                              />
                              <input
                                value={editRoomInternalNotes}
                                onChange={(e) => setEditRoomInternalNotes(e.target.value)}
                                placeholder="Internal notes (private)"
                                className="border border-[#E5DAC9] bg-[#FAF6EE] px-2 py-1"
                              />
                            </div>
                            <label className="inline-flex items-center gap-1.5 text-[11px] font-semibold">
                              <input
                                type="checkbox"
                                checked={editRoomAvailable}
                                onChange={(e) => setEditRoomAvailable(e.target.checked)}
                                className="accent-[#D96B16]"
                              />
                              <span>Room Category Available on Frontend</span>
                            </label>
                            <CmsMediaPicker
                              label="Room Image"
                              value={editRoomImage}
                              onChange={setEditRoomImage}
                            />
                            <CmsGalleryManager
                              label="Room Photo Gallery"
                              images={editRoomGallery}
                              featuredImage={editRoomImage}
                              onChange={setEditRoomGallery}
                              onSetFeatured={setEditRoomImage}
                              defaultCategory="Accommodation"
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
                              <p className="font-semibold text-[#161412]">
                                {rm.name}
                                {!rm.isAvailable ? " (Hidden)" : ""}
                              </p>
                              <p className="text-[#59524C]">
                                {rm.bedConfiguration} · Max {rm.maxOccupancy} guests
                                {rm.priceCents != null ? ` · From ${formatUsd(rm.priceCents)}/night` : ""}
                                {(rm.galleryImages?.length || 0) > 0
                                  ? ` · ${rm.galleryImages.length} gallery photos`
                                  : ""}
                              </p>
                            </div>
                            {canEdit && (
                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  disabled={rmIdx === 0}
                                  onClick={() => void moveRoomOrder(acc.id, acc.rooms, rmIdx, -1)}
                                  title="Move Up"
                                  className="text-[#59524C] hover:text-[#161412] disabled:opacity-30"
                                >
                                  <ArrowUp className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  type="button"
                                  disabled={rmIdx === acc.rooms.length - 1}
                                  onClick={() => void moveRoomOrder(acc.id, acc.rooms, rmIdx, 1)}
                                  title="Move Down"
                                  className="text-[#59524C] hover:text-[#161412] disabled:opacity-30"
                                >
                                  <ArrowDown className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={async () => {
                                    const r = await fetch(
                                      `/api/admin/accommodations/${acc.id}/rooms/${rm.id}`,
                                      { method: "POST" }
                                    );
                                    if (r.ok) {
                                      setNotice(`Duplicated room "${rm.name}".`);
                                      await load();
                                    }
                                  }}
                                  aria-label={`Duplicate ${rm.name}`}
                                  title="Duplicate Room"
                                  className="text-[#59524C] hover:text-[#161412]"
                                >
                                  <Copy className="h-3.5 w-3.5" />
                                </button>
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

      {deleteImpact && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
        >
          <div className="w-full max-w-md space-y-3 border border-red-400 bg-white p-6 text-xs">
            <h3 className="font-editorial text-2xl font-semibold text-red-900">
              Delete Impact Audit: {deleteImpact.name}
            </h3>
            <p className="text-[#231F1C]">
              Removing this property permanently deletes{" "}
              <strong>{deleteImpact.roomCount} room categories</strong> and unlinks{" "}
              <strong>{deleteImpact.galleryLinks} gallery media tags</strong> (gallery images stay intact).
            </p>
            <p className="font-semibold">
              Type <span className="font-mono text-red-800">{deleteImpact.slug}</span> to confirm:
            </p>
            <input
              value={confirmDeleteSlug}
              onChange={(e) => setConfirmDeleteSlug(e.target.value)}
              className="w-full border border-[#E5DAC9] px-3 py-2"
            />
            <div className="flex gap-2">
              <button
                type="button"
                onClick={async () => {
                  const res = await fetch(`/api/admin/accommodations/${deleteImpact.id}`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                      action: "PERMANENT_DELETE",
                      confirmSlug: confirmDeleteSlug,
                    }),
                  });
                  const d = await res.json();
                  if (res.ok) {
                    setDeleteImpact(null);
                    setNotice(`Permanently deleted "${deleteImpact.name}".`);
                    await load();
                  } else {
                    setNotice(d.error || "Confirmation failed.");
                  }
                }}
                className="bg-red-700 px-4 py-2 font-semibold text-white uppercase"
              >
                Confirm Permanent Delete
              </button>
              <button
                type="button"
                onClick={() => setDeleteImpact(null)}
                className="border border-[#E5DAC9] px-4 py-2"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
