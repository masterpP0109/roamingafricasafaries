"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, RefreshCw } from "lucide-react";

export function PaymentStatusPoller({
  bookingRef,
  attemptRef,
  initialAttemptStatus,
}: {
  bookingRef: string;
  attemptRef?: string;
  initialAttemptStatus?: string;
}) {
  const router = useRouter();
  const [polls, setPolls] = useState(0);
  const [statusLabel, setStatusLabel] = useState(initialAttemptStatus || "PENDING");

  useEffect(() => {
    if (statusLabel !== "PENDING" || polls >= 8) return;
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(
          `/api/payments/status?ref=${encodeURIComponent(bookingRef)}${
            attemptRef ? `&attempt=${encodeURIComponent(attemptRef)}` : ""
          }`
        );
        if (res.ok) {
          const data = (await res.json()) as {
            attempt?: { status?: string } | null;
          };
          const next = data.attempt?.status;
          if (next && next !== statusLabel) {
            setStatusLabel(next);
            router.refresh();
            return;
          }
        }
      } catch {
        // ignore transient errors
      }
      setPolls((p) => p + 1);
    }, 4000);

    return () => clearTimeout(timer);
  }, [bookingRef, attemptRef, statusLabel, polls, router]);

  return (
    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border border-[#D0B78B] bg-white p-4 text-xs">
      <span className="inline-flex items-center gap-2 text-[#222622]">
        <Loader2 className="h-4 w-4 animate-spin text-[#967B52]" />
        <span>
          Gateway verification in progress ({statusLabel}). Do not pay again while
          we check transaction settlement.
        </span>
      </span>
      <button
        type="button"
        onClick={() => router.refresh()}
        className="inline-flex items-center gap-1 border border-[#23392B] px-3 py-1.5 font-semibold text-[#23392B] uppercase"
      >
        <RefreshCw className="h-3.5 w-3.5" />
        <span>Check Status Now</span>
      </button>
    </div>
  );
}
