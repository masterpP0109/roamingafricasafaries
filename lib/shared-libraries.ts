export type SharedLibraryKind =
  | "property_amenities"
  | "room_amenities"
  | "rate_templates"
  | "offer_templates";

export type SharedLibraryEntry = {
  id: string;
  kind: SharedLibraryKind;
  name: string;
  category?: string;
  description?: string;
  defaultPriceCents?: number | null;
};

export type SharedLibrariesStore = Record<SharedLibraryKind, SharedLibraryEntry[]>;

export const DEFAULT_SHARED_LIBRARIES: SharedLibrariesStore = {
  property_amenities: [
    { id: "pa-pool", kind: "property_amenities", name: "Swimming Pool", category: "Leisure" },
    { id: "pa-wifi", kind: "property_amenities", name: "Complimentary Wi-Fi", category: "Connectivity" },
    { id: "pa-riverview", kind: "property_amenities", name: "Zambezi River Views", category: "Setting" },
    { id: "pa-restaurant", kind: "property_amenities", name: "On-site Dining & Bar", category: "Dining" },
    { id: "pa-transfer", kind: "property_amenities", name: "Airport Shuttle Desk", category: "Transfers" },
    { id: "pa-spa", kind: "property_amenities", name: "Spa & Wellness Suite", category: "Wellness" },
  ],
  room_amenities: [
    { id: "ra-ac", kind: "room_amenities", name: "Air Conditioning", category: "Climate" },
    { id: "ra-net", kind: "room_amenities", name: "Mosquito Netting", category: "Comfort" },
    { id: "ra-balcony", kind: "room_amenities", name: "Private Veranda / Balcony", category: "Outdoor" },
    { id: "ra-safe", kind: "room_amenities", name: "In-Room Digital Safe", category: "Security" },
    { id: "ra-tea", kind: "room_amenities", name: "Tea & Coffee Station", category: "Refreshments" },
  ],
  rate_templates: [
    {
      id: "rt-bb",
      kind: "rate_templates",
      name: "Bed & Breakfast Standard Plan",
      description: "Includes daily breakfast and standard lodge Wi-Fi.",
      defaultPriceCents: 22000,
    },
    {
      id: "rt-db",
      kind: "rate_templates",
      name: "Half Board (Dinner, Bed & Breakfast)",
      description: "Includes breakfast and three-course evening dining.",
      defaultPriceCents: 31000,
    },
    {
      id: "rt-ai",
      kind: "rate_templates",
      name: "Fully Inclusive River Sanctuary Plan",
      description: "Includes all meals, local house beverages, and selected daily river or park activities.",
      defaultPriceCents: 49500,
    },
  ],
  offer_templates: [
    {
      id: "ot-stay3",
      kind: "offer_templates",
      name: "Stay 4 Nights, Pay for 3",
      description: "Applicable across shoulder and green-season travel windows on selected riverfront lodges.",
    },
    {
      id: "ot-honeymoon",
      kind: "offer_templates",
      name: "Honeymoon Sunset Upgrade",
      description: "Complimentary private sundowner setup and romantic room turndown.",
    },
  ],
};

export function normalizeSharedLibraries(raw: unknown): SharedLibrariesStore {
  const base: SharedLibrariesStore = {
    property_amenities: [...DEFAULT_SHARED_LIBRARIES.property_amenities],
    room_amenities: [...DEFAULT_SHARED_LIBRARIES.room_amenities],
    rate_templates: [...DEFAULT_SHARED_LIBRARIES.rate_templates],
    offer_templates: [...DEFAULT_SHARED_LIBRARIES.offer_templates],
  };
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return base;
  const obj = raw as Record<string, unknown>;
  (["property_amenities", "room_amenities", "rate_templates", "offer_templates"] as const).forEach(
    (kind) => {
      const list = obj[kind];
      if (Array.isArray(list)) {
        base[kind] = list
          .filter((x): x is Record<string, unknown> => Boolean(x && typeof x === "object"))
          .map((x) => ({
            id: typeof x.id === "string" && x.id.trim() ? x.id : `${kind}-${Date.now()}`,
            kind,
            name: typeof x.name === "string" ? x.name.trim() : "",
            category: typeof x.category === "string" ? x.category.trim() : undefined,
            description: typeof x.description === "string" ? x.description.trim() : undefined,
            defaultPriceCents:
              typeof x.defaultPriceCents === "number" ? Math.round(x.defaultPriceCents) : null,
          }))
          .filter((x) => x.name.length > 0);
      }
    }
  );
  return base;
}

export function countSharedLibraryDependencies(
  entryName: string,
  kind: SharedLibraryKind,
  accommodations: Array<{
    amenities: string[];
    rooms: Array<{ amenities: string[] }>;
  }>
): number {
  const lower = entryName.trim().toLowerCase();
  if (!lower) return 0;
  let count = 0;
  if (kind === "property_amenities") {
    for (const acc of accommodations) {
      if (acc.amenities.some((a) => a.trim().toLowerCase() === lower)) count += 1;
    }
  } else if (kind === "room_amenities") {
    for (const acc of accommodations) {
      if (
        acc.rooms.some((r) => r.amenities.some((a) => a.trim().toLowerCase() === lower))
      ) {
        count += 1;
      }
    }
  }
  return count;
}
