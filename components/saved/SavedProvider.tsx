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

type SavedContextValue = {
  items: SavedItem[];
  isSaved: (slug: string, type: "experience" | "journey") => boolean;
  toggleSaved: (item: SavedItem) => void;
  clearSaved: () => void;
};

const STORAGE_KEY = "ras_saved_journeys_v1";

const SavedContext = createContext<SavedContextValue>({
  items: [],
  isSaved: () => false,
  toggleSaved: () => {},
  clearSaved: () => {},
});

export function SavedProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<SavedItem[]>([]);

  useEffect(() => {
    void Promise.resolve().then(() => {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as SavedItem[];
          if (Array.isArray(parsed)) setItems(parsed);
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

  return (
    <SavedContext.Provider value={{ items, isSaved, toggleSaved, clearSaved }}>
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
          ? "border-[#23392B] bg-[#23392B] text-[#F4F0E7]"
          : "border-[#D0B78B]/70 bg-[#FAF8F3]/95 text-[#222622] hover:border-[#23392B]"
      }`}
    >
      {saved ? <Check className="h-3.5 w-3.5" /> : <Bookmark className="h-3.5 w-3.5" />}
      {!compact && <span>{saved ? "Saved" : "Save"}</span>}
    </button>
  );
}
