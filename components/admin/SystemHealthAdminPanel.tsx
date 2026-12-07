"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Download, ShieldCheck, XCircle } from "lucide-react";

type HealthData = {
  healthy: boolean;
  counts: Record<string, number>;
  integrations: {
    databaseConnected: boolean;
    smtpConfigured: boolean;
    turnstileConfigured: boolean;
    paynowConfigured: boolean;
  };
  routes: Array<{ path: string; label: string }>;
};

export function SystemHealthAdminPanel() {
  const [data, setData] = useState<HealthData | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    fetch("/api/admin/system-health")
      .then(async (r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d) setData(d);
      })
      .catch(() => {});
  }, []);

  async function downloadBackup() {
    setBusy(true);
    try {
      const res = await fetch("/api/admin/system-health", { method: "POST" });
      if (!res.ok) return;
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `roaming-africa-cms-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setBusy(false);
    }
  }

  if (!data) {
    return (
      <div className="border border-[#E5DAC9] bg-[#FAF6EE] p-6 text-xs">
        Checking Neon Postgres, routes, and integrations…
      </div>
    );
  }

  return (
    <div className="space-y-6 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-3 border border-[#D96B16] bg-[#FAF6EE] p-4">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.2em] text-[#B4520B] uppercase">
            Platform Diagnostics &amp; Backups
          </p>
          <h2 className="font-editorial text-2xl font-semibold text-[#161412]">
            System Health, Route Matrix &amp; Full CMS JSON Export
          </h2>
        </div>
        <button
          type="button"
          disabled={busy}
          onClick={() => void downloadBackup()}
          className="inline-flex items-center gap-1.5 bg-[#161412] px-4 py-2 font-semibold text-[#FAF6EE] uppercase hover:bg-[#D96B16]"
        >
          <Download className="h-3.5 w-3.5" />
          <span>{busy ? "Exporting..." : "Export Full CMS Backup (JSON)"}</span>
        </button>
      </div>

      <div className="grid gap-3 sm:grid-cols-4">
        {Object.entries(data.integrations).map(([k, ok]) => (
          <div key={k} className="border border-[#E5DAC9] bg-[#FAF6EE] p-4">
            <p className="text-[11px] font-semibold text-[#59524C] uppercase">{k}</p>
            <p className="mt-1 inline-flex items-center gap-1.5 font-editorial text-xl font-semibold">
              {ok ? (
                <>
                  <CheckCircle2 className="h-4 w-4 text-emerald-700" /> Active
                </>
              ) : (
                <>
                  <XCircle className="h-4 w-4 text-amber-700" /> Check Env
                </>
              )}
            </p>
          </div>
        ))}
      </div>

      <div className="border border-[#E5DAC9] bg-[#FAF6EE] p-5">
        <h3 className="mb-3 flex items-center gap-1.5 font-editorial text-xl font-semibold">
          <ShieldCheck className="h-4 w-4 text-[#D96B16]" /> Live PostgreSQL Table Counts
        </h3>
        <div className="grid gap-3 sm:grid-cols-4 lg:grid-cols-6">
          {Object.entries(data.counts).map(([tbl, count]) => (
            <div key={tbl} className="border border-[#E5DAC9] bg-white p-3">
              <p className="text-[10px] text-[#59524C] uppercase">{tbl}</p>
              <p className="font-editorial text-2xl font-semibold">{count}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="border border-[#E5DAC9] bg-[#FAF6EE] p-5">
        <h3 className="mb-3 font-editorial text-xl font-semibold">
          Public App Router Checklist ({data.routes.length} Canonical Routes)
        </h3>
        <div className="grid gap-2 sm:grid-cols-3">
          {data.routes.map((r) => (
            <a
              key={r.path}
              href={r.path}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between border border-[#E5DAC9] bg-white px-3 py-2 hover:border-[#D96B16]"
            >
              <span className="font-semibold">{r.label}</span>
              <span className="font-mono text-[11px] text-[#B4520B]">{r.path}</span>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
