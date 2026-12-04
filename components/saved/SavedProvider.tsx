"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { Bookmark, Check } from "lucide-react";

export type SavedItem = {
  type: "experience" | "journey";
  slug: string;
  title: string;
  subtitle?: string;
  image?: string;
  priceCents?: number | null;
};

export type TimeSlotPreference =
  | "MORNING"
  | "AFTERNOON"
  | "EVENING"
  | "FULL_DAY"
  | "FLEXIBLE";

export type BasketItem = {
  id: string;
  type: "experience" | "journey";
  experienceId?: string;
  slug: string;
  title: string;
  category: string;
  destinationName: string;
  image: string;
  preferredDate: string;
  timeSlot: TimeSlotPreference;
  adultsCount: number;
  childrenCount: number;
  childAges: number[];
  variantId?: string | null;
  variantName?: string | null;
  residencyTier?: "ZIMBABWEAN" | "SADC" | "INTERNATIONAL" | null;
  unitPriceCents: number | null;
  estimatedSubtotalCents: number;
  durationHours: number;
  minAge: number;
};

type SavedContextValue = {
  items: SavedItem[];
  isSaved: (slug: string, type: "experience" | "journey") => boolean;
  toggleSaved: (item: SavedItem) => void;
  clearSaved: () => void;
  basketItems: BasketItem[];
  addToBasket: (item: Omit<BasketItem, "id">) => string;
  updateBasketItem: (id: string, patch: Partial<BasketItem>) => void;
  removeFromBasket: (id: string) => void;
  clearBasket: () => void;
  replaceBasket: (items: BasketItem[]) => void;
};

const STORAGE_KEY = "ras_saved_journeys_v1";
const BASKET_STORAGE_KEY = "ras_safari_basket_v1";

const SavedContext = createContext<SavedContextValue>({
  items: [],
  isSaved: () => false,
  toggleSaved: () => {},
  clearSaved: () => {},
  basketItems: [],
  addToBasket: () => "",
  updateBasketItem: () => {},
  removeFromBasket: () => {},
  clearBasket: () => {},
  replaceBasket: () => {},
});

export function SavedProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<SavedItem[]>([]);
  const [basketItems, setBasketItems] = useState<BasketItem[]>([]);

  useEffect(() => {
    void Promise.resolve().then(() => {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as SavedItem[];
          if (Array.isArray(parsed)) setItems(parsed);
        }
        const rawBasket = localStorage.getItem(BASKET_STORAGE_KEY);
        if (rawBasket) {
          const parsedBasket = JSON.parse(rawBasket) as BasketItem[];
          if (Array.isArray(parsedBasket)) setBasketItems(parsedBasket);
        }
      } catch {
        // ignore storage errors
      }
    });
  }, []);

  const persist = (next: SavedItem[]) => {
    setItems(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const persistBasket = (next: BasketItem[]) => {
    setBasketItems(next);
    try {
      localStorage.setItem(BASKET_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const isSaved = (slug: string, type: "experience" | "journey") =>
    items.some((i) => i.slug === slug && i.type === type);

  const toggleSaved = (item: SavedItem) => {
    const exists = isSaved(item.slug, item.type);
    const next = exists
      ? items.filter((i) => !(i.slug === item.slug && i.type === item.type))
      : [...items, item];
    persist(next);

    void fetch("/api/analytics/event", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        eventName: item.type === "experience" ? "save_experience" : "save_journey",
        properties: { slug: item.slug, action: exists ? "remove" : "add" },
      }),
    }).catch(() => {});
  };

  const clearSaved = () => persist([]);

  const addToBasket = (item: Omit<BasketItem, "id">): string => {
    const id = `bsk-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
    const next = [...basketItems, { ...item, id }];
    persistBasket(next);
    void fetch("/api/analytics/event", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        eventName: "add_to_safari_basket",
        properties: { slug: item.slug, type: item.type },
      }),
    }).catch(() => {});
    return id;
  };

  const updateBasketItem = (id: string, patch: Partial<BasketItem>) => {
    const next = basketItems.map((it) => (it.id === id ? { ...it, ...patch } : it));
    persistBasket(next);
  };

  const removeFromBasket = (id: string) => {
    persistBasket(basketItems.filter((it) => it.id !== id));
  };

  const clearBasket = () => persistBasket([]);
  const replaceBasket = (next: BasketItem[]) => persistBasket(next);

  return (
    <SavedContext.Provider
      value={{
        items,
        isSaved,
        toggleSaved,
        clearSaved,
        basketItems,
        addToBasket,
        updateBasketItem,
        removeFromBasket,
        clearBasket,
        replaceBasket,
      }}
    >
      {children}
    </SavedContext.Provider>
  );
}

export function useSaved() {
  return useContext(SavedContext);
}

export function SaveButton({
  item,
  compact = false,
}: {
  item: SavedItem;
  compact?: boolean;
}) {
  const { isSaved, toggleSaved } = useSaved();
  const saved = isSaved(item.slug, item.type);

  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleSaved(item);
      }}
      aria-pressed={saved}
      aria-label={saved ? `Remove ${item.title} from saved` : `Save ${item.title}`}
      className={`inline-flex items-center gap-1.5 border px-3 py-1.5 text-xs font-medium tracking-wide transition-colors ${
        saved
          ? "border-[#161412] bg-[#161412] text-[#F3ECE0]"
          : "border-[#EA7D19]/70 bg-[#FAF6EE]/95 text-[#231F1C] hover:border-[#161412]"
      }`}
    >
      {saved ? <Check className="h-3.5 w-3.5" /> : <Bookmark className="h-3.5 w-3.5" />}
      {!compact && <span>{saved ? "Saved" : "Save"}</span>}
    </button>
  );
}
