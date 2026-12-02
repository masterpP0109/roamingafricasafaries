"use client";

import { useCallback, useEffect, useState } from "react";
import { CheckCircle2, Plus, RefreshCw, Trash2 } from "lucide-react";

type RoomRow = {
  id: string;
  slug: string;
  name: string;
  categoryLabel: string | null;
  bedConfiguration: string;
  maxOccupancy: number;
  indicativePriceNote: string | null;
  isAvailable: boolean;
};

type AccommodationRow = {
  id: string;
  slug: string;
  name: string;
  style: string;
  locationLabel: string | null;
  status: string;
  verificationStatus: string;
  operatorName: string | null;
  destination: { id: string; name: string };
  rooms: RoomRow[];
};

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
  const [addingRoomFor, setAddingRoomFor] = useState<string | null>(null);
  const [roomName, setRoomName] = useState("");
  const [roomBeds, setRoomBeds] = useState("King or Twin beds");
  const [roomMaxOcc, setRoomMaxOcc] = useState(2);
  const [roomDesc, setRoomDesc] = useState("");
  const [roomPriceNote, setRoomPriceNote] = useState("");

  // New property modal
  const [showNewProp, setShowNewProp] = useState(false);
  const [newPropName, setNewPropName] = useState("");
  const [newPropSlug, setNewPropSlug] = useState("");
  const [newPropStyle, setNewPropStyle] = useState("4-Star Boutique & Safari");
  const [newPropDestId, setNewPropDestId] = useState(destinations[0]?.id || "");
  const [newPropDesc, setNewPropDesc] = useState("");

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
        description: newPropDesc,
        status: "DRAFT",
      }),
    });
    const data = await res.json();
    if (res.ok) {
      setShowNewProp(false);
      setNewPropName("");
      setNewPropSlug("");
      setNewPropDesc("");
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
        indicativePriceNote: roomPriceNote || undefined,
      }),
    });
    if (res.ok) {
      setAddingRoomFor(null);
      setRoomName("");
      setRoomDesc("");
      setRoomPriceNote("");
      setNotice("Room category added.");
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
            Accommodations &amp; Room Categories ({rows.length})
          </h2>
          <p className="text-xs text-[#59524C]">
            Manage Victoria Falls hotels, lodges, distinct room types, occupancy
            limits, and operator verification status.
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
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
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
        {rows.map((acc) => (
          <div
            key={acc.id}
            className="space-y-3 border border-[#E5DAC9] bg-[#FAF6EE] p-5 text-xs"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-semibold text-[#B4520B] uppercase">
                  {acc.style} · {acc.destination.name} · {acc.status} ·{" "}
                  {acc.verificationStatus}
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

            {addingRoomFor === acc.id && (
              <form
                onSubmit={(e) => void addRoom(e, acc.id)}
                className="space-y-2 border border-[#D96B16] bg-white p-4"
              >
                <div className="grid gap-2 sm:grid-cols-3">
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
                  placeholder="Price note (e.g. Quoted per season)"
                  className="w-full border border-[#E5DAC9] px-2.5 py-1.5"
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
                {acc.rooms.map((rm) => (
                  <div
                    key={rm.id}
                    className="flex items-start justify-between gap-2 border border-[#E5DAC9] bg-white p-3"
                  >
                    <div>
                      <p className="font-semibold text-[#161412]">{rm.name}</p>
                      <p className="text-[#59524C]">
                        {rm.bedConfiguration} · Max {rm.maxOccupancy} guests
                      </p>
                    </div>
                    {canEdit && (
                      <button
                        type="button"
                        onClick={() => void deleteRoom(acc.id, rm.id)}
                        aria-label={`Delete ${rm.name}`}
                        className="text-red-700 hover:text-red-900"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
