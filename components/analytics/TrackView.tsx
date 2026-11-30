"use client";

import { useEffect } from "react";

export function TrackView({
  eventName,
  properties,
}: {
  eventName: string;
  properties?: Record<string, string | number | boolean>;
}) {
  useEffect(() => {
    void fetch("/api/analytics/event", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        eventName,
        path: window.location.pathname,
        properties,
      }),
    }).catch(() => {});
  }, [eventName, properties]);

  return null;
}
