"use client";

import { useCallback, useEffect, useState } from "react";
import { CheckCircle2, Globe, Search, Sparkles } from "lucide-react";
import {
  DEFAULT_SITEMAP_CONFIG,
  type RouteSeoOverride,
  type SeoAuditResult,
  type SitemapConfig,
} from "@/lib/seo-center";
import { CmsMediaPicker } from "@/components/admin/CmsMediaPicker";

type SubTab =
  | "ROUTES"
  | "BULK"
  | "ALT"
  | "SOCIAL"
  | "AUDIT"
  | "SITEMAP"
  | "SCHEMA";

type SeoEntityRow = {
  id: string;
  slug: string;
  title?: string;
  name?: string;
  seoTitle: string | null;
  seoDescription: string | null;
  ogImage: string | null;
};

export function SeoCenterAdminPanel() {
  const [subTab, setSubTab] = useState<SubTab>("ROUTES");
  const [notice, setNotice] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const [globalCfg, setGlobalCfg] = useState({
    siteName: "Roaming Africa Safaris",
    defaultSeoTitle: "",
    defaultSeoDescription: "",
    defaultOgTitle: "",
    defaultOgDescription: "",
    defaultOgImage: "",
    ogAssetVersion: "20261202",
  });
  const [routeHealth, setRouteHealth] = useState<
    Array<{
      path: string;
      label: string;
      effectiveTitle: string;
      effectiveDesc: string;
      titleTooLong: boolean;
      descTooLong: boolean;
      override: RouteSeoOverride | null;
    }>
  >([]);
  const [duplicateTitles, setDuplicateTitles] = useState<
    Array<{ title: string; paths: string[] }>
  >([]);
  const [sitemapCfg, setSitemapCfg] = useState<SitemapConfig>(DEFAULT_SITEMAP_CONFIG);
  const [excludedText, setExcludedText] = useState("");
  const [entities, setEntities] = useState<{
    experiences: SeoEntityRow[];
    accommodations: SeoEntityRow[];
    journeys: SeoEntityRow[];
  }>({ experiences: [], accommodations: [], journeys: [] });
  const [mediaAssets, setMediaAssets] = useState<
    Array<{ id: string; url: string; title: string | null; altText: string }>
  >([]);
  const [audits, setAudits] = useState<SeoAuditResult[]>([]);
  const [schemaSamples, setSchemaSamples] = useState<
    Array<{ template: string; testUrl: string; schema: unknown }>
  >([]);

  // Route override editor
  const [editingRoute, setEditingRoute] = useState<RouteSeoOverride | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/seo");
      if (res.ok) {
        const d = await res.json();
        if (d.globalConfig) setGlobalCfg(d.globalConfig);
        setRouteHealth(d.routeHealth || []);
        setDuplicateTitles(d.duplicateTitles || []);
        if (d.sitemapConfig) {
          setSitemapCfg(d.sitemapConfig);
          setExcludedText((d.sitemapConfig.excludedPaths || []).join("\n"));
        }
        setEntities(d.entities || { experiences: [], accommodations: [], journeys: [] });
        setMediaAssets(d.mediaAssets || []);
        setAudits(d.audits || []);
        setSchemaSamples(d.schemaSamples || []);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/seo")
      .then((res) => (res.ok ? res.json() : null))
      .then((d) => {
        if (!active || !d) return;
        if (d.globalConfig) setGlobalCfg(d.globalConfig);
        setRouteHealth(d.routeHealth || []);
        setDuplicateTitles(d.duplicateTitles || []);
        if (d.sitemapConfig) {
          setSitemapCfg(d.sitemapConfig);
          setExcludedText((d.sitemapConfig.excludedPaths || []).join("\n"));
        }
        setEntities(d.entities || { experiences: [], accommodations: [], journeys: [] });
        setMediaAssets(d.mediaAssets || []);
        setAudits(d.audits || []);
        setSchemaSamples(d.schemaSamples || []);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="border border-[#E5DAC9] bg-[#FAF6EE] p-6 text-xs">
        Loading 7-Tab SEO &amp; Publishing Center…
      </div>
    );
  }

  return (
    <div className="space-y-6 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-3 border border-[#D96B16] bg-[#FAF6EE] p-4">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.2em] text-[#B4520B] uppercase">
            Native Next.js SEO &amp; Schema Studio
          </p>
          <h2 className="font-editorial text-2xl font-semibold text-[#161412]">
            7-Tab SEO Center — Metadata, SERP Audit, Sitemap &amp; Structured Data
          </h2>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              ["ROUTES", "1. Routes & Health"],
              ["BULK", "2. Bulk SEO"],
              ["ALT", "3. Image Alt Text"],
              ["SOCIAL", "4. Social Previews"],
              ["AUDIT", "5. Content Audit"],
              ["SITEMAP", "6. XML Sitemap"],
              ["SCHEMA", "7. JSON-LD Validator"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setSubTab(id)}
              className={`px-2.5 py-1.5 font-semibold uppercase ${
                subTab === id
                  ? "bg-[#161412] text-[#FAF6EE]"
                  : "border border-[#E5DAC9] bg-white text-[#161412]"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {notice && (
        <div className="border border-[#D96B16] bg-white p-3 font-medium">{notice}</div>
      )}

      {subTab === "ROUTES" && (
        <div className="space-y-4">
          {duplicateTitles.length > 0 && (
            <div className="border border-amber-400 bg-amber-50 p-3 text-amber-900">
              Duplicate titles detected across: {duplicateTitles.map((d) => d.paths.join(", ")).join(" | ")}
            </div>
          )}
          <div className="space-y-2">
            {routeHealth.map((r) => (
              <div
                key={r.path}
                className="flex flex-wrap items-center justify-between gap-3 border border-[#E5DAC9] bg-[#FAF6EE] p-4"
              >
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-[#B4520B]">
                    {r.path} · {r.label}
                    {r.override?.noIndex ? " [NOINDEX]" : ""}
                  </p>
                  <p className="font-editorial text-lg font-semibold text-[#161412]">
                    {r.effectiveTitle}
                  </p>
                  <p className="truncate text-[#59524C]">{r.effectiveDesc}</p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setEditingRoute(
                      r.override || {
                        path: r.path,
                        seoTitle: r.effectiveTitle,
                        seoDescription: r.effectiveDesc,
                        noIndex: false,
                      }
                    )
                  }
                  className="border border-[#161412] bg-white px-3 py-1.5 font-semibold uppercase"
                >
                  Edit Route SEO
                </button>
              </div>
            ))}
          </div>

          {editingRoute && (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const res = await fetch("/api/admin/seo", {
                  method: "PUT",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ action: "SAVE_ROUTE_OVERRIDE", ...editingRoute }),
                });
                if (res.ok) {
                  setEditingRoute(null);
                  setNotice(`Updated unified SEO override for ${editingRoute.path}.`);
                  await load();
                }
              }}
              className="space-y-3 border border-[#161412] bg-white p-5"
            >
              <h3 className="font-editorial text-xl font-semibold">
                Edit Route Metadata: {editingRoute.path}
              </h3>
              <input
                value={editingRoute.seoTitle || ""}
                onChange={(e) =>
                  setEditingRoute((p) => (p ? { ...p, seoTitle: e.target.value } : null))
                }
                placeholder="SEO Title"
                className="w-full border border-[#E5DAC9] px-3 py-2"
              />
              <textarea
                rows={2}
                value={editingRoute.seoDescription || ""}
                onChange={(e) =>
                  setEditingRoute((p) => (p ? { ...p, seoDescription: e.target.value } : null))
                }
                placeholder="Meta Description"
                className="w-full border border-[#E5DAC9] px-3 py-2"
              />
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={Boolean(editingRoute.noIndex)}
                  onChange={(e) =>
                    setEditingRoute((p) => (p ? { ...p, noIndex: e.target.checked } : null))
                  }
                />
                <span>Exclude from search &amp; /sitemap.xml (noindex)</span>
              </label>
              <div className="flex gap-2">
                <button
                  type="submit"
                  className="bg-[#161412] px-4 py-2 font-semibold text-white uppercase"
                >
                  Save Route Override
                </button>
                <button
                  type="button"
                  onClick={() => setEditingRoute(null)}
                  className="border border-[#E5DAC9] px-4 py-2"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      {subTab === "BULK" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between border border-[#E5DAC9] bg-[#FAF6EE] p-4">
            <p className="text-[#59524C]">
              Edit SEO titles &amp; descriptions inline across Experiences &amp; Accommodations.
            </p>
            <button
              type="button"
              onClick={async () => {
                const res = await fetch("/api/admin/seo", {
                  method: "PUT",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ action: "AUTO_FILL_EMPTY_SEO" }),
                });
                const d = await res.json();
                setNotice(`Auto-populated ${d.filledCount || 0} empty SEO records.`);
                await load();
              }}
              className="inline-flex items-center gap-1 bg-[#D96B16] px-4 py-2 font-semibold text-white uppercase"
            >
              <Sparkles className="h-3.5 w-3.5" /> Auto-Fill Empty SEO Fields
            </button>
          </div>

          {(
            [
              ["EXPERIENCE", entities.experiences],
              ["ACCOMMODATION", entities.accommodations],
              ["JOURNEY", entities.journeys],
            ] as const
          ).map(([type, list]) => (
            <div key={type} className="space-y-2">
              <h3 className="font-editorial text-xl font-semibold">{type}S ({list.length})</h3>
              {list.map((item) => (
                <div
                  key={item.id}
                  className="grid gap-2 border border-[#E5DAC9] bg-[#FAF6EE] p-3 sm:grid-cols-12 sm:items-center"
                >
                  <span className="font-semibold sm:col-span-3">
                    {item.title || item.name}
                  </span>
                  <input
                    defaultValue={item.seoTitle || ""}
                    placeholder="SEO Title"
                    onBlur={async (e) => {
                      if (e.target.value === (item.seoTitle || "")) return;
                      await fetch("/api/admin/seo", {
                        method: "PUT",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                          action: "BULK_UPDATE_SEO",
                          entityType: type,
                          id: item.id,
                          seoTitle: e.target.value,
                          seoDescription: item.seoDescription,
                        }),
                      });
                      setNotice(`Saved SEO title for ${item.title || item.name}.`);
                    }}
                    className="border border-[#E5DAC9] bg-white px-2 py-1.5 sm:col-span-4"
                  />
                  <input
                    defaultValue={item.seoDescription || ""}
                    placeholder="SEO Meta Description"
                    onBlur={async (e) => {
                      if (e.target.value === (item.seoDescription || "")) return;
                      await fetch("/api/admin/seo", {
                        method: "PUT",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                          action: "BULK_UPDATE_SEO",
                          entityType: type,
                          id: item.id,
                          seoTitle: item.seoTitle,
                          seoDescription: e.target.value,
                        }),
                      });
                      setNotice(`Saved SEO description for ${item.title || item.name}.`);
                    }}
                    className="border border-[#E5DAC9] bg-white px-2 py-1.5 sm:col-span-5"
                  />
                </div>
              ))}
            </div>
          ))}
        </div>
      )}

      {subTab === "ALT" && (
        <div className="space-y-2">
          {mediaAssets.map((m) => (
            <div
              key={m.id}
              className="grid gap-2 border border-[#E5DAC9] bg-[#FAF6EE] p-3 sm:grid-cols-12 sm:items-center"
            >
              <span className="truncate font-semibold sm:col-span-4">{m.title || m.url}</span>
              <input
                defaultValue={m.altText}
                onBlur={async (e) => {
                  if (e.target.value.trim() === m.altText) return;
                  await fetch("/api/admin/seo", {
                    method: "PUT",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                      action: "UPDATE_IMAGE_ALT",
                      id: m.id,
                      altText: e.target.value,
                    }),
                  });
                  setNotice(`Updated alt text for ${m.title || m.url}.`);
                }}
                className="border border-[#E5DAC9] bg-white px-2.5 py-1.5 sm:col-span-8"
              />
            </div>
          ))}
        </div>
      )}

      {subTab === "SOCIAL" && (
        <div className="grid gap-5 lg:grid-cols-2">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const res = await fetch("/api/admin/seo", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ action: "SAVE_GLOBAL_OG", ...globalCfg }),
              });
              setNotice(res.ok ? "Saved Global SEO & Open Graph defaults." : "Failed to save.");
            }}
            className="space-y-3 border border-[#E5DAC9] bg-[#FAF6EE] p-5"
          >
            <h3 className="font-editorial text-xl font-semibold">Global OG &amp; SERP Defaults</h3>
            <input
              value={globalCfg.siteName}
              onChange={(e) => setGlobalCfg((c) => ({ ...c, siteName: e.target.value }))}
              placeholder="Site Name"
              className="w-full border border-[#E5DAC9] bg-white px-2.5 py-1.5"
            />
            <input
              value={globalCfg.defaultSeoTitle}
              onChange={(e) => setGlobalCfg((c) => ({ ...c, defaultSeoTitle: e.target.value }))}
              placeholder="Default SEO Title"
              className="w-full border border-[#E5DAC9] bg-white px-2.5 py-1.5"
            />
            <textarea
              rows={2}
              value={globalCfg.defaultSeoDescription}
              onChange={(e) =>
                setGlobalCfg((c) => ({ ...c, defaultSeoDescription: e.target.value }))
              }
              className="w-full border border-[#E5DAC9] bg-white px-2.5 py-1.5"
            />
            <input
              value={globalCfg.defaultOgTitle}
              onChange={(e) => setGlobalCfg((c) => ({ ...c, defaultOgTitle: e.target.value }))}
              placeholder="Default OG Title"
              className="w-full border border-[#E5DAC9] bg-white px-2.5 py-1.5"
            />
            <CmsMediaPicker
              label="Default Social Share Card (1200x630 JPG)"
              value={globalCfg.defaultOgImage}
              onChange={(url) => setGlobalCfg((c) => ({ ...c, defaultOgImage: url }))}
            />
            <button
              type="submit"
              className="bg-[#161412] px-4 py-2 font-semibold text-white uppercase"
            >
              Save Global Social Config
            </button>
          </form>

          <div className="space-y-4 border border-[#E5DAC9] bg-white p-5">
            <h3 className="flex items-center gap-1.5 font-editorial text-xl font-semibold">
              <Search className="h-4 w-4 text-[#D96B16]" /> Google SERP &amp; WhatsApp Preview
            </h3>
            <div className="border border-[#E5DAC9] bg-[#FAF6EE] p-4">
              <p className="text-[11px] text-[#59524C]">https://roamingafricansafaris.co.zw/</p>
              <p className="mt-0.5 text-base font-medium text-blue-800">
                {globalCfg.defaultSeoTitle}
              </p>
              <p className="mt-1 text-xs text-[#231F1C]">{globalCfg.defaultSeoDescription}</p>
            </div>
            <div className="border border-emerald-300 bg-emerald-50/40 p-4">
              <p className="font-semibold text-emerald-900 uppercase">WhatsApp Link Preview Card</p>
              <p className="mt-1 font-semibold text-[#161412]">{globalCfg.defaultOgTitle}</p>
              <p className="text-[#59524C]">{globalCfg.defaultOgDescription}</p>
            </div>
          </div>
        </div>
      )}

      {subTab === "AUDIT" && (
        <div className="space-y-2">
          {audits.map((a) => (
            <div
              key={`${a.entityType}-${a.slug}`}
              className="flex flex-wrap items-center justify-between gap-3 border border-[#E5DAC9] bg-[#FAF6EE] p-4"
            >
              <div>
                <p className="text-[11px] font-semibold text-[#B4520B] uppercase">
                  {a.entityType} · /{a.slug} · {a.wordCount} words
                </p>
                <p className="font-editorial text-lg font-semibold">{a.title}</p>
                {a.findings.length > 0 && (
                  <p className="text-[#59524C]">{a.findings.join(" · ")}</p>
                )}
              </div>
              <span
                className={`px-3 py-1 font-semibold uppercase ${
                  a.grade === "STRONG"
                    ? "bg-emerald-100 text-emerald-900"
                    : a.grade === "FAIR"
                    ? "bg-amber-100 text-amber-900"
                    : "bg-red-100 text-red-900"
                }`}
              >
                {a.score}/100 ({a.grade})
              </span>
            </div>
          ))}
        </div>
      )}

      {subTab === "SITEMAP" && (
        <div className="space-y-4 border border-[#E5DAC9] bg-[#FAF6EE] p-5">
          <div className="flex items-center justify-between">
            <h3 className="flex items-center gap-1.5 font-editorial text-xl font-semibold">
              <Globe className="h-4 w-4 text-[#D96B16]" /> Dynamic /sitemap.xml Controls
            </h3>
            <a
              href="/sitemap.xml"
              target="_blank"
              rel="noopener noreferrer"
              className="border border-[#161412] bg-white px-3 py-1.5 font-semibold uppercase"
            >
              View Live sitemap.xml
            </a>
          </div>
          <div className="grid gap-2 sm:grid-cols-4">
            {(Object.keys(sitemapCfg.groups) as Array<keyof SitemapConfig["groups"]>).map(
              (groupKey) => (
                <label
                  key={groupKey}
                  className="flex items-center gap-2 border border-[#E5DAC9] bg-white p-2.5"
                >
                  <input
                    type="checkbox"
                    checked={sitemapCfg.groups[groupKey]}
                    onChange={(e) =>
                      setSitemapCfg((c) => ({
                        ...c,
                        groups: { ...c.groups, [groupKey]: e.target.checked },
                      }))
                    }
                  />
                  <span className="font-semibold uppercase">{groupKey}</span>
                </label>
              )
            )}
          </div>
          <label className="block">
            <span className="mb-1 block font-semibold uppercase text-[#59524C]">
              Excluded Paths (one per line)
            </span>
            <textarea
              rows={4}
              value={excludedText}
              onChange={(e) => setExcludedText(e.target.value)}
              placeholder="/privacy-policy"
              className="w-full border border-[#E5DAC9] bg-white p-2 font-mono"
            />
          </label>
          <button
            type="button"
            onClick={async () => {
              const excludedPaths = excludedText
                .split("\n")
                .map((x) => x.trim())
                .filter(Boolean);
              const res = await fetch("/api/admin/seo", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  action: "SAVE_SITEMAP_CONFIG",
                  groups: sitemapCfg.groups,
                  excludedPaths,
                }),
              });
              setNotice(res.ok ? "Sitemap configuration saved!" : "Failed to save sitemap settings.");
            }}
            className="bg-[#161412] px-4 py-2 font-semibold text-white uppercase"
          >
            Save Sitemap Settings
          </button>
        </div>
      )}

      {subTab === "SCHEMA" && (
        <div className="space-y-4">
          {schemaSamples.map((s) => (
            <div key={s.template} className="space-y-2 border border-[#E5DAC9] bg-[#FAF6EE] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="inline-flex items-center gap-1.5 font-editorial text-lg font-semibold">
                  <CheckCircle2 className="h-4 w-4 text-emerald-700" /> {s.template}
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      void navigator.clipboard.writeText(JSON.stringify(s.schema, null, 2));
                      setNotice(`Copied JSON-LD for ${s.template}.`);
                    }}
                    className="border border-[#161412] bg-white px-2.5 py-1 font-semibold uppercase"
                  >
                    Copy JSON-LD
                  </button>
                  <a
                    href={`https://search.google.com/test/rich-results?url=${encodeURIComponent(
                      s.testUrl
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-[#D96B16] px-2.5 py-1 font-semibold text-white uppercase"
                  >
                    Rich Results Test
                  </a>
                </div>
              </div>
              <pre className="max-h-60 overflow-auto bg-white p-3 font-mono text-[11px]">
                {JSON.stringify(s.schema, null, 2)}
              </pre>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
