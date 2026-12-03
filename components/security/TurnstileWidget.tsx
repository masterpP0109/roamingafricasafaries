"use client";

import { useEffect, useRef, useState } from "react";
import { RefreshCw, ShieldAlert } from "lucide-react";

type TurnstileApi = {
  render: (
    container: HTMLElement,
    options: {
      sitekey: string;
      action?: string;
      theme?: "light" | "dark" | "auto";
      size?: "normal" | "compact" | "flexible";
      refreshExpired?: "auto" | "manual" | "never";
      callback?: (token: string) => void;
      "expired-callback"?: () => void;
      "error-callback"?: () => void;
      "timeout-callback"?: () => void;
    }
  ) => string;
  reset: (widgetId: string) => void;
  remove: (widgetId: string) => void;
};

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

const TURNSTILE_SCRIPT_SRC =
  "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

let scriptPromise: Promise<void> | null = null;

function loadTurnstileScript(): Promise<void> {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("Turnstile only runs in the browser."));
  }
  if (window.turnstile) {
    return Promise.resolve();
  }
  if (scriptPromise) {
    return scriptPromise;
  }

  scriptPromise = new Promise<void>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(
      `script[src="${TURNSTILE_SCRIPT_SRC}"]`
    );

    const waitUntilReady = () => {
      const started = Date.now();
      const poll = () => {
        if (window.turnstile) {
          resolve();
          return;
        }
        if (Date.now() - started > 10_000) {
          scriptPromise = null;
          reject(new Error("Turnstile script timed out."));
          return;
        }
        window.setTimeout(poll, 50);
      };
      poll();
    };

    if (existing) {
      existing.addEventListener("load", waitUntilReady, { once: true });
      existing.addEventListener(
        "error",
        () => {
          scriptPromise = null;
          reject(new Error("Unable to load Turnstile script."));
        },
        { once: true }
      );
      waitUntilReady();
      return;
    }

    const script = document.createElement("script");
    script.src = TURNSTILE_SCRIPT_SRC;
    script.async = true;
    script.defer = true;
    script.onload = waitUntilReady;
    script.onerror = () => {
      scriptPromise = null;
      reject(new Error("Unable to load Turnstile script."));
    };
    document.head.appendChild(script);
  });

  return scriptPromise;
}

export function TurnstileWidget({
  action,
  onToken,
  resetKey = 0,
  theme = "light",
  className = "",
}: {
  action: string;
  onToken: (token: string | null) => void;
  resetKey?: number;
  theme?: "light" | "dark" | "auto";
  className?: string;
}) {
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim() || "";
  const containerRef = useRef<HTMLDivElement | null>(null);
  const widgetIdRef = useRef<string | null>(null);
  const onTokenRef = useRef(onToken);

  const [status, setStatus] = useState<"loading" | "ready" | "expired" | "error">(
    "loading"
  );
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  useEffect(() => {
    onTokenRef.current = onToken;
  }, [onToken]);

  useEffect(() => {
    if (!siteKey) return;

    let cancelled = false;

    loadTurnstileScript()
      .then(() => {
        if (cancelled || !containerRef.current || !window.turnstile) return;
        if (widgetIdRef.current) {
          try {
            window.turnstile.remove(widgetIdRef.current);
          } catch {
            // ignore cleanup errors
          }
          widgetIdRef.current = null;
        }

        const id = window.turnstile.render(containerRef.current, {
          sitekey: siteKey,
          action,
          theme,
          size: "flexible",
          refreshExpired: "auto",
          callback: (token: string) => {
            if (cancelled) return;
            setStatus("ready");
            setStatusMessage(null);
            onTokenRef.current(token);
          },
          "expired-callback": () => {
            if (cancelled) return;
            setStatus("expired");
            setStatusMessage(
              "Security verification expired. Please complete the check again."
            );
            onTokenRef.current(null);
          },
          "timeout-callback": () => {
            if (cancelled) return;
            setStatus("expired");
            setStatusMessage(
              "Security verification timed out. Please verify again."
            );
            onTokenRef.current(null);
          },
          "error-callback": () => {
            if (cancelled) return;
            setStatus("error");
            setStatusMessage(
              "Unable to verify automatically. Please retry the security check."
            );
            onTokenRef.current(null);
          },
        });

        widgetIdRef.current = id;
        setStatus("ready");
        setStatusMessage(null);
      })
      .catch(() => {
        if (cancelled) return;
        setStatus("error");
        setStatusMessage(
          "Could not load Cloudflare security verification. Please check your connection and retry."
        );
        onTokenRef.current(null);
      });

    return () => {
      cancelled = true;
      onTokenRef.current(null);
      if (widgetIdRef.current && window.turnstile) {
        try {
          window.turnstile.remove(widgetIdRef.current);
        } catch {
          // ignore unmount cleanup errors
        }
        widgetIdRef.current = null;
      }
    };
  }, [siteKey, action, theme]);

  useEffect(() => {
    if (resetKey > 0 && widgetIdRef.current && window.turnstile) {
      onTokenRef.current(null);
      try {
        window.turnstile.reset(widgetIdRef.current);
      } catch {
        // ignore reset errors if unmounted
      }
    }
  }, [resetKey]);

  function handleManualRetry() {
    setStatus("ready");
    setStatusMessage(null);
    onTokenRef.current(null);
    if (widgetIdRef.current && window.turnstile) {
      try {
        window.turnstile.reset(widgetIdRef.current);
      } catch {
        setStatus("error");
        setStatusMessage("Please refresh the page to retry verification.");
      }
    }
  }

  if (!siteKey) {
    return (
      <div
        className={`border border-amber-300 bg-amber-50 px-3 py-2.5 text-xs text-amber-900 ${className}`}
      >
        <p className="inline-flex items-center gap-1.5 font-medium">
          <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
          <span>Security verification is not configured on this environment.</span>
        </p>
      </div>
    );
  }

  return (
    <div className={`space-y-2 ${className}`}>
      <div className="min-h-[66px] w-full overflow-hidden">
        {status === "loading" && (
          <p className="py-2 text-xs text-[#59524C]">
            Loading security verification...
          </p>
        )}
        <div ref={containerRef} className="w-full" />
      </div>

      {statusMessage && (
        <div className="flex flex-wrap items-center justify-between gap-2 border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-950">
          <span>{statusMessage}</span>
          <button
            type="button"
            onClick={handleManualRetry}
            className="inline-flex items-center gap-1 border border-[#161412] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#161412] hover:bg-[#161412] hover:text-[#FAF6EE]"
          >
            <RefreshCw className="h-3 w-3" />
            <span>Retry Verification</span>
          </button>
        </div>
      )}
    </div>
  );
}
