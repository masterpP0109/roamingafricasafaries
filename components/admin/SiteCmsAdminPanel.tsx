"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { Plus, RotateCcw, Save, Trash2 } from "lucide-react";
import {
  DEFAULT_SITE_FRONTEND_CONTENT,
  normalizeSiteFrontendContent,
  type SiteFrontendContent,
} from "@/lib/site-content";
import { CmsMediaPicker, type MediaLibraryOption } from "@/components/admin/CmsMediaPicker";

type ImageSource = { url: string; label: string };
type Workflow = {
  bookingRequestsEnabled: boolean;
  onlinePaymentsEnabled: boolean;
  defaultDepositPercent: number;
};
type CmsPayload = {
  imageSources: ImageSource[];
  mediaAssets: MediaLibraryOption[];
  mediaOverrides: Record<string, string>;
  workflow: Workflow;
  content?: SiteFrontendContent;
  hasDraft?: boolean;
  draftMediaOverrides?: Record<string, string> | null;
  draftWorkflow?: Workflow | null;
  draftContent?: SiteFrontendContent | null;
};

type SubTab =
  | "HOME"
  | "VISIBILITY"
  | "DESIGN"
  | "HEADER"
  | "PAGES"
  | "BRAND"
  | "IMAGE_SLOTS"
  | "WORKFLOW";

const DEFAULT_WORKFLOW: Workflow = {
  bookingRequestsEnabled: true,
  onlinePaymentsEnabled: true,
  defaultDepositPercent: 30,
};

