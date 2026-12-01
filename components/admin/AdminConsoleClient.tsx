"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogOut, Plus, RefreshCw } from "lucide-react";
import { formatUsd } from "@/lib/money";

type StaffUser = {
  id: string;
  email: string;
  name: string;
  role: string;
  title: string | null;
};

type TabKey =
  | "DASHBOARD"
  | "ENQUIRIES"
  | "QUOTATIONS"
  | "BOOKINGS"
  | "PAYMENTS"
  | "EXPERIENCES"
  | "DESTINATIONS"
  | "JOURNEYS"
  | "SUPPLIERS"
  | "JOURNAL"
  | "REVIEWS"
  | "NOTIFICATIONS"
  | "AUDIT";

export function AdminConsoleClient({ user }: { user: StaffUser }) {
  const router = useRouter();
  const [tab, setTab] = useState<TabKey>("DASHBOARD");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const [dashboard, setDashboard] = useState<Record<string, unknown> | null>(null);
  const [enquiries, setEnquiries] = useState<Array<Record<string, unknown>>>([]);
  const [quotations, setQuotations] = useState<Array<Record<string, unknown>>>([]);
  const [bookings, setBookings] = useState<Array<Record<string, unknown>>>([]);
  const [paymentsData, setPaymentsData] = useState<{
    attempts: Array<Record<string, unknown>>;
    payments: Array<Record<string, unknown>>;
    refunds: Array<Record<string, unknown>>;
  } | null>(null);
  const [experiences, setExperiences] = useState<Array<Record<string, unknown>>>([]);
  const [destinations, setDestinations] = useState<Array<Record<string, unknown>>>([]);
  const [journeys, setJourneys] = useState<Array<Record<string, unknown>>>([]);
  const [suppliers, setSuppliers] = useState<Array<Record<string, unknown>>>([]);
  const [articles, setArticles] = useState<Array<Record<string, unknown>>>([]);
  const [reviews, setReviews] = useState<Array<Record<string, unknown>>>([]);
  const [commLogs, setCommLogs] = useState<Array<Record<string, unknown>>>([]);
  const [auditLogs, setAuditLogs] = useState<Array<Record<string, unknown>>>([]);

  // Quick Quotation Storybook modal state
  const [quoteFormEnquiry, setQuoteFormEnquiry] = useState<Record<string, unknown> | null>(null);
  const [qTitle, setQTitle] = useState("");
  const [qWelcome, setQWelcome] = useState(
    "Thank you for planning your Victoria Falls journey with us. Below is your tailored Safari Storybook."
  );
  const [qUnitCents, setQUnitCents] = useState("21000");

  const isFinanceOrAdmin = user.role === "ADMIN" || user.role === "FINANCE";
  const isEditorOrAdmin = user.role === "ADMIN" || user.role === "EDITOR";

  const endpointForTab = (t: TabKey) => {
    const map: Record<TabKey, string> = {
      DASHBOARD: "/api/admin/dashboard",
      ENQUIRIES: "/api/admin/enquiries",
      QUOTATIONS: "/api/admin/quotations",
      BOOKINGS: "/api/admin/bookings",
      PAYMENTS: "/api/admin/payments",
      EXPERIENCES: "/api/admin/experiences",
      DESTINATIONS: "/api/admin/destinations",
      JOURNEYS: "/api/admin/journeys",
      SUPPLIERS: "/api/admin/suppliers",
      JOURNAL: "/api/admin/journal",
      REVIEWS: "/api/admin/reviews",
      NOTIFICATIONS: "/api/admin/communications",
      AUDIT: "/api/admin/audit-logs",
    };
    return map[t];
  };

  const applyTabPayload = (t: TabKey, data: Record<string, unknown>) => {
    if (t === "DASHBOARD") setDashboard(data);
    else if (t === "ENQUIRIES") setEnquiries((data.enquiries as Array<Record<string, unknown>>) || []);
    else if (t === "QUOTATIONS") setQuotations((data.quotations as Array<Record<string, unknown>>) || []);
    else if (t === "BOOKINGS") setBookings((data.bookings as Array<Record<string, unknown>>) || []);
    else if (t === "PAYMENTS") setPaymentsData(data as typeof paymentsData);
    else if (t === "EXPERIENCES") setExperiences((data.experiences as Array<Record<string, unknown>>) || []);
    else if (t === "DESTINATIONS") setDestinations((data.destinations as Array<Record<string, unknown>>) || []);
    else if (t === "JOURNEYS") setJourneys((data.journeys as Array<Record<string, unknown>>) || []);
    else if (t === "SUPPLIERS") setSuppliers((data.suppliers as Array<Record<string, unknown>>) || []);
    else if (t === "JOURNAL") setArticles((data.articles as Array<Record<string, unknown>>) || []);
    else if (t === "REVIEWS") setReviews((data.reviews as Array<Record<string, unknown>>) || []);
    else if (t === "NOTIFICATIONS") setCommLogs((data.logs as Array<Record<string, unknown>>) || []);
    else if (t === "AUDIT") setAuditLogs((data.logs as Array<Record<string, unknown>>) || []);
  };

  async function loadTab(t: TabKey) {
    setBusy(true);
    setNotice(null);
    try {
      const r = await fetch(endpointForTab(t));
      if (r.ok) applyTabPayload(t, (await r.json()) as Record<string, unknown>);
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    let active = true;
    fetch(endpointForTab(tab))
      .then(async (r) => (r.ok ? ((await r.json()) as Record<string, unknown>) : null))
      .then((data) => {
        if (!active || !data) return;
        if (tab === "DASHBOARD") setDashboard(data);
        else if (tab === "ENQUIRIES") setEnquiries((data.enquiries as Array<Record<string, unknown>>) || []);
        else if (tab === "QUOTATIONS") setQuotations((data.quotations as Array<Record<string, unknown>>) || []);
        else if (tab === "BOOKINGS") setBookings((data.bookings as Array<Record<string, unknown>>) || []);
        else if (tab === "PAYMENTS") setPaymentsData(data as typeof paymentsData);
        else if (tab === "EXPERIENCES") setExperiences((data.experiences as Array<Record<string, unknown>>) || []);
        else if (tab === "DESTINATIONS") setDestinations((data.destinations as Array<Record<string, unknown>>) || []);
        else if (tab === "JOURNEYS") setJourneys((data.journeys as Array<Record<string, unknown>>) || []);
        else if (tab === "SUPPLIERS") setSuppliers((data.suppliers as Array<Record<string, unknown>>) || []);
        else if (tab === "JOURNAL") setArticles((data.articles as Array<Record<string, unknown>>) || []);
        else if (tab === "REVIEWS") setReviews((data.reviews as Array<Record<string, unknown>>) || []);
        else if (tab === "NOTIFICATIONS") setCommLogs((data.logs as Array<Record<string, unknown>>) || []);
        else if (tab === "AUDIT") setAuditLogs((data.logs as Array<Record<string, unknown>>) || []);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [tab]);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  async function updateEnquiryStage(id: string, stage: string) {
    const r = await fetch(`/api/admin/enquiries/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stage }),
    });
    if (r.ok) {
      setNotice("Enquiry stage updated.");
      void loadTab("ENQUIRIES");
    }
  }

  async function createQuoteFromEnquiry(e: React.FormEvent) {
    e.preventDefault();
    if (!quoteFormEnquiry) return;
    const adults = Number(quoteFormEnquiry.adultsCount || 2);
    const res = await fetch("/api/admin/quotations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        enquiryId: String(quoteFormEnquiry.id),
        customerEmail: String(quoteFormEnquiry.email),
        travellerName: String(quoteFormEnquiry.fullName),
        title: qTitle || `Victoria Falls Tailored Proposal — ${String(quoteFormEnquiry.fullName)}`,
        travelDateLabel: String(quoteFormEnquiry.preferredMonth || "Flexible Dates"),
        adultsCount: adults,
        childrenCount: Number(quoteFormEnquiry.childrenCount || 0),
        welcomeMessage: qWelcome,
        routeSummary: "Victoria Falls · Zambezi National Park",
        items: [
          {
            title: "Tailored Victoria Falls Experience Package",
            quantity: adults,
            unitPriceCents: Number(qUnitCents || 21000),
          },
        ],
      }),
    });
    const data = await res.json();
    if (res.ok) {
      setQuoteFormEnquiry(null);
      setNotice(`Safari Storybook created! Private link: ${data.storybookUrl}`);
      setTab("QUOTATIONS");
    } else {
      setNotice(data.error || "Unable to create quotation.");
    }
  }

  async function reconcileBankAttempt(attemptId: string) {
    const ref = window.prompt("Enter verified Bank / EFT reference:");
    if (!ref) return;
    const res = await fetch("/api/admin/payments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "RECONCILE_ATTEMPT",
        attemptId,
        providerRef: ref,
      }),
    });
    const data = await res.json();
    if (res.ok) {
      setNotice(`Reconciled! Receipt issued: ${data.receiptNumber}`);
      void loadTab("PAYMENTS");
    } else {
      setNotice(data.error || "Reconciliation failed.");
    }
  }

  async function updateExperiencePrice(id: string, currentPriceCents: number | null) {
    const input = window.prompt(
      "Enter new USD price in dollars (e.g. 210):",
      currentPriceCents ? String(currentPriceCents / 100) : "0"
    );
    if (input === null) return;
    const cents = Math.round(Number(input) * 100);
    if (!Number.isFinite(cents) || cents < 0) return;

    const res = await fetch(`/api/admin/experiences/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ priceCents: cents }),
    });
    if (res.ok) {
      setNotice("Experience rate updated & public cache revalidated.");
      void loadTab("EXPERIENCES");
    }
  }

  async function updateBookingStatus(id: string, bookingStatus: string) {
    const res = await fetch(`/api/admin/bookings/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ bookingStatus }),
    });
    const data = await res.json();
    if (res.ok) {
      setNotice(`Booking transitioned to ${bookingStatus}.`);
      void loadTab("BOOKINGS");
    } else {
      setNotice(data.error || "Transition rejected by state machine.");
    }
  }

  async function updateBookingItemSupplier(
    bookingId: string,
    itemId: string,
    itemSupplierStatus: "CONFIRMED" | "UNAVAILABLE"
  ) {
    const res = await fetch(`/api/admin/bookings/${bookingId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ itemId, itemSupplierStatus }),
    });
    if (res.ok) {
      setNotice(`Item supplier status set to ${itemSupplierStatus}.`);
      void loadTab("BOOKINGS");
    }
  }

  async function issueStorybookFromBooking(booking: Record<string, unknown>) {
    const customer = booking.customer as { fullName?: string; email?: string } | undefined;
    const rawItems = (booking.items as Array<{ title: string; totalCents: number }>) || [];
    if (!customer?.email || rawItems.length === 0) return;

    const res = await fetch("/api/admin/quotations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        bookingId: String(booking.id),
        customerEmail: customer.email,
        travellerName: customer.fullName || "Guest",
        title: String(booking.title),
        travelDateLabel: String(booking.travelDateLabel || "Flexible Dates"),
        adultsCount: Number(booking.adultsCount || 2),
        childrenCount: Number(booking.childrenCount || 0),
        welcomeMessage:
          "We have verified supplier availability for your requested Victoria Falls experiences. Review your personalised Safari Storybook below to accept and proceed to payment.",
        routeSummary: "Victoria Falls · Zambezi National Park · Chobe",
        items: rawItems.map((it) => ({
          title: it.title,
          quantity: 1,
          unitPriceCents: it.totalCents,
        })),
      }),
    });
    const data = await res.json();
    if (res.ok) {
      setNotice(`Storybook issued for ${String(booking.referenceCode)}: ${data.storybookUrl}`);
      void loadTab("BOOKINGS");
    } else {
      setNotice(data.error || "Unable to issue Storybook from booking.");
    }
  }

  const tabs: Array<{ key: TabKey; label: string; show: boolean }> = [
    { key: "DASHBOARD", label: "Overview", show: true },
    { key: "ENQUIRIES", label: "CRM & Enquiries", show: true },
    { key: "QUOTATIONS", label: "Storybooks", show: true },
    { key: "BOOKINGS", label: "Bookings", show: true },
    { key: "PAYMENTS", label: "Payments & Refunds", show: isFinanceOrAdmin },
    { key: "EXPERIENCES", label: "Experiences", show: true },
    { key: "DESTINATIONS", label: "Destinations", show: true },
    { key: "JOURNEYS", label: "Journeys", show: true },
    { key: "SUPPLIERS", label: "Suppliers", show: user.role !== "EDITOR" },
    { key: "JOURNAL", label: "Travel Journal", show: isEditorOrAdmin },
    { key: "REVIEWS", label: "Reviews", show: isEditorOrAdmin },
    { key: "NOTIFICATIONS", label: "Notifications", show: true },
    { key: "AUDIT", label: "Audit Logs", show: isFinanceOrAdmin },
  ];

  const stats = (dashboard?.stats || {}) as Record<string, unknown>;

  return (
    <div className="min-h-screen bg-[#F4F0E7] text-[#222622]">
      <header className="border-b border-[#D0B78B] bg-[#23392B] px-6 py-4 text-[#F4F0E7]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.22em] text-[#D0B78B] uppercase">
              Roaming Africa Safaris · Operations CMS
            </p>
            <h1 className="font-editorial text-2xl font-semibold">
              {user.name}{" "}
              <span className="ml-2 border border-[#D0B78B]/60 px-2 py-0.5 font-sans text-[10px] tracking-wider text-[#D0B78B] uppercase">
                {user.role}
              </span>
            </h1>
          </div>
          <div className="flex items-center gap-3 text-xs">
            <Link
              href="/"
              className="border border-[#D0B78B]/50 px-3 py-1.5 hover:bg-[#18281E]"
            >
              View Public Site
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 bg-[#D0B78B] px-3 py-1.5 font-semibold text-[#18281E]"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-wrap gap-2 border-b border-[#E3DACB] pb-4">
          {tabs
            .filter((t) => t.show)
            .map((t) => (
              <button
                key={t.key}
                type="button"
                onClick={() => setTab(t.key)}
                className={`px-3.5 py-2 text-xs font-semibold tracking-wider uppercase ${
                  tab === t.key
                    ? "bg-[#23392B] text-[#F4F0E7]"
                    : "border border-[#E3DACB] bg-[#FAF8F3] text-[#23392B] hover:border-[#23392B]"
                }`}
              >
                {t.label}
              </button>
            ))}
          <button
            type="button"
            onClick={() => loadTab(tab)}
            className="ml-auto inline-flex items-center gap-1 border border-[#D0B78B] bg-white px-3 py-2 text-xs font-semibold text-[#23392B]"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${busy ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </button>
        </div>

        {notice && (
          <div className="mb-6 border border-[#23392B] bg-white p-4 text-xs font-medium text-[#23392B]">
            {notice}
          </div>
        )}

        {tab === "DASHBOARD" && (
          <div className="space-y-6">
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              <div className="border border-[#E3DACB] bg-[#FAF8F3] p-5">
                <p className="text-xs text-[#5A6058] uppercase">Awaiting Confirmation</p>
                <p className="mt-1 font-editorial text-4xl font-semibold text-[#23392B]">
                  {String(stats.awaitingConfirmationCount ?? 0)}
                </p>
                <p className="mt-1 text-xs text-[#5A6058]">
                  Total bookings: {String(stats.bookingCount ?? 0)}
                </p>
              </div>
              <div className="border border-[#E3DACB] bg-[#FAF8F3] p-5">
                <p className="text-xs text-[#5A6058] uppercase">Quotations &amp; Catalogue</p>
                <p className="mt-1 font-editorial text-4xl font-semibold text-[#23392B]">
                  {String(stats.quotationCount ?? 0)}
                </p>
                <p className="mt-1 text-xs text-[#5A6058]">
                  {String(stats.experienceCount ?? 0)} published experiences
                </p>
              </div>
              {isFinanceOrAdmin && (
                <>
                  <div className="border border-[#E3DACB] bg-[#FAF8F3] p-5">
                    <p className="text-xs text-[#5A6058] uppercase">Total Booking Value</p>
                    <p className="mt-1 font-editorial text-4xl font-semibold text-[#23392B]">
                      {formatUsd(Number(stats.totalBookingValueCents ?? 0))}
                    </p>
                    <p className="mt-1 text-xs text-[#5A6058]">
                      Verified received:{" "}
                      {formatUsd(Number(stats.verifiedRevenueCents ?? 0))}
                    </p>
                  </div>
                  <div className="border border-[#E3DACB] bg-[#FAF8F3] p-5">
                    <p className="text-xs text-[#5A6058] uppercase">Outstanding Balances</p>
                    <p className="mt-1 font-editorial text-4xl font-semibold text-[#967B52]">
                      {formatUsd(Number(stats.outstandingBalancesCents ?? 0))}
                    </p>
                    <p className="mt-1 text-xs text-[#967B52]">
                      Pending bank transfers: {String(stats.pendingBankReconciliations ?? 0)}
                    </p>
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        {tab === "ENQUIRIES" && (
          <div className="space-y-4">
            {enquiries.map((enq) => (
              <div
                key={String(enq.id)}
                className="flex flex-wrap items-center justify-between gap-4 border border-[#E3DACB] bg-[#FAF8F3] p-5 text-sm"
              >
                <div>
                  <p className="text-xs font-semibold text-[#967B52] uppercase">
                    {String(enq.referenceCode)} · {String(enq.contactChannel)} · Stage:{" "}
                    {String(enq.stage)}
                  </p>
                  <h3 className="font-editorial text-xl font-semibold text-[#23392B]">
                    {String(enq.fullName)} ({String(enq.email)})
                  </h3>
                  <p className="text-xs text-[#5A6058]">
                    {String(enq.adultsCount)} adults · {String(enq.childrenCount)} children ·{" "}
                    {String(enq.message || "No notes")}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={String(enq.stage)}
                    onChange={(e) => updateEnquiryStage(String(enq.id), e.target.value)}
                    className="border border-[#D0B78B] bg-white px-2.5 py-1.5 text-xs"
                  >
                    {[
                      "NEW_ENQUIRY",
                      "QUALIFIED",
                      "PROPOSAL_PREPARED",
                      "PROPOSAL_SENT",
                      "AWAITING_APPROVAL",
                      "AWAITING_PAYMENT",
                      "CONFIRMED",
                      "TRAVEL_COMPLETED",
                    ].map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => {
                      setQuoteFormEnquiry(enq);
                      setQTitle(`Victoria Falls Proposal — ${String(enq.fullName)}`);
                    }}
                    className="inline-flex items-center gap-1 bg-[#23392B] px-3 py-1.5 text-xs font-semibold text-[#F4F0E7]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Create Storybook</span>
                  </button>
                </div>
              </div>
            ))}

            {quoteFormEnquiry && (
              <form
                onSubmit={createQuoteFromEnquiry}
                className="space-y-3 border border-[#23392B] bg-white p-6"
              >
                <h3 className="font-editorial text-2xl font-semibold text-[#23392B]">
                  Generate Safari Storybook for {String(quoteFormEnquiry.fullName)}
                </h3>
                <input
                  required
                  value={qTitle}
                  onChange={(e) => setQTitle(e.target.value)}
                  placeholder="Storybook title"
                  className="w-full border border-[#D0B78B] px-3 py-2 text-sm"
                />
                <textarea
                  required
                  rows={2}
                  value={qWelcome}
                  onChange={(e) => setQWelcome(e.target.value)}
                  className="w-full border border-[#D0B78B] px-3 py-2 text-sm"
                />
                <div>
                  <label className="text-xs font-semibold uppercase">
                    Per-Adult Rate (cents)
                  </label>
                  <input
                    type="number"
                    value={qUnitCents}
                    onChange={(e) => setQUnitCents(e.target.value)}
                    className="ml-3 border border-[#D0B78B] px-3 py-1.5 text-sm"
                  />
                </div>
                <div className="flex gap-3">
                  <button
                    type="submit"
                    className="bg-[#23392B] px-5 py-2 text-xs font-semibold text-[#F4F0E7] uppercase"
                  >
                    Issue Storybook Link
                  </button>
                  <button
                    type="button"
                    onClick={() => setQuoteFormEnquiry(null)}
                    className="border border-[#E3DACB] px-4 py-2 text-xs"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </div>
        )}

        {tab === "QUOTATIONS" && (
          <div className="space-y-3">
            {quotations.map((q) => (
              <div
                key={String(q.id)}
                className="flex flex-wrap items-center justify-between gap-4 border border-[#E3DACB] bg-[#FAF8F3] p-5 text-sm"
              >
                <div>
                  <p className="text-xs font-semibold text-[#967B52] uppercase">
                    {String(q.referenceCode)} · {String(q.status)}
                  </p>
                  <p className="font-editorial text-xl font-semibold text-[#23392B]">
                    {String(q.title)}
                  </p>
                  <p className="text-xs text-[#5A6058]">
                    Traveller: {String(q.travellerName)} · {String(q.travelDateLabel)}
                  </p>
                </div>
                <span className="text-xs font-semibold text-[#23392B]">
                  {Array.isArray(q.versions) && q.versions[0]
                    ? formatUsd(Number((q.versions[0] as { totalCents: number }).totalCents))
                    : ""}
                </span>
              </div>
            ))}
          </div>
        )}

        {tab === "BOOKINGS" && (
          <div className="space-y-4">
            {bookings.map((b) => {
              const items = (b.items as Array<{
                id: string;
                title: string;
                totalCents: number;
                supplierStatus: string;
              }>) || [];
              return (
                <div
                  key={String(b.id)}
                  className="space-y-3 border border-[#E3DACB] bg-[#FAF8F3] p-5 text-sm"
                >
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <p className="text-xs font-semibold text-[#967B52] uppercase">
                        {String(b.referenceCode)} · Booking: {String(b.bookingStatus)} · Payment:{" "}
                        {String(b.paymentStatus)}
                      </p>
                      <p className="font-editorial text-xl font-semibold text-[#23392B]">
                        {String(b.title)}
                      </p>
                      <p className="text-xs text-[#5A6058]">
                        Total {formatUsd(Number(b.totalCents))} · Paid{" "}
                        {formatUsd(Number(b.paidCents))}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {!b.quotationId && (
                        <button
                          type="button"
                          onClick={() => issueStorybookFromBooking(b)}
                          className="bg-[#23392B] px-3 py-1.5 text-[11px] font-semibold text-[#F4F0E7] uppercase"
                        >
                          Issue Storybook Quote
                        </button>
                      )}
                      {["UNDER_REVIEW", "CONFIRMED", "COMPLETED", "CANCELLED"].map((st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => updateBookingStatus(String(b.id), st)}
                          className="border border-[#D0B78B] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#23392B] hover:border-[#23392B]"
                        >
                          → {st}
                        </button>
                      ))}
                    </div>
                  </div>

                  {items.length > 0 && (
                    <div className="space-y-1.5 border-t border-[#E3DACB] pt-3 text-xs">
                      {items.map((it) => (
                        <div
                          key={it.id}
                          className="flex flex-wrap items-center justify-between gap-2 bg-white px-3 py-2 border border-[#E3DACB]"
                        >
                          <span>
                            {it.title} ({formatUsd(it.totalCents)}) — Supplier:{" "}
                            <strong className="text-[#23392B]">{it.supplierStatus}</strong>
                          </span>
                          <div className="flex gap-1.5">
                            <button
                              type="button"
                              onClick={() =>
                                updateBookingItemSupplier(String(b.id), it.id, "CONFIRMED")
                              }
                              className="border border-[#23392B] px-2 py-0.5 text-[10px] font-semibold text-[#23392B] uppercase"
                            >
                              Confirm Supplier
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                updateBookingItemSupplier(String(b.id), it.id, "UNAVAILABLE")
                              }
                              className="border border-amber-700 px-2 py-0.5 text-[10px] font-semibold text-amber-900 uppercase"
                            >
                              Mark Unavailable
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {tab === "PAYMENTS" && paymentsData && (
          <div className="space-y-6">
            <div>
              <h2 className="font-editorial text-2xl font-semibold text-[#23392B]">
                Payment Attempts &amp; Bank Transfer Reconciliation
              </h2>
              <div className="mt-3 space-y-2">
                {paymentsData.attempts.map((a) => (
                  <div
                    key={String(a.id)}
                    className="flex flex-wrap items-center justify-between gap-4 border border-[#E3DACB] bg-[#FAF8F3] p-4 text-xs"
                  >
                    <div>
                      <p className="font-semibold text-[#23392B]">
                        {String(a.merchantReference)} · {String(a.provider)} · {String(a.status)}
                      </p>
                      <p className="text-[#5A6058]">
                        Amount: {formatUsd(Number(a.amountCents))}
                      </p>
                    </div>
                    {String(a.status) === "PENDING" && (
                      <button
                        type="button"
                        onClick={() => reconcileBankAttempt(String(a.id))}
                        className="bg-[#23392B] px-3 py-1.5 font-semibold text-[#F4F0E7] uppercase"
                      >
                        Reconcile &amp; Issue Receipt
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {tab === "EXPERIENCES" && (
          <div className="space-y-2">
            {experiences.map((exp) => (
              <div
                key={String(exp.id)}
                className="flex flex-wrap items-center justify-between gap-4 border border-[#E3DACB] bg-[#FAF8F3] p-4 text-sm"
              >
                <div>
                  <p className="text-xs font-semibold text-[#967B52] uppercase">
                    {String(exp.category)} · {String(exp.bookingMode)} · {String(exp.status)}
                  </p>
                  <p className="font-semibold text-[#23392B]">{String(exp.title)}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-semibold text-[#23392B]">
                    {formatUsd(exp.priceCents as number | null)}
                  </span>
                  {isEditorOrAdmin && (
                    <button
                      type="button"
                      onClick={() =>
                        updateExperiencePrice(
                          String(exp.id),
                          exp.priceCents as number | null
                        )
                      }
                      className="border border-[#23392B] px-3 py-1 text-xs font-semibold uppercase"
                    >
                      Edit USD Rate
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === "DESTINATIONS" && (
          <div className="space-y-3">
            {destinations.map((d) => (
              <div key={String(d.id)} className="border border-[#E3DACB] bg-[#FAF8F3] p-4">
                <p className="font-editorial text-2xl font-semibold text-[#23392B]">
                  {String(d.name)} ({String(d.country)})
                </p>
                <p className="text-xs text-[#5A6058]">{String(d.shortDescription)}</p>
              </div>
            ))}
          </div>
        )}

        {tab === "JOURNEYS" && (
          <div className="space-y-3">
            {journeys.map((j) => (
              <div key={String(j.id)} className="border border-[#E3DACB] bg-[#FAF8F3] p-4">
                <p className="font-editorial text-2xl font-semibold text-[#23392B]">
                  {String(j.title)} ({String(j.durationDays)} days)
                </p>
                <p className="text-xs text-[#5A6058]">{String(j.pricingNote)}</p>
              </div>
            ))}
          </div>
        )}

        {tab === "SUPPLIERS" && (
          <div className="space-y-3">
            {suppliers.map((s) => (
              <div key={String(s.id)} className="border border-[#E3DACB] bg-[#FAF8F3] p-4 text-sm">
                <p className="font-semibold text-[#23392B]">{String(s.name)}</p>
                <p className="text-xs text-[#5A6058]">
                  Status: {String(s.verificationStatus)} · {String(s.internalNotes || "")}
                </p>
              </div>
            ))}
          </div>
        )}

        {tab === "JOURNAL" && (
          <div className="space-y-3">
            {articles.map((a) => (
              <div key={String(a.id)} className="border border-[#E3DACB] bg-[#FAF8F3] p-4">
                <p className="text-xs text-[#967B52] uppercase">{String(a.category)}</p>
                <p className="font-editorial text-2xl font-semibold text-[#23392B]">
                  {String(a.title)}
                </p>
              </div>
            ))}
          </div>
        )}

        {tab === "REVIEWS" && (
          <div className="space-y-3">
            {reviews.length === 0 ? (
              <p className="border border-[#E3DACB] bg-[#FAF8F3] p-6 text-sm text-[#5A6058]">
                No verified reviews stored yet. Add verified reviews with source links via{" "}
                <code>POST /api/admin/reviews</code>.
              </p>
            ) : (
              reviews.map((r) => (
                <div key={String(r.id)} className="border border-[#E3DACB] bg-[#FAF8F3] p-4 text-sm">
                  <p className="font-semibold">{String(r.guestName)}</p>
                  <p className="text-xs text-[#5A6058]">{String(r.quote)}</p>
                </div>
              ))
            )}
          </div>
        )}

        {tab === "NOTIFICATIONS" && (
          <div className="space-y-2 text-xs">
            {commLogs.map((log) => (
              <div
                key={String(log.id)}
                className="border border-[#E3DACB] bg-[#FAF8F3] p-4"
              >
                <div className="flex flex-wrap justify-between gap-2">
                  <span className="font-semibold text-[#23392B]">
                    {String(log.templateKey)} → {String(log.recipient)}
                  </span>
                  <span className="text-[#967B52] uppercase">{String(log.status)}</span>
                </div>
                <p className="mt-1 font-medium text-[#222622]">{String(log.subject)}</p>
              </div>
            ))}
          </div>
        )}

        {tab === "AUDIT" && (
          <div className="space-y-2 text-xs">
            {auditLogs.map((log) => (
              <div
                key={String(log.id)}
                className="flex flex-wrap justify-between border border-[#E3DACB] bg-[#FAF8F3] p-3"
              >
                <span>
                  <strong>{String(log.action)}</strong> · {String(log.entityType)} (
                  {String(log.entityId)})
                </span>
                <span className="text-[#5A6058]">
                  {String(log.actorEmail || "system")} ·{" "}
                  {new Date(String(log.createdAt)).toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