export function SiteCmsAdminPanel() {
  const [data, setData] = useState<CmsPayload | null>(null);
  const [overrides, setOverrides] = useState<Record<string, string>>({});
  const [workflow, setWorkflow] = useState<Workflow>(DEFAULT_WORKFLOW);
  const [content, setContent] = useState<SiteFrontendContent>(
    DEFAULT_SITE_FRONTEND_CONTENT
  );
  const [subTab, setSubTab] = useState<SubTab>("HOME");
  const [search, setSearch] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [hasDraft, setHasDraft] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/site-cms")
      .then(async (r) => ({ ok: r.ok, d: await r.json() }))
      .then((cmsRes) => {
        const payload = cmsRes.d as CmsPayload & { error?: string };
        if (!cmsRes.ok) throw new Error(payload.error || "Unable to load CMS settings.");
        if (!active) return;
        setData(payload);
        setHasDraft(Boolean(payload.hasDraft));
        setOverrides(
          (payload.hasDraft && payload.draftMediaOverrides) || payload.mediaOverrides || {}
        );
        setWorkflow((payload.hasDraft && payload.draftWorkflow) || payload.workflow || DEFAULT_WORKFLOW);
        setContent(
          normalizeSiteFrontendContent(
            (payload.hasDraft && payload.draftContent) || payload.content
          )
        );
      })
      .catch((error: unknown) => {
        if (active) {
          setNotice(error instanceof Error ? error.message : "Unable to load CMS settings.");
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const filteredSources = useMemo(() => {
    if (!data) return [];
    const query = search.trim().toLowerCase();
    return query
      ? data.imageSources.filter(
          (source) =>
            source.label.toLowerCase().includes(query) ||
            source.url.toLowerCase().includes(query)
        )
      : data.imageSources;
  }, [data, search]);

  async function save(
    mode: "SAVE_LIVE" | "SAVE_DRAFT" | "PUBLISH_DRAFT" | "DISCARD_DRAFT" = "SAVE_LIVE"
  ) {
    setBusy(true);
    setNotice(null);
    try {
      const response = await fetch("/api/admin/site-cms", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode, mediaOverrides: overrides, workflow, content }),
      });
      const payload = (await response.json()) as { error?: string; hasDraft?: boolean };
      if (!response.ok) throw new Error(payload.error || "Unable to save CMS settings.");
      setHasDraft(Boolean(payload.hasDraft));
      setNotice(
        mode === "SAVE_DRAFT"
          ? "Staged draft saved privately without affecting live visitors."
          : mode === "DISCARD_DRAFT"
          ? "Staged draft discarded."
          : "All website changes published live and public pages revalidated."
      );
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Unable to save CMS settings.");
    } finally {
      setBusy(false);
    }
  }

  if (!data) {
    return (
      <div className="border border-[#E5DAC9] bg-[#FAF6EE] p-6 text-sm">
        {notice || "Loading complete website CMS editor…"}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border border-[#D96B16] bg-[#FAF6EE] p-4">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.2em] text-[#B4520B] uppercase">
            Full Frontend CMS
          </p>
          <h2 className="font-editorial text-2xl font-semibold text-[#161412]">
            Edit Website Copy, Photos, Hero Banners, Brand &amp; Workflows
          </h2>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              if (
                window.confirm(
                  "Reset homepage & page copy back to factory defaults? Save afterwards to apply."
                )
              ) {
                setContent(DEFAULT_SITE_FRONTEND_CONTENT);
                setNotice("Defaults loaded into editor — click Publish Live Changes to apply.");
              }
            }}
            className="inline-flex items-center gap-1.5 border border-[#E5DAC9] bg-white px-3 py-2 text-xs font-semibold text-[#161412]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset Defaults</span>
          </button>
          <button
            type="button"
            onClick={() => void save("SAVE_DRAFT")}
            disabled={busy}
            className="border border-[#161412] bg-white px-4 py-2 text-xs font-semibold text-[#161412] uppercase disabled:opacity-50"
          >
            Save Staged Draft
          </button>
          {hasDraft && (
            <>
              <button
                type="button"
                onClick={() => void save("DISCARD_DRAFT")}
                disabled={busy}
                className="border border-red-300 bg-white px-3 py-2 text-xs font-semibold text-red-700 uppercase disabled:opacity-50"
              >
                Discard Draft
              </button>
              <button
                type="button"
                onClick={() => void save("PUBLISH_DRAFT")}
                disabled={busy}
                className="bg-emerald-700 px-4 py-2 text-xs font-semibold text-white uppercase disabled:opacity-50"
              >
                Publish Draft Live
              </button>
            </>
          )}
          <button
            type="button"
            onClick={() => void save("SAVE_LIVE")}
            disabled={busy}
            className="inline-flex items-center gap-1.5 bg-[#161412] px-5 py-2 text-xs font-semibold tracking-wider text-[#FAF6EE] uppercase hover:bg-[#D96B16] disabled:opacity-50"
          >
            <Save className="h-3.5 w-3.5" />
            <span>{busy ? "Saving..." : "Save & Publish Live"}</span>
          </button>
        </div>
      </div>

      {hasDraft && (
        <div className="border border-amber-400 bg-amber-50 p-3 text-xs font-medium text-amber-950">
          You have an unpublished staged draft loaded in this editor. Click{" "}
          <strong>Publish Draft Live</strong> to push it to visitors or{" "}
          <strong>Discard Draft</strong> to revert.
        </div>
      )}

      {notice && (
        <p role="status" className="border border-[#D96B16] bg-white p-3 text-xs font-medium text-[#161412]">
          {notice}
        </p>
      )}

      {/* Sub-tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#E5DAC9] pb-3 text-xs">
        {(
          [
            { id: "HOME", label: "Homepage Copy & Images" },
            { id: "VISIBILITY", label: "Section Visibility" },
            { id: "DESIGN", label: "Colors & Typography" },
            { id: "HEADER", label: "Header & Navigation" },
            { id: "PAGES", label: "All Page Heroes" },
            { id: "BRAND", label: "Brand Details" },
            { id: "IMAGE_SLOTS", label: "Global Image Overrides" },
            { id: "WORKFLOW", label: "Booking & Payments" },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setSubTab(t.id)}
            className={`px-3.5 py-2 font-semibold uppercase transition-colors ${
              subTab === t.id
                ? "bg-[#161412] text-[#FAF6EE]"
                : "border border-[#E5DAC9] bg-white text-[#161412] hover:border-[#D96B16]"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {subTab === "HOME" && (
        <div className="space-y-6 text-xs">
          {/* Homepage Hero */}
          <section className="space-y-3 border border-[#E5DAC9] bg-[#FAF6EE] p-5">
            <h3 className="font-editorial text-2xl font-semibold text-[#161412]">
              Homepage Hero Banner
            </h3>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block font-semibold uppercase">Eyebrow</label>
                <input
                  value={content.home.hero.eyebrow}
                  onChange={(e) =>
                    setContent((c) => ({
                      ...c,
                      home: { ...c.home, hero: { ...c.home.hero, eyebrow: e.target.value } },
                    }))
                  }
                  className="mt-1 w-full border border-[#E5DAC9] bg-white px-3 py-2"
                />
              </div>
              <div>
                <label className="block font-semibold uppercase">Main Headline</label>
                <input
                  value={content.home.hero.title}
                  onChange={(e) =>
                    setContent((c) => ({
                      ...c,
                      home: { ...c.home, hero: { ...c.home.hero, title: e.target.value } },
                    }))
                  }
                  className="mt-1 w-full border border-[#E5DAC9] bg-white px-3 py-2"
                />
              </div>
            </div>
            <div>
              <label className="block font-semibold uppercase">Hero Description</label>
              <textarea
                rows={2}
                value={content.home.hero.description}
                onChange={(e) =>
                  setContent((c) => ({
                    ...c,
                    home: { ...c.home, hero: { ...c.home.hero, description: e.target.value } },
                  }))
                }
                className="mt-1 w-full border border-[#E5DAC9] bg-white px-3 py-2"
              />
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label className="block font-semibold uppercase">Primary Button</label>
                <input
                  value={content.home.hero.primaryCtaLabel}
                  onChange={(e) =>
                    setContent((c) => ({
                      ...c,
                      home: {
                        ...c.home,
                        hero: { ...c.home.hero, primaryCtaLabel: e.target.value },
                      },
                    }))
                  }
                  className="mt-1 w-full border border-[#E5DAC9] bg-white px-3 py-2"
                />
              </div>
              <div>
                <label className="block font-semibold uppercase">Secondary Button</label>
                <input
                  value={content.home.hero.secondaryCtaLabel}
                  onChange={(e) =>
                    setContent((c) => ({
                      ...c,
                      home: {
                        ...c.home,
                        hero: { ...c.home.hero, secondaryCtaLabel: e.target.value },
                      },
                    }))
                  }
                  className="mt-1 w-full border border-[#E5DAC9] bg-white px-3 py-2"
                />
              </div>
              <div>
                <label className="block font-semibold uppercase">Image Alt Text</label>
                <input
                  value={content.home.hero.imageAlt}
                  onChange={(e) =>
                    setContent((c) => ({
                      ...c,
                      home: { ...c.home, hero: { ...c.home.hero, imageAlt: e.target.value } },
                    }))
                  }
                  className="mt-1 w-full border border-[#E5DAC9] bg-white px-3 py-2"
                />
              </div>
            </div>
            <CmsMediaPicker
              label="Hero Background Image"
              value={content.home.hero.image}
              mediaAssets={data.mediaAssets}
              onChange={(url) =>
                setContent((c) => ({
                  ...c,
                  home: { ...c.home, hero: { ...c.home.hero, image: url } },
                }))
              }
            />
          </section>

          {/* Motivations */}
          <section className="space-y-3 border border-[#E5DAC9] bg-[#FAF6EE] p-5">
            <h3 className="font-editorial text-2xl font-semibold text-[#161412]">
              Travel Motivations Section
            </h3>
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                value={content.home.motivations.eyebrow}
                onChange={(e) =>
                  setContent((c) => ({
                    ...c,
                    home: {
                      ...c.home,
                      motivations: { ...c.home.motivations, eyebrow: e.target.value },
                    },
                  }))
                }
                placeholder="Eyebrow"
                className="border border-[#E5DAC9] bg-white px-3 py-2"
              />
              <input
                value={content.home.motivations.title}
                onChange={(e) =>
                  setContent((c) => ({
                    ...c,
                    home: {
                      ...c.home,
                      motivations: { ...c.home.motivations, title: e.target.value },
                    },
                  }))
                }
                placeholder="Heading"
                className="border border-[#E5DAC9] bg-white px-3 py-2"
              />
            </div>
            <textarea
              rows={2}
              value={content.home.motivations.description}
              onChange={(e) =>
                setContent((c) => ({
                  ...c,
                  home: {
                    ...c.home,
                    motivations: { ...c.home.motivations, description: e.target.value },
                  },
                }))
              }
              className="w-full border border-[#E5DAC9] bg-white px-3 py-2"
            />
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {content.home.motivations.items.map((item, idx) => (
                <div key={item.key} className="space-y-2 border border-[#E5DAC9] bg-white p-3">
                  <input
                    value={item.title}
                    onChange={(e) =>
                      setContent((c) => {
                        const items = [...c.home.motivations.items];
                        items[idx] = { ...items[idx], title: e.target.value };
                        return {
                          ...c,
                          home: {
                            ...c.home,
                            motivations: { ...c.home.motivations, items },
                          },
                        };
                      })
                    }
                    className="w-full border border-[#E5DAC9] px-2 py-1 font-semibold"
                  />
                  <textarea
                    rows={2}
                    value={item.description}
                    onChange={(e) =>
                      setContent((c) => {
                        const items = [...c.home.motivations.items];
                        items[idx] = { ...items[idx], description: e.target.value };
                        return {
                          ...c,
                          home: {
                            ...c.home,
                            motivations: { ...c.home.motivations, items },
                          },
                        };
                      })
                    }
                    className="w-full border border-[#E5DAC9] px-2 py-1"
                  />
                </div>
              ))}
            </div>
          </section>

          {/* Air, Land & Water Pillars */}
          <section className="space-y-3 border border-[#E5DAC9] bg-[#FAF6EE] p-5">
            <h3 className="font-editorial text-2xl font-semibold text-[#161412]">
              Air, Land &amp; Water Pillars
            </h3>
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                value={content.home.pillars.eyebrow}
                onChange={(e) =>
                  setContent((c) => ({
                    ...c,
                    home: { ...c.home, pillars: { ...c.home.pillars, eyebrow: e.target.value } },
                  }))
                }
                className="border border-[#E5DAC9] bg-white px-3 py-2"
              />
              <input
                value={content.home.pillars.title}
                onChange={(e) =>
                  setContent((c) => ({
                    ...c,
                    home: { ...c.home, pillars: { ...c.home.pillars, title: e.target.value } },
                  }))
                }
                className="border border-[#E5DAC9] bg-white px-3 py-2"
              />
            </div>
            <div className="grid gap-4 lg:grid-cols-3">
              {content.home.pillars.items.map((pillar, idx) => (
                <div key={pillar.category} className="space-y-2 border border-[#E5DAC9] bg-white p-3">
                  <p className="font-semibold text-[#B4520B]">{pillar.category} PILLAR</p>
                  <input
                    value={pillar.title}
                    onChange={(e) =>
                      setContent((c) => {
                        const items = [...c.home.pillars.items];
                        items[idx] = { ...items[idx], title: e.target.value };
                        return { ...c, home: { ...c.home, pillars: { ...c.home.pillars, items } } };
                      })
                    }
                    className="w-full border border-[#E5DAC9] px-2 py-1 font-semibold"
                  />
                  <textarea
                    rows={2}
                    value={pillar.copy}
                    onChange={(e) =>
                      setContent((c) => {
                        const items = [...c.home.pillars.items];
                        items[idx] = { ...items[idx], copy: e.target.value };
                        return { ...c, home: { ...c.home, pillars: { ...c.home.pillars, items } } };
                      })
                    }
                    className="w-full border border-[#E5DAC9] px-2 py-1"
                  />
                  <input
                    value={pillar.cta}
                    onChange={(e) =>
                      setContent((c) => {
                        const items = [...c.home.pillars.items];
                        items[idx] = { ...items[idx], cta: e.target.value };
                        return { ...c, home: { ...c.home, pillars: { ...c.home.pillars, items } } };
                      })
                    }
                    className="w-full border border-[#E5DAC9] px-2 py-1"
                  />
                  <CmsMediaPicker
                    label="Pillar Image"
                    value={pillar.image}
                    mediaAssets={data.mediaAssets}
                    onChange={(url) =>
                      setContent((c) => {
                        const items = [...c.home.pillars.items];
                        items[idx] = { ...items[idx], image: url };
                        return { ...c, home: { ...c.home, pillars: { ...c.home.pillars, items } } };
                      })
                    }
                  />
                </div>
              ))}
            </div>
          </section>

          {/* Section Headings */}
          <section className="space-y-3 border border-[#E5DAC9] bg-[#FAF6EE] p-5">
            <h3 className="font-editorial text-2xl font-semibold text-[#161412]">
              Homepage Section Introductions
            </h3>
            <div className="grid gap-4 md:grid-cols-2">
              {(
                [
                  ["featuredExperiences", "Featured Experiences"],
                  ["journeys", "Signature Safari Journeys"],
                  ["destinations", "Explore Our Destinations"],
                  ["accommodations", "Handpicked Accommodations"],
                  ["gallery", "Photography & Video Gallery"],
                  ["specialists", "Travel Specialists"],
                  ["reviews", "Traveller Stories / Reviews"],
                ] as const
              ).map(([sectionKey, label]) => {
                const sec = content.home[sectionKey];
                return (
                  <div key={sectionKey} className="space-y-2 border border-[#E5DAC9] bg-white p-3">
                    <p className="font-semibold text-[#B4520B] uppercase">{label}</p>
                    <input
                      value={sec.eyebrow}
                      onChange={(e) =>
                        setContent((c) => ({
                          ...c,
                          home: {
                            ...c.home,
                            [sectionKey]: { ...c.home[sectionKey], eyebrow: e.target.value },
                          },
                        }))
                      }
                      placeholder="Eyebrow"
                      className="w-full border border-[#E5DAC9] px-2 py-1"
                    />
                    <input
                      value={sec.title}
                      onChange={(e) =>
                        setContent((c) => ({
                          ...c,
                          home: {
                            ...c.home,
                            [sectionKey]: { ...c.home[sectionKey], title: e.target.value },
                          },
                        }))
                      }
                      placeholder="Title"
                      className="w-full border border-[#E5DAC9] px-2 py-1 font-semibold"
                    />
                    <textarea
                      rows={2}
                      value={sec.description}
                      onChange={(e) =>
                        setContent((c) => ({
                          ...c,
                          home: {
                            ...c.home,
                            [sectionKey]: { ...c.home[sectionKey], description: e.target.value },
                          },
                        }))
                      }
                      className="w-full border border-[#E5DAC9] px-2 py-1"
                    />
                  </div>
                );
              })}
            </div>
          </section>

          {/* Day in the Wild */}
          <section className="space-y-3 border border-[#E5DAC9] bg-[#FAF6EE] p-5">
            <h3 className="font-editorial text-2xl font-semibold text-[#161412]">
              A Day in the Wild
            </h3>
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                value={content.home.dayInTheWild.eyebrow}
                onChange={(e) =>
                  setContent((c) => ({
                    ...c,
                    home: {
                      ...c.home,
                      dayInTheWild: { ...c.home.dayInTheWild, eyebrow: e.target.value },
                    },
                  }))
                }
                className="border border-[#E5DAC9] bg-white px-3 py-2"
              />
              <input
                value={content.home.dayInTheWild.title}
                onChange={(e) =>
                  setContent((c) => ({
                    ...c,
                    home: {
                      ...c.home,
                      dayInTheWild: { ...c.home.dayInTheWild, title: e.target.value },
                    },
                  }))
                }
                className="border border-[#E5DAC9] bg-white px-3 py-2"
              />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {content.home.dayInTheWild.chapters.map((ch, idx) => (
                <div key={`${ch.time}-${idx}`} className="space-y-2 border border-[#E5DAC9] bg-white p-3">
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      value={ch.time}
                      onChange={(e) =>
                        setContent((c) => {
                          const chapters = [...c.home.dayInTheWild.chapters];
                          chapters[idx] = { ...chapters[idx], time: e.target.value };
                          return {
                            ...c,
                            home: { ...c.home, dayInTheWild: { ...c.home.dayInTheWild, chapters } },
                          };
                        })
                      }
                      className="border border-[#E5DAC9] px-2 py-1"
                    />
                    <input
                      value={ch.label}
                      onChange={(e) =>
                        setContent((c) => {
                          const chapters = [...c.home.dayInTheWild.chapters];
                          chapters[idx] = { ...chapters[idx], label: e.target.value };
                          return {
                            ...c,
                            home: { ...c.home, dayInTheWild: { ...c.home.dayInTheWild, chapters } },
                          };
                        })
                      }
                      className="border border-[#E5DAC9] px-2 py-1"
                    />
                  </div>
                  <input
                    value={ch.title}
                    onChange={(e) =>
                      setContent((c) => {
                        const chapters = [...c.home.dayInTheWild.chapters];
                        chapters[idx] = { ...chapters[idx], title: e.target.value };
                        return {
                          ...c,
                          home: { ...c.home, dayInTheWild: { ...c.home.dayInTheWild, chapters } },
                        };
                      })
                    }
                    className="w-full border border-[#E5DAC9] px-2 py-1 font-semibold"
                  />
                  <textarea
                    rows={2}
                    value={ch.copy}
                    onChange={(e) =>
                      setContent((c) => {
                        const chapters = [...c.home.dayInTheWild.chapters];
                        chapters[idx] = { ...chapters[idx], copy: e.target.value };
                        return {
                          ...c,
                          home: { ...c.home, dayInTheWild: { ...c.home.dayInTheWild, chapters } },
                        };
                      })
                    }
                    className="w-full border border-[#E5DAC9] px-2 py-1"
                  />
                  <CmsMediaPicker
                    label="Chapter Image"
                    value={ch.image}
                    mediaAssets={data.mediaAssets}
                    onChange={(url) =>
                      setContent((c) => {
                        const chapters = [...c.home.dayInTheWild.chapters];
                        chapters[idx] = { ...chapters[idx], image: url };
                        return {
                          ...c,
                          home: { ...c.home, dayInTheWild: { ...c.home.dayInTheWild, chapters } },
                        };
                      })
                    }
                  />
                </div>
              ))}
            </div>
          </section>

          {/* FAQs */}
          <section className="space-y-3 border border-[#E5DAC9] bg-[#FAF6EE] p-5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-editorial text-2xl font-semibold text-[#161412]">
                Homepage FAQs ({content.home.faqs.items.length})
              </h3>
              <button
                type="button"
                onClick={() =>
                  setContent((c) => ({
                    ...c,
                    home: {
                      ...c.home,
                      faqs: {
                        ...c.home.faqs,
                        items: [
                          ...c.home.faqs.items,
                          { title: "New Question", body: "Answer details..." },
                        ],
                      },
                    },
                  }))
                }
                className="inline-flex items-center gap-1 bg-[#D96B16] px-3 py-1.5 font-semibold text-white uppercase"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add FAQ</span>
              </button>
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              {content.home.faqs.items.map((faq, idx) => (
                <div key={idx} className="space-y-2 border border-[#E5DAC9] bg-white p-3">
                  <div className="flex items-center gap-2">
                    <input
                      value={faq.title}
                      onChange={(e) =>
                        setContent((c) => {
                          const items = [...c.home.faqs.items];
                          items[idx] = { ...items[idx], title: e.target.value };
                          return { ...c, home: { ...c.home, faqs: { ...c.home.faqs, items } } };
                        })
                      }
                      className="flex-1 border border-[#E5DAC9] px-2 py-1 font-semibold"
                    />
                    {content.home.faqs.items.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setContent((c) => ({
                            ...c,
                            home: {
                              ...c.home,
                              faqs: {
                                ...c.home.faqs,
                                items: c.home.faqs.items.filter((_, i) => i !== idx),
                              },
                            },
                          }))
                        }
                        aria-label="Remove FAQ"
                        className="text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                  <textarea
                    rows={2}
                    value={faq.body}
                    onChange={(e) =>
                      setContent((c) => {
                        const items = [...c.home.faqs.items];
                        items[idx] = { ...items[idx], body: e.target.value };
                        return { ...c, home: { ...c.home, faqs: { ...c.home.faqs, items } } };
                      })
                    }
                    className="w-full border border-[#E5DAC9] px-2 py-1"
                  />
                </div>
              ))}
            </div>
          </section>

          {/* Final CTA */}
          <section className="space-y-3 border border-[#E5DAC9] bg-[#FAF6EE] p-5">
            <h3 className="font-editorial text-2xl font-semibold text-[#161412]">
              Final Call-to-Action Banner
            </h3>
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                value={content.home.finalCta.eyebrow}
                onChange={(e) =>
                  setContent((c) => ({
                    ...c,
                    home: { ...c.home, finalCta: { ...c.home.finalCta, eyebrow: e.target.value } },
                  }))
                }
                className="border border-[#E5DAC9] bg-white px-3 py-2"
              />
              <input
                value={content.home.finalCta.title}
                onChange={(e) =>
                  setContent((c) => ({
                    ...c,
                    home: { ...c.home, finalCta: { ...c.home.finalCta, title: e.target.value } },
                  }))
                }
                className="border border-[#E5DAC9] bg-white px-3 py-2"
              />
            </div>
            <textarea
              rows={2}
              value={content.home.finalCta.description}
              onChange={(e) =>
                setContent((c) => ({
                  ...c,
                  home: {
                    ...c.home,
                    finalCta: { ...c.home.finalCta, description: e.target.value },
                  },
                }))
              }
              className="w-full border border-[#E5DAC9] bg-white px-3 py-2"
            />
          </section>
        </div>
      )}

      {subTab === "PAGES" && (
        <div className="space-y-6 text-xs">
          {/* About Page */}
          <section className="space-y-3 border border-[#E5DAC9] bg-[#FAF6EE] p-5">
            <h3 className="font-editorial text-2xl font-semibold text-[#161412]">
              About Us Page (/about)
            </h3>
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                value={content.pages.about.hero.eyebrow}
                onChange={(e) =>
                  setContent((c) => ({
                    ...c,
                    pages: {
                      ...c.pages,
                      about: {
                        ...c.pages.about,
                        hero: { ...c.pages.about.hero, eyebrow: e.target.value },
                      },
                    },
                  }))
                }
                placeholder="Hero Eyebrow"
                className="border border-[#E5DAC9] bg-white px-3 py-2"
              />
              <input
                value={content.pages.about.hero.title}
                onChange={(e) =>
                  setContent((c) => ({
                    ...c,
                    pages: {
                      ...c.pages,
                      about: {
                        ...c.pages.about,
                        hero: { ...c.pages.about.hero, title: e.target.value },
                      },
                    },
                  }))
                }
                placeholder="Hero Title"
                className="border border-[#E5DAC9] bg-white px-3 py-2"
              />
            </div>
            <CmsMediaPicker
              label="About Hero Image"
              value={content.pages.about.hero.image}
              mediaAssets={data.mediaAssets}
              onChange={(url) =>
                setContent((c) => ({
                  ...c,
                  pages: {
                    ...c.pages,
                    about: { ...c.pages.about, hero: { ...c.pages.about.hero, image: url } },
                  },
                }))
              }
            />
            <input
              value={content.pages.about.heading}
              onChange={(e) =>
                setContent((c) => ({
                  ...c,
                  pages: { ...c.pages, about: { ...c.pages.about, heading: e.target.value } },
                }))
              }
              placeholder="Body Section Heading"
              className="w-full border border-[#E5DAC9] bg-white px-3 py-2 font-semibold"
            />
            <textarea
              rows={3}
              value={content.pages.about.paragraph1}
              onChange={(e) =>
                setContent((c) => ({
                  ...c,
                  pages: { ...c.pages, about: { ...c.pages.about, paragraph1: e.target.value } },
                }))
              }
              className="w-full border border-[#E5DAC9] bg-white px-3 py-2"
            />
            <textarea
              rows={3}
              value={content.pages.about.paragraph2}
              onChange={(e) =>
                setContent((c) => ({
                  ...c,
                  pages: { ...c.pages, about: { ...c.pages.about, paragraph2: e.target.value } },
                }))
              }
              className="w-full border border-[#E5DAC9] bg-white px-3 py-2"
            />
            <CmsMediaPicker
              label="About Feature Side Image"
              value={content.pages.about.sideImage}
              mediaAssets={data.mediaAssets}
              onChange={(url) =>
                setContent((c) => ({
                  ...c,
                  pages: { ...c.pages, about: { ...c.pages.about, sideImage: url } },
                }))
              }
            />
          </section>

          {/* Directory Page Heroes */}
          {(
            [
              ["experiences", "Experiences Catalogue (/experiences)"],
              ["accommodations", "Accommodations Page (/accommodations)"],
              ["destinations", "Destinations Page (/destinations)"],
              ["safaris", "Safari Journeys Page (/safaris)"],
              ["gallery", "Gallery Page (/gallery)"],
              ["journal", "Travel Journal Page (/journal)"],
              ["ourGuides", "Our Guides Page (/our-guides)"],
              ["responsibleTravel", "Responsible Travel Page (/responsible-travel)"],
              ["compass", "Roaming Compass Page (/compass)"],
              ["planMySafari", "Safari Planner Page (/plan-my-safari)"],
            ] as const
          ).map(([pageKey, titleLabel]) => {
            const hero = content.pages[pageKey];
            return (
              <section key={pageKey} className="space-y-3 border border-[#E5DAC9] bg-[#FAF6EE] p-5">
                <h3 className="font-editorial text-2xl font-semibold text-[#161412]">
                  {titleLabel}
                </h3>
                <div className="grid gap-3 sm:grid-cols-2">
                  <input
                    value={hero.eyebrow}
                    onChange={(e) =>
                      setContent((c) => ({
                        ...c,
                        pages: { ...c.pages, [pageKey]: { ...c.pages[pageKey], eyebrow: e.target.value } },
                      }))
                    }
                    placeholder="Eyebrow"
                    className="border border-[#E5DAC9] bg-white px-3 py-2"
                  />
                  <input
                    value={hero.title}
                    onChange={(e) =>
                      setContent((c) => ({
                        ...c,
                        pages: { ...c.pages, [pageKey]: { ...c.pages[pageKey], title: e.target.value } },
                      }))
                    }
                    placeholder="Hero Title"
                    className="border border-[#E5DAC9] bg-white px-3 py-2"
                  />
                </div>
                <textarea
                  rows={2}
                  value={hero.description}
                  onChange={(e) =>
                    setContent((c) => ({
                      ...c,
                      pages: {
                        ...c.pages,
                        [pageKey]: { ...c.pages[pageKey], description: e.target.value },
                      },
                    }))
                  }
                  className="w-full border border-[#E5DAC9] bg-white px-3 py-2"
                />
                <CmsMediaPicker
                  label="Hero Banner Image"
                  value={hero.image}
                  mediaAssets={data.mediaAssets}
                  onChange={(url) =>
                    setContent((c) => ({
                      ...c,
                      pages: { ...c.pages, [pageKey]: { ...c.pages[pageKey], image: url } },
                    }))
                  }
                />
              </section>
            );
          })}

          {/* Contact Page */}
          <section className="space-y-3 border border-[#E5DAC9] bg-[#FAF6EE] p-5">
            <h3 className="font-editorial text-2xl font-semibold text-[#161412]">
              Contact Page (/contact)
            </h3>
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                value={content.pages.contact.hero.eyebrow}
                onChange={(e) =>
                  setContent((c) => ({
                    ...c,
                    pages: {
                      ...c.pages,
                      contact: {
                        ...c.pages.contact,
                        hero: { ...c.pages.contact.hero, eyebrow: e.target.value },
                      },
                    },
                  }))
                }
                className="border border-[#E5DAC9] bg-white px-3 py-2"
              />
              <input
                value={content.pages.contact.hero.title}
                onChange={(e) =>
                  setContent((c) => ({
                    ...c,
                    pages: {
                      ...c.pages,
                      contact: {
                        ...c.pages.contact,
                        hero: { ...c.pages.contact.hero, title: e.target.value },
                      },
                    },
                  }))
                }
                className="border border-[#E5DAC9] bg-white px-3 py-2"
              />
            </div>
            <CmsMediaPicker
              label="Contact Hero Image"
              value={content.pages.contact.hero.image}
              mediaAssets={data.mediaAssets}
              onChange={(url) =>
                setContent((c) => ({
                  ...c,
                  pages: {
                    ...c.pages,
                    contact: {
                      ...c.pages.contact,
                      hero: { ...c.pages.contact.hero, image: url },
                    },
                  },
                }))
              }
            />
          </section>
        </div>
      )}

      {subTab === "BRAND" && (
        <section className="space-y-4 border border-[#E5DAC9] bg-[#FAF6EE] p-5 text-xs">
          <h3 className="font-editorial text-2xl font-semibold text-[#161412]">
            Global Brand, Contact Details, Header &amp; Footer
          </h3>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="block font-semibold uppercase">Display Name</label>
              <input
                value={content.brand.displayName}
                onChange={(e) =>
                  setContent((c) => ({
                    ...c,
                    brand: { ...c.brand, displayName: e.target.value },
                  }))
                }
                className="mt-1 w-full border border-[#E5DAC9] bg-white px-3 py-2"
              />
            </div>
            <div>
              <label className="block font-semibold uppercase">Trading Style Name</label>
              <input
                value={content.brand.registeredTradingName}
                onChange={(e) =>
                  setContent((c) => ({
                    ...c,
                    brand: { ...c.brand, registeredTradingName: e.target.value },
                  }))
                }
                className="mt-1 w-full border border-[#E5DAC9] bg-white px-3 py-2"
              />
            </div>
            <div>
              <label className="block font-semibold uppercase">Bookings Email</label>
              <input
                type="email"
                value={content.brand.email}
                onChange={(e) =>
                  setContent((c) => ({ ...c, brand: { ...c.brand, email: e.target.value } }))
                }
                className="mt-1 w-full border border-[#E5DAC9] bg-white px-3 py-2"
              />
            </div>
            <div>
              <label className="block font-semibold uppercase">Location</label>
              <input
                value={content.brand.location}
                onChange={(e) =>
                  setContent((c) => ({ ...c, brand: { ...c.brand, location: e.target.value } }))
                }
                className="mt-1 w-full border border-[#E5DAC9] bg-white px-3 py-2"
              />
            </div>
            <div>
              <label className="block font-semibold uppercase">WhatsApp E.164 (digits)</label>
              <input
                value={content.brand.whatsappNumberE164}
                onChange={(e) =>
                  setContent((c) => ({
                    ...c,
                    brand: { ...c.brand, whatsappNumberE164: e.target.value },
                  }))
                }
                className="mt-1 w-full border border-[#E5DAC9] bg-white px-3 py-2"
              />
            </div>
            <div>
              <label className="block font-semibold uppercase">Support Hours</label>
              <input
                value={content.brand.supportHours}
                onChange={(e) =>
                  setContent((c) => ({
                    ...c,
                    brand: { ...c.brand, supportHours: e.target.value },
                  }))
                }
                className="mt-1 w-full border border-[#E5DAC9] bg-white px-3 py-2"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block font-semibold uppercase">
                Phone Numbers (comma-separated)
              </label>
              <input
                value={content.brand.phones.join(", ")}
                onChange={(e) =>
                  setContent((c) => ({
                    ...c,
                    brand: {
                      ...c.brand,
                      phones: e.target.value
                        .split(",")
                        .map((p) => p.trim())
                        .filter(Boolean),
                    },
                  }))
                }
                className="mt-1 w-full border border-[#E5DAC9] bg-white px-3 py-2"
              />
            </div>
            <div>
              <label className="block font-semibold uppercase">Header Primary CTA Label</label>
              <input
                value={content.brand.headerCtaLabel}
                onChange={(e) =>
                  setContent((c) => ({
                    ...c,
                    brand: { ...c.brand, headerCtaLabel: e.target.value },
                  }))
                }
                className="mt-1 w-full border border-[#E5DAC9] bg-white px-3 py-2"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold uppercase">Footer About Summary</label>
            <textarea
              rows={2}
              value={content.brand.footerDescription}
              onChange={(e) =>
                setContent((c) => ({
                  ...c,
                  brand: { ...c.brand, footerDescription: e.target.value },
                }))
              }
              className="mt-1 w-full border border-[#E5DAC9] bg-white px-3 py-2"
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <input
              value={content.brand.footerCopyrightLine}
              onChange={(e) =>
                setContent((c) => ({
                  ...c,
                  brand: { ...c.brand, footerCopyrightLine: e.target.value },
                }))
              }
              placeholder="Copyright line"
              className="border border-[#E5DAC9] bg-white px-3 py-2"
            />
            <input
              value={content.brand.footerRegionsLine}
              onChange={(e) =>
                setContent((c) => ({
                  ...c,
                  brand: { ...c.brand, footerRegionsLine: e.target.value },
                }))
              }
              placeholder="Regions line"
              className="border border-[#E5DAC9] bg-white px-3 py-2"
            />
          </div>
        </section>
      )}

      {subTab === "IMAGE_SLOTS" && (
        <section className="space-y-4 border border-[#E5DAC9] bg-[#FAF6EE] p-5 sm:p-7">
          <div>
            <h3 className="font-editorial text-2xl font-semibold">Global Image Slot Overrides</h3>
            <p className="mt-1 max-w-3xl text-sm text-[#59524C]">
              Assign a published or uploaded image to any image path rendered across public pages.
            </p>
          </div>
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Filter by page or content name"
            aria-label="Filter frontend image slots"
            className="w-full border border-[#E5DAC9] bg-white px-3 py-2 text-sm sm:max-w-md"
          />
          <div className="space-y-3">
            {filteredSources.map((source) => {
              const selectedUrl = overrides[source.url] || "";
              return (
                <div
                  key={source.url}
                  className="grid gap-3 border border-[#E5DAC9] bg-white p-3 sm:grid-cols-[88px_minmax(0,1fr)] sm:items-center"
                >
                  <div className="relative h-16 w-full overflow-hidden bg-[#F3ECE0]">
                    <Image
                      src={selectedUrl || source.url}
                      alt=""
                      fill
                      sizes="88px"
                      unoptimized={(selectedUrl || source.url).startsWith("/api/media/")}
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0 space-y-2">
                    <p className="truncate text-sm font-semibold">{source.label}</p>
                    <p className="truncate text-xs text-[#766D64]">{source.url}</p>
                    <CmsMediaPicker
                      label="Override Image"
                      value={selectedUrl}
                      mediaAssets={data.mediaAssets}
                      placeholder="Leave empty for original image"
                      onChange={(nextUrl) =>
                        setOverrides((current) => {
                          const next = { ...current };
                          if (nextUrl.trim()) next[source.url] = nextUrl.trim();
                          else delete next[source.url];
                          return next;
                        })
                      }
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {subTab === "WORKFLOW" && (
        <section className="space-y-4 border border-[#E5DAC9] bg-[#FAF6EE] p-5 sm:p-7">
          <div>
            <h3 className="font-editorial text-2xl font-semibold">Booking and payment controls</h3>
            <p className="mt-1 text-sm text-[#59524C]">
              Enforced on the server for booking requests and online payment initiation.
            </p>
          </div>
          <label className="flex items-start gap-3 text-sm">
            <input
              type="checkbox"
              checked={workflow.bookingRequestsEnabled}
              onChange={(event) =>
                setWorkflow((current) => ({
                  ...current,
                  bookingRequestsEnabled: event.target.checked,
                }))
              }
              className="mt-0.5 accent-[#EA7D19]"
            />
            <span>
              <span className="block font-semibold">Accept booking requests</span>
              <span className="text-xs text-[#766D64]">
                Disabling stops new booking requests; existing bookings remain accessible.
              </span>
            </span>
          </label>
          <label className="flex items-start gap-3 text-sm">
            <input
              type="checkbox"
              checked={workflow.onlinePaymentsEnabled}
              onChange={(event) =>
                setWorkflow((current) => ({
                  ...current,
                  onlinePaymentsEnabled: event.target.checked,
                }))
              }
              className="mt-0.5 accent-[#EA7D19]"
            />
            <span>
              <span className="block font-semibold">Allow online payment initiation</span>
              <span className="text-xs text-[#766D64]">
                Disabling prevents new payment attempts and direct payment links.
              </span>
            </span>
          </label>
          <label className="block max-w-xs text-sm">
            <span className="mb-1 block font-semibold">Default deposit (%)</span>
            <input
              type="number"
              min={0}
              max={100}
              step={1}
              value={workflow.defaultDepositPercent}
              onChange={(event) =>
                setWorkflow((current) => ({
                  ...current,
                  defaultDepositPercent: Number(event.target.value),
                }))
              }
              className="w-full border border-[#E5DAC9] bg-white px-3 py-2"
            />
          </label>
        </section>
      )}

      {subTab === "VISIBILITY" && (
        <section className="space-y-4 border border-[#E5DAC9] bg-[#FAF6EE] p-5 text-xs">
          <div>
            <h3 className="font-editorial text-2xl font-semibold">
              Homepage Section Visibility Controls
            </h3>
            <p className="mt-1 text-[#59524C]">
              Toggle individual homepage sections on or off without touching code.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            {(Object.keys(content.homeVisibility) as Array<keyof typeof content.homeVisibility>).map(
              (key) => (
                <label
                  key={key}
                  className="flex items-center justify-between border border-[#E5DAC9] bg-white p-3"
                >
                  <span className="font-semibold uppercase">{key}</span>
                  <input
                    type="checkbox"
                    checked={content.homeVisibility[key]}
                    onChange={(e) =>
                      setContent((c) => ({
                        ...c,
                        homeVisibility: { ...c.homeVisibility, [key]: e.target.checked },
                      }))
                    }
                    className="accent-[#D96B16]"
                  />
                </label>
              )
            )}
          </div>
        </section>
      )}

      {subTab === "DESIGN" && (
        <section className="space-y-5 border border-[#E5DAC9] bg-[#FAF6EE] p-5 text-xs">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-editorial text-2xl font-semibold">
                Brand Palette &amp; Typography Scales
              </h3>
              <p className="text-[#59524C]">
                Customize CSS color tokens and scale factors (70–150%).
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                setContent((c) => ({
                  ...c,
                  design: { ...DEFAULT_SITE_FRONTEND_CONTENT.design },
                }))
              }
              className="border border-[#E5DAC9] bg-white px-3 py-1.5 font-semibold"
            >
              Reset Design Tokens
            </button>
          </div>
          <div className="grid gap-3 sm:grid-cols-5">
            {(
              [
                ["brandOrange", "Primary Orange"],
                ["brandOrangeVibrant", "Vibrant Amber"],
                ["brandObsidian", "Dark Obsidian"],
                ["brandIvory", "Light Ivory"],
                ["brandCanvas", "Warm Canvas"],
              ] as const
            ).map(([k, lbl]) => (
              <label key={k} className="border border-[#E5DAC9] bg-white p-3">
                <span className="mb-1 block font-semibold">{lbl}</span>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={content.design[k]}
                    onChange={(e) =>
                      setContent((c) => ({
                        ...c,
                        design: { ...c.design, [k]: e.target.value },
                      }))
                    }
                  />
                  <span className="font-mono text-[11px]">{content.design[k]}</span>
                </div>
              </label>
            ))}
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            {(
              [
                ["heroTitleScale", "Hero Headline Scale %"],
                ["headingScale", "Headings Scale %"],
                ["bodyScale", "Body Copy Scale %"],
                ["eyebrowScale", "Eyebrow Labels Scale %"],
                ["buttonScale", "Buttons Scale %"],
                ["captionScale", "Captions Scale %"],
              ] as const
            ).map(([k, lbl]) => (
              <label key={k} className="border border-[#E5DAC9] bg-white p-3">
                <span className="mb-1 block font-semibold">
                  {lbl} ({content.design[k]}%)
                </span>
                <input
                  type="range"
                  min={75}
                  max={140}
                  value={content.design[k]}
                  onChange={(e) =>
                    setContent((c) => ({
                      ...c,
                      design: { ...c.design, [k]: Number(e.target.value) },
                    }))
                  }
                  className="w-full accent-[#D96B16]"
                />
              </label>
            ))}
          </div>
        </section>
      )}

      {subTab === "HEADER" && (
        <div className="space-y-5 text-xs">
          <section className="space-y-3 border border-[#E5DAC9] bg-[#FAF6EE] p-5">
            <h3 className="font-editorial text-2xl font-semibold">
              Header Navigation &amp; Search Placeholder
            </h3>
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                value={content.header.searchPlaceholder}
                onChange={(e) =>
                  setContent((c) => ({
                    ...c,
                    header: { ...c.header, searchPlaceholder: e.target.value },
                  }))
                }
                placeholder="Search input placeholder"
                className="border border-[#E5DAC9] bg-white px-2.5 py-2"
              />
            </div>
            <div className="space-y-2 pt-2">
              {content.header.navItems.map((nav, idx) => (
                <div
                  key={`${nav.href}-${idx}`}
                  className="grid gap-2 border border-[#E5DAC9] bg-white p-2.5 sm:grid-cols-12 sm:items-center"
                >
                  <input
                    value={nav.label}
                    onChange={(e) =>
                      setContent((c) => ({
                        ...c,
                        header: {
                          ...c.header,
                          navItems: c.header.navItems.map((x, i) =>
                            i === idx ? { ...x, label: e.target.value } : x
                          ),
                        },
                      }))
                    }
                    className="border border-[#E5DAC9] px-2 py-1 sm:col-span-4"
                  />
                  <input
                    value={nav.href}
                    onChange={(e) =>
                      setContent((c) => ({
                        ...c,
                        header: {
                          ...c.header,
                          navItems: c.header.navItems.map((x, i) =>
                            i === idx ? { ...x, href: e.target.value } : x
                          ),
                        },
                      }))
                    }
                    className="border border-[#E5DAC9] px-2 py-1 sm:col-span-4"
                  />
                  <label className="flex items-center gap-1 sm:col-span-2">
                    <input
                      type="checkbox"
                      checked={nav.showDesktop}
                      onChange={(e) =>
                        setContent((c) => ({
                          ...c,
                          header: {
                            ...c.header,
                            navItems: c.header.navItems.map((x, i) =>
                              i === idx ? { ...x, showDesktop: e.target.checked } : x
                            ),
                          },
                        }))
                      }
                    />
                    <span>Desktop</span>
                  </label>
                  <label className="flex items-center gap-1 sm:col-span-2">
                    <input
                      type="checkbox"
                      checked={nav.showMobile}
                      onChange={(e) =>
                        setContent((c) => ({
                          ...c,
                          header: {
                            ...c.header,
                            navItems: c.header.navItems.map((x, i) =>
                              i === idx ? { ...x, showMobile: e.target.checked } : x
                            ),
                          },
                        }))
                      }
                    />
                    <span>Mobile</span>
                  </label>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
