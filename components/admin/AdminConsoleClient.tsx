"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { KeyRound, LogOut, Plus, RefreshCw, X } from "lucide-react";
import { formatUsd } from "@/lib/money";
import { BrandMark } from "@/components/ui/BrandMark";
import { PaymentRequestsPanel } from "@/components/admin/PaymentRequestsPanel";
import { AccommodationsAdminPanel } from "@/components/admin/AccommodationsAdminPanel";
import { GalleryAdminPanel } from "@/components/admin/GalleryAdminPanel";
import { SiteCmsAdminPanel } from "@/components/admin/SiteCmsAdminPanel";
import { CostingSuiteAdminPanel } from "@/components/admin/CostingSuiteAdminPanel";
import { SeoCenterAdminPanel } from "@/components/admin/SeoCenterAdminPanel";
import { SystemHealthAdminPanel } from "@/components/admin/SystemHealthAdminPanel";
import {
  StaffAccountsAdminPanel,
  type AdminStaffUserRow,
} from "@/components/admin/StaffAccountsAdminPanel";
import {
  ExperiencesPricingAdminPanel,
  type AdminExperienceRow,
} from "@/components/admin/ExperiencesPricingAdminPanel";
import {
  DestinationsAdminPanel,
  JournalAdminPanel,
  JourneysAdminPanel,
  ReviewsAdminPanel,
  SuppliersAdminPanel,
} from "@/components/admin/CatalogCmsPanels";

type StaffUser = {
  id: string;
  email: string;
  name: string;
  role: string;
  title: string | null;
};

type TabKey =
  | "DASHBOARD"
  | "PAYMENT_LINKS"
  | "ENQUIRIES"
  | "COSTING"
  | "QUOTATIONS"
  | "BOOKINGS"
  | "PAYMENTS"
  | "ACCOMMODATIONS"
  | "EXPERIENCES"
  | "DESTINATIONS"
  | "JOURNEYS"
  | "GALLERY"
  | "SEO"
  | "SITE_CMS"
  | "SUPPLIERS"
  | "JOURNAL"
  | "REVIEWS"
  | "STAFF"
  | "NOTIFICATIONS"
  | "HEALTH"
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
  const [staffUsers, setStaffUsers] = useState<Array<Record<string, unknown>>>([]);
  const [pwModalOpen, setPwModalOpen] = useState(false);
  const [curPw, setCurPw] = useState("");
  const [newPw, setNewPw] = useState("");
  const [confirmPw, setConfirmPw] = useState("");
  const [pwBusy, setPwBusy] = useState(false);
  const [pwError, setPwError] = useState<string | null>(null);
  const [commLogs, setCommLogs] = useState<Array<Record<string, unknown>>>([]);
  const [smtpInfo, setSmtpInfo] = useState<{
    configured: boolean;
    host: string;
    port: number;
    secure: boolean;
    from: string;
  } | null>(null);
  const [testEmailRecipient, setTestEmailRecipient] = useState(user.email);
  const [emailActionBusy, setEmailActionBusy] = useState(false);
  const [auditLogs, setAuditLogs] = useState<Array<Record<string, unknown>>>([]);

  // Quick Quotation Storybook modal state
  const [quoteFormEnquiry, setQuoteFormEnquiry] = useState<Record<string, unknown> | null>(null);
  const [qTitle, setQTitle] = useState("");
  const [qWelcome, setQWelcome] = useState(
    "Thank you for planning your Victoria Falls journey with us. Below is your tailored Safari Storybook."
  );
  const [qUnitCents, setQUnitCents] = useState("21000");
  const [costingEnquiryId, setCostingEnquiryId] = useState<string | null>(null);

  const isFinanceOrAdmin = user.role === "ADMIN" || user.role === "FINANCE";
  const isEditorOrAdmin = user.role === "ADMIN" || user.role === "EDITOR";

  const endpointForTab = (t: TabKey) => {
    const map: Record<TabKey, string> = {
      DASHBOARD: "/api/admin/dashboard",
      PAYMENT_LINKS: "/api/admin/payment-requests",
      ENQUIRIES: "/api/admin/enquiries",
      COSTING: "/api/admin/costing/packages",
      QUOTATIONS: "/api/admin/quotations",
      BOOKINGS: "/api/admin/bookings",
      PAYMENTS: "/api/admin/payments",
      ACCOMMODATIONS: "/api/admin/accommodations",
      EXPERIENCES: "/api/admin/experiences",
      DESTINATIONS: "/api/admin/destinations",
      JOURNEYS: "/api/admin/journeys",
      GALLERY: "/api/admin/gallery",
      SEO: "/api/admin/seo",
      SITE_CMS: "/api/admin/site-cms",
      SUPPLIERS: "/api/admin/suppliers",
      JOURNAL: "/api/admin/journal",
      REVIEWS: "/api/admin/reviews",
      STAFF: "/api/admin/users",
      NOTIFICATIONS: "/api/admin/communications",
      HEALTH: "/api/admin/system-health",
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
    else if (t === "STAFF") setStaffUsers((data.users as Array<Record<string, unknown>>) || []);
    else if (t === "NOTIFICATIONS") {
      setCommLogs((data.logs as Array<Record<string, unknown>>) || []);
      if (data.smtp) setSmtpInfo(data.smtp as typeof smtpInfo);
    }
    else if (t === "AUDIT") setAuditLogs((data.logs as Array<Record<string, unknown>>) || []);
  };

  async function loadTab(t: TabKey) {
    if (
      t === "PAYMENT_LINKS" ||
      t === "ACCOMMODATIONS" ||
      t === "GALLERY" ||
      t === "SITE_CMS" ||
      t === "COSTING" ||
      t === "SEO" ||
      t === "HEALTH"
    ) {
      return;
    }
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
    if (tab === "ACCOMMODATIONS" || tab === "EXPERIENCES") {
      fetch("/api/admin/destinations")
        .then(async (r) => (r.ok ? ((await r.json()) as Record<string, unknown>) : null))
        .then((d) => {
          if (d?.destinations) setDestinations(d.destinations as Array<Record<string, unknown>>);
        })
        .catch(() => {});
    }
    if (
      tab === "PAYMENT_LINKS" ||
      tab === "ACCOMMODATIONS" ||
      tab === "GALLERY" ||
      tab === "SITE_CMS" ||
      tab === "COSTING" ||
      tab === "SEO" ||
      tab === "HEALTH"
    ) {
      return;
    }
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
        else if (tab === "STAFF") setStaffUsers((data.users as Array<Record<string, unknown>>) || []);
        else if (tab === "NOTIFICATIONS") {
          setCommLogs((data.logs as Array<Record<string, unknown>>) || []);
          if (data.smtp) setSmtpInfo(data.smtp as typeof smtpInfo);
        }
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

  async function handleVerifySmtp() {
    setEmailActionBusy(true);
    setNotice(null);
    try {
      const r = await fetch("/api/admin/communications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "VERIFY_SMTP" }),
      });
      const d = (await r.json()) as {
        ok?: boolean;
        host?: string;
        port?: number;
        secure?: boolean;
        error?: string;
      };
      if (d.ok) {
        setNotice(
          `SMTP connection verified (${d.host}:${d.port}, TLS=${d.secure ? "on" : "off"}).`
        );
      } else {
        setNotice(`SMTP verification failed: ${d.error || "Unknown error"}`);
      }
    } finally {
      setEmailActionBusy(false);
    }
  }

  async function handleSendTestEmail(e: React.FormEvent) {
    e.preventDefault();
    if (!testEmailRecipient.trim()) return;
    setEmailActionBusy(true);
    setNotice(null);
    try {
      const r = await fetch("/api/admin/communications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "SEND_TEST",
          recipient: testEmailRecipient.trim(),
        }),
      });
      const d = (await r.json()) as {
        ok?: boolean;
        error?: string;
        log?: { status?: string; errorText?: string | null };
      };
      if (d.ok) {
        setNotice(`Test email sent to ${testEmailRecipient.trim()}.`);
      } else {
        setNotice(
          `Test email failed: ${d.log?.errorText || d.error || "Check SMTP logs below."}`
        );
      }
      await loadTab("NOTIFICATIONS");
    } finally {
      setEmailActionBusy(false);
    }
  }

  async function handleRetryEmail(logId: string) {
    setEmailActionBusy(true);
    setNotice(null);
    try {
      const r = await fetch("/api/admin/communications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "RETRY", logId }),
      });
      const d = (await r.json()) as {
        ok?: boolean;
        error?: string;
        log?: { errorText?: string | null };
      };
      if (d.ok) {
        setNotice("Email re-dispatched successfully.");
      } else {
        setNotice(
          `Email retry failed: ${d.log?.errorText || d.error || "Unknown SMTP error"}`
        );
      }
      await loadTab("NOTIFICATIONS");
    } finally {
      setEmailActionBusy(false);
    }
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
    {
      key: "PAYMENT_LINKS",
      label: "Payment Links",
      show: isFinanceOrAdmin || user.role === "SPECIALIST",
    },
    { key: "ENQUIRIES", label: "CRM & Enquiries", show: true },
    {
      key: "COSTING",
      label: "Costing & Quotes",
      show: isFinanceOrAdmin || user.role === "SPECIALIST",
    },
    { key: "QUOTATIONS", label: "Storybooks", show: true },
    { key: "BOOKINGS", label: "Bookings", show: true },
    { key: "PAYMENTS", label: "Booking Payments", show: isFinanceOrAdmin },
    { key: "ACCOMMODATIONS", label: "Accommodations", show: true },
    { key: "EXPERIENCES", label: "Experiences", show: true },
    { key: "DESTINATIONS", label: "Destinations", show: true },
    { key: "JOURNEYS", label: "Packages", show: true },
    { key: "GALLERY", label: "Gallery", show: true },
    { key: "SEO", label: "SEO Center", show: isEditorOrAdmin },
    { key: "SITE_CMS", label: "Website & Workflows", show: user.role === "ADMIN" },
    { key: "SUPPLIERS", label: "Suppliers", show: user.role !== "EDITOR" },
    { key: "JOURNAL", label: "Travel Journal", show: isEditorOrAdmin },
    { key: "REVIEWS", label: "Reviews", show: isEditorOrAdmin },
    { key: "STAFF", label: "Staff & Accounts", show: user.role === "ADMIN" },
    { key: "NOTIFICATIONS", label: "Notifications", show: true },
    { key: "HEALTH", label: "Health & Backup", show: user.role === "ADMIN" },
    { key: "AUDIT", label: "Audit Logs", show: isFinanceOrAdmin },
  ];

  const stats = (dashboard?.stats || {}) as Record<string, unknown>;

  return (
    <div className="min-h-screen bg-[#F3ECE0] text-[#231F1C]">
      <header className="border-b border-[#EA7D19]/40 bg-[#161412] px-6 py-4 text-[#F3ECE0]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <BrandMark variant="dark" size="sm" showSubline={false} />
            <div className="border-l border-[#FAF6EE]/20 pl-4">
              <p className="text-[11px] font-semibold tracking-[0.22em] text-[#EA7D19] uppercase">
                Operations CMS
              </p>
              <h1 className="font-editorial text-xl font-semibold">
                {user.name}{" "}
                <span className="ml-2 border border-[#EA7D19]/60 px-2 py-0.5 font-sans text-[10px] tracking-wider text-[#EA7D19] uppercase">
                  {user.role}
                </span>
              </h1>
            </div>
          </div>
          <div className="flex items-center gap-3 text-xs">
            <Link
              href="/"
              className="border border-[#EA7D19]/50 px-3 py-1.5 hover:bg-[#0F0D0C]"
            >
              View Public Site
            </Link>
            <button
              type="button"
              onClick={() => {
                setPwError(null);
                setCurPw("");
                setNewPw("");
                setConfirmPw("");
                setPwModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 border border-[#EA7D19]/50 px-3 py-1.5 hover:bg-[#0F0D0C]"
            >
              <KeyRound className="h-3.5 w-3.5 text-[#EA7D19]" />
              <span>Password</span>
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 bg-[#EA7D19] px-3 py-1.5 font-semibold text-[#0F0D0C]"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      {pwModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Change Staff Password"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
        >
          <div className="w-full max-w-md border border-[#EA7D19] bg-[#FAF6EE] p-6 text-xs">
            <div className="flex items-center justify-between border-b border-[#E5DAC9] pb-3">
              <p className="font-editorial text-2xl font-semibold text-[#161412]">
                Change My Password
              </p>
              <button
                type="button"
                onClick={() => setPwModalOpen(false)}
                aria-label="Close password modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setPwBusy(true);
                setPwError(null);
                try {
                  const res = await fetch("/api/auth/change-password", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                      currentPassword: curPw,
                      newPassword: newPw,
                      confirmPassword: confirmPw,
                    }),
                  });
                  const data = await res.json();
                  if (!res.ok) {
                    setPwError(data.error || "Could not update password.");
                    return;
                  }
                  setPwModalOpen(false);
                  setNotice("Your password has been updated.");
                } finally {
                  setPwBusy(false);
                }
              }}
              className="mt-4 space-y-3"
            >
              <input
                required
                type="password"
                value={curPw}
                onChange={(e) => setCurPw(e.target.value)}
                placeholder="Current Password"
                className="w-full border border-[#E5DAC9] bg-white px-3 py-2"
              />
              <input
                required
                type="password"
                value={newPw}
                onChange={(e) => setNewPw(e.target.value)}
                placeholder="New Password (8+ chars, letter + number)"
                className="w-full border border-[#E5DAC9] bg-white px-3 py-2"
              />
              <input
                required
                type="password"
                value={confirmPw}
                onChange={(e) => setConfirmPw(e.target.value)}
                placeholder="Confirm New Password"
                className="w-full border border-[#E5DAC9] bg-white px-3 py-2"
              />
              {pwError && <p className="text-red-700">{pwError}</p>}
              <button
                type="submit"
                disabled={pwBusy}
                className="w-full bg-[#161412] px-4 py-2.5 font-semibold text-white uppercase disabled:opacity-50"
              >
                {pwBusy ? "Updating..." : "Update Password"}
              </button>
            </form>
          </div>
        </div>
      )}

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-wrap gap-2 border-b border-[#E5DAC9] pb-4">
          {tabs
            .filter((t) => t.show)
            .map((t) => (
              <button
                key={t.key}
                type="button"
                onClick={() => setTab(t.key)}
                className={`px-3.5 py-2 text-xs font-semibold tracking-wider uppercase ${
                  tab === t.key
                    ? "bg-[#161412] text-[#F3ECE0]"
                    : "border border-[#E5DAC9] bg-[#FAF6EE] text-[#161412] hover:border-[#161412]"
                }`}
              >
                {t.label}
              </button>
            ))}
          <button
            type="button"
            onClick={() => loadTab(tab)}
            className="ml-auto inline-flex items-center gap-1 border border-[#EA7D19] bg-white px-3 py-2 text-xs font-semibold text-[#161412]"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${busy ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </button>
        </div>

        {notice && (
          <div className="mb-6 border border-[#161412] bg-white p-4 text-xs font-medium text-[#161412]">
            {notice}
          </div>
        )}

        {tab === "DASHBOARD" && (
          <div className="space-y-6">
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              <div className="border border-[#E5DAC9] bg-[#FAF6EE] p-5">
                <p className="text-xs text-[#59524C] uppercase">Awaiting Confirmation</p>
                <p className="mt-1 font-editorial text-4xl font-semibold text-[#161412]">
                  {String(stats.awaitingConfirmationCount ?? 0)}
                </p>
                <p className="mt-1 text-xs text-[#59524C]">
                  Total bookings: {String(stats.bookingCount ?? 0)}
                </p>
              </div>
              <div className="border border-[#E5DAC9] bg-[#FAF6EE] p-5">
                <p className="text-xs text-[#59524C] uppercase">Quotations &amp; Catalogue</p>
                <p className="mt-1 font-editorial text-4xl font-semibold text-[#161412]">
                  {String(stats.quotationCount ?? 0)}
                </p>
                <p className="mt-1 text-xs text-[#59524C]">
                  {String(stats.experienceCount ?? 0)} experiences ·{" "}
                  {String(stats.accommodationCount ?? 0)} properties ·{" "}
                  {String(stats.galleryCount ?? 0)} gallery photos
                </p>
              </div>
              <div className="border border-[#E5DAC9] bg-[#FAF6EE] p-5">
                <p className="text-xs text-[#59524C] uppercase">Custom Payment Links</p>
                <p className="mt-1 font-editorial text-4xl font-semibold text-[#D96B16]">
                  {String(stats.paymentRequestCount ?? 0)}
                </p>
                <button
                  type="button"
                  onClick={() => setTab("PAYMENT_LINKS")}
                  className="mt-1 text-xs font-semibold text-[#161412] underline underline-offset-4"
                >
                  Open Payment Links Desk →
                </button>
              </div>
              {isFinanceOrAdmin && (
                <>
                  <div className="border border-[#E5DAC9] bg-[#FAF6EE] p-5">
                    <p className="text-xs text-[#59524C] uppercase">Total Booking Value</p>
                    <p className="mt-1 font-editorial text-4xl font-semibold text-[#161412]">
                      {formatUsd(Number(stats.totalBookingValueCents ?? 0))}
                    </p>
                    <p className="mt-1 text-xs text-[#59524C]">
                      Verified received:{" "}
                      {formatUsd(Number(stats.verifiedRevenueCents ?? 0))}
                    </p>
                  </div>
                  <div className="border border-[#E5DAC9] bg-[#FAF6EE] p-5">
                    <p className="text-xs text-[#59524C] uppercase">Outstanding Balances</p>
                    <p className="mt-1 font-editorial text-4xl font-semibold text-[#B4520B]">
                      {formatUsd(Number(stats.outstandingBalancesCents ?? 0))}
                    </p>
                    <p className="mt-1 text-xs text-[#B4520B]">
                      Pending bank transfers: {String(stats.pendingBankReconciliations ?? 0)}
                    </p>
                  </div>
                  <div className="border border-amber-300 bg-[#FAF6EE] p-5">
                    <p className="text-xs text-[#59524C] uppercase">Unallocated Payments</p>
                    <p className="mt-1 font-editorial text-4xl font-semibold text-[#B4520B]">
                      {String(stats.unallocatedPaymentsCount ?? 0)}
                    </p>
                    <button
                      type="button"
                      onClick={() => setTab("PAYMENT_LINKS")}
                      className="mt-1 text-xs font-semibold text-[#161412] underline underline-offset-4"
                    >
                      Review &amp; Allocate →
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        {tab === "PAYMENT_LINKS" && (
          <PaymentRequestsPanel canFinance={isFinanceOrAdmin} />
        )}

        {tab === "ACCOMMODATIONS" && (
          <AccommodationsAdminPanel
            canEdit={isEditorOrAdmin}
            destinations={destinations.map((d) => ({
              id: String(d.id),
              name: String(d.name),
            }))}
          />
        )}

        {tab === "GALLERY" && <GalleryAdminPanel canEdit={isEditorOrAdmin} />}
        {tab === "COSTING" && (
          <CostingSuiteAdminPanel
            canApproveRates={isFinanceOrAdmin}
            prefillEnquiryId={costingEnquiryId}
            onClearPrefillEnquiry={() => setCostingEnquiryId(null)}
          />
        )}
        {tab === "SEO" && <SeoCenterAdminPanel />}
        {tab === "HEALTH" && user.role === "ADMIN" && <SystemHealthAdminPanel />}
        {tab === "SITE_CMS" && user.role === "ADMIN" && <SiteCmsAdminPanel />}

        {tab === "ENQUIRIES" && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border border-[#E5DAC9] bg-[#FAF6EE] p-4">
              <p className="text-xs font-semibold uppercase text-[#59524C]">
                CRM &amp; Enquiry Pipeline ({enquiries.length})
              </p>
              <button
                type="button"
                onClick={async () => {
                  const res = await fetch("/api/admin/enquiries/export");
                  if (!res.ok) return;
                  const blob = await res.blob();
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement("a");
                  a.href = url;
                  a.download = "enquiries.csv";
                  a.click();
                  URL.revokeObjectURL(url);
                }}
                className="border border-[#161412] bg-white px-3 py-1.5 text-xs font-semibold uppercase hover:border-[#D96B16]"
              >
                Export Enquiries CSV
              </button>
            </div>
            {enquiries.map((enq) => (
              <div
                key={String(enq.id)}
                className="flex flex-wrap items-center justify-between gap-4 border border-[#E5DAC9] bg-[#FAF6EE] p-5 text-sm"
              >
                <div>
                  <p className="text-xs font-semibold text-[#B4520B] uppercase">
                    {String(enq.referenceCode)} · {String(enq.contactChannel)} · Stage:{" "}
                    {String(enq.stage)}
                  </p>
                  <h3 className="font-editorial text-xl font-semibold text-[#161412]">
                    {String(enq.fullName)} ({String(enq.email)})
                  </h3>
                  <p className="text-xs text-[#59524C]">
                    {String(enq.adultsCount)} adults · {String(enq.childrenCount)} children ·{" "}
                    {String(enq.message || "No notes")}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={String(enq.stage)}
                    onChange={(e) => updateEnquiryStage(String(enq.id), e.target.value)}
                    className="border border-[#EA7D19] bg-white px-2.5 py-1.5 text-xs"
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
                      setCostingEnquiryId(String(enq.id));
                      setTab("COSTING");
                    }}
                    className="border border-[#D96B16] bg-white px-3 py-1.5 text-xs font-semibold text-[#B4520B] uppercase"
                  >
                    Create Costing
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setQuoteFormEnquiry(enq);
                      setQTitle(`Victoria Falls Proposal — ${String(enq.fullName)}`);
                    }}
                    className="inline-flex items-center gap-1 bg-[#161412] px-3 py-1.5 text-xs font-semibold text-[#F3ECE0]"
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
                className="space-y-3 border border-[#161412] bg-white p-6"
              >
                <h3 className="font-editorial text-2xl font-semibold text-[#161412]">
                  Generate Safari Storybook for {String(quoteFormEnquiry.fullName)}
                </h3>
                <input
                  required
                  value={qTitle}
                  onChange={(e) => setQTitle(e.target.value)}
                  placeholder="Storybook title"
                  className="w-full border border-[#EA7D19] px-3 py-2 text-sm"
                />
                <textarea
                  required
                  rows={2}
                  value={qWelcome}
                  onChange={(e) => setQWelcome(e.target.value)}
                  className="w-full border border-[#EA7D19] px-3 py-2 text-sm"
                />
                <div>
                  <label className="text-xs font-semibold uppercase">
                    Per-Adult Rate (cents)
                  </label>
                  <input
                    type="number"
                    value={qUnitCents}
                    onChange={(e) => setQUnitCents(e.target.value)}
                    className="ml-3 border border-[#EA7D19] px-3 py-1.5 text-sm"
                  />
                </div>
                <div className="flex gap-3">
                  <button
                    type="submit"
                    className="bg-[#161412] px-5 py-2 text-xs font-semibold text-[#F3ECE0] uppercase"
                  >
                    Issue Storybook Link
                  </button>
                  <button
                    type="button"
                    onClick={() => setQuoteFormEnquiry(null)}
                    className="border border-[#E5DAC9] px-4 py-2 text-xs"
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
                className="flex flex-wrap items-center justify-between gap-4 border border-[#E5DAC9] bg-[#FAF6EE] p-5 text-sm"
              >
                <div>
                  <p className="text-xs font-semibold text-[#B4520B] uppercase">
                    {String(q.referenceCode)} · {String(q.status)}
                  </p>
                  <p className="font-editorial text-xl font-semibold text-[#161412]">
                    {String(q.title)}
                  </p>
                  <p className="text-xs text-[#59524C]">
                    Traveller: {String(q.travellerName)} · {String(q.travelDateLabel)}
                  </p>
                </div>
                <span className="text-xs font-semibold text-[#161412]">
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
                  className="space-y-3 border border-[#E5DAC9] bg-[#FAF6EE] p-5 text-sm"
                >
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <p className="text-xs font-semibold text-[#B4520B] uppercase">
                        {String(b.referenceCode)} · Booking: {String(b.bookingStatus)} · Payment:{" "}
                        {String(b.paymentStatus)}
                      </p>
                      <p className="font-editorial text-xl font-semibold text-[#161412]">
                        {String(b.title)}
                      </p>
                      <p className="text-xs text-[#59524C]">
                        Total {formatUsd(Number(b.totalCents))} · Paid{" "}
                        {formatUsd(Number(b.paidCents))}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {!b.quotationId && (
                        <button
                          type="button"
                          onClick={() => issueStorybookFromBooking(b)}
                          className="bg-[#161412] px-3 py-1.5 text-[11px] font-semibold text-[#F3ECE0] uppercase"
                        >
                          Issue Storybook Quote
                        </button>
                      )}
                      {["UNDER_REVIEW", "CONFIRMED", "COMPLETED", "CANCELLED"].map((st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => updateBookingStatus(String(b.id), st)}
                          className="border border-[#EA7D19] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#161412] hover:border-[#161412]"
                        >
                          → {st}
                        </button>
                      ))}
                    </div>
                  </div>

                  {items.length > 0 && (
                    <div className="space-y-1.5 border-t border-[#E5DAC9] pt-3 text-xs">
                      {items.map((it) => (
                        <div
                          key={it.id}
                          className="flex flex-wrap items-center justify-between gap-2 bg-white px-3 py-2 border border-[#E5DAC9]"
                        >
                          <span>
                            {it.title} ({formatUsd(it.totalCents)}) — Supplier:{" "}
                            <strong className="text-[#161412]">{it.supplierStatus}</strong>
                          </span>
                          <div className="flex gap-1.5">
                            <button
                              type="button"
                              onClick={() =>
                                updateBookingItemSupplier(String(b.id), it.id, "CONFIRMED")
                              }
                              className="border border-[#161412] px-2 py-0.5 text-[10px] font-semibold text-[#161412] uppercase"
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
              <h2 className="font-editorial text-2xl font-semibold text-[#161412]">
                Payment Attempts &amp; Bank Transfer Reconciliation
              </h2>
              <div className="mt-3 space-y-2">
                {paymentsData.attempts.map((a) => (
                  <div
                    key={String(a.id)}
                    className="flex flex-wrap items-center justify-between gap-4 border border-[#E5DAC9] bg-[#FAF6EE] p-4 text-xs"
                  >
                    <div>
                      <p className="font-semibold text-[#161412]">
                        {String(a.merchantReference)} · {String(a.provider)} · {String(a.status)}
                      </p>
                      <p className="text-[#59524C]">
                        Amount: {formatUsd(Number(a.amountCents))}
                      </p>
                    </div>
                    {String(a.status) === "PENDING" && (
                      <button
                        type="button"
                        onClick={() => reconcileBankAttempt(String(a.id))}
                        className="bg-[#161412] px-3 py-1.5 font-semibold text-[#F3ECE0] uppercase"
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
          <ExperiencesPricingAdminPanel
            experiences={experiences as unknown as AdminExperienceRow[]}
            destinations={destinations.map((d) => ({
              id: String(d.id),
              name: String(d.name),
            }))}
            canEdit={isEditorOrAdmin || isFinanceOrAdmin}
            isFinanceOrAdmin={isFinanceOrAdmin}
            onRefresh={() => void loadTab("EXPERIENCES")}
            onNotice={(msg) => setNotice(msg)}
          />
        )}

        {tab === "DESTINATIONS" && (
          <DestinationsAdminPanel
            destinations={destinations}
            canEdit={isEditorOrAdmin}
            onRefresh={() => void loadTab("DESTINATIONS")}
            onNotice={(msg) => setNotice(msg)}
          />
        )}

        {tab === "JOURNEYS" && (
          <JourneysAdminPanel
            journeys={journeys}
            canEdit={isEditorOrAdmin}
            onRefresh={() => void loadTab("JOURNEYS")}
            onNotice={(msg) => setNotice(msg)}
          />
        )}

        {tab === "SUPPLIERS" && (
          <SuppliersAdminPanel
            suppliers={suppliers}
            canEdit={isFinanceOrAdmin}
            onRefresh={() => void loadTab("SUPPLIERS")}
            onNotice={(msg) => setNotice(msg)}
          />
        )}

        {tab === "JOURNAL" && (
          <JournalAdminPanel
            articles={articles}
            canEdit={isEditorOrAdmin}
            onRefresh={() => void loadTab("JOURNAL")}
            onNotice={(msg) => setNotice(msg)}
          />
        )}

        {tab === "REVIEWS" && (
          <ReviewsAdminPanel
            reviews={reviews}
            canEdit={isEditorOrAdmin}
            onRefresh={() => void loadTab("REVIEWS")}
            onNotice={(msg) => setNotice(msg)}
          />
        )}

        {tab === "STAFF" && user.role === "ADMIN" && (
          <StaffAccountsAdminPanel
            users={staffUsers as unknown as AdminStaffUserRow[]}
            currentUserId={user.id}
            onRefresh={() => void loadTab("STAFF")}
            onNotice={(msg) => setNotice(msg)}
          />
        )}

        {tab === "NOTIFICATIONS" && (
          <div className="space-y-4 text-xs">
            <div className="border border-[#E5DAC9] bg-[#FAF6EE] p-4">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="font-semibold text-[#161412] uppercase tracking-wider">
                    SMTP Transactional Email Status
                  </p>
                  <p className="mt-1 text-[#59524C]">
                    {smtpInfo?.configured
                      ? `Configured: ${smtpInfo.host}:${smtpInfo.port} (TLS=${smtpInfo.secure ? "on" : "off"}) · From: ${smtpInfo.from}`
                      : "SMTP credentials are not configured in environment variables."}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={emailActionBusy}
                  onClick={() => void handleVerifySmtp()}
                  className="border border-[#161412] bg-white px-3 py-2 font-semibold text-[#161412] uppercase hover:border-[#D96B16] disabled:opacity-50"
                >
                  {emailActionBusy ? "Working..." : "Verify SMTP"}
                </button>
              </div>
              <form
                onSubmit={(e) => void handleSendTestEmail(e)}
                className="mt-3 flex flex-wrap items-center gap-2 border-t border-[#E5DAC9] pt-3"
              >
                <input
                  type="email"
                  required
                  value={testEmailRecipient}
                  onChange={(e) => setTestEmailRecipient(e.target.value)}
                  placeholder="Recipient email for test"
                  className="min-w-[240px] flex-1 border border-[#E5DAC9] bg-white px-3 py-2 text-xs text-[#161412]"
                />
                <button
                  type="submit"
                  disabled={emailActionBusy}
                  className="bg-[#D96B16] px-4 py-2 font-semibold text-white uppercase hover:bg-[#B4520B] disabled:opacity-50"
                >
                  Send Test Email
                </button>
              </form>
            </div>

            <div className="space-y-2">
              {commLogs.map((log) => {
                const status = String(log.status);
                const canRetry =
                  status === "FAILED" || status === "QUEUED_FOR_SMTP";
                return (
                  <div
                    key={String(log.id)}
                    className="border border-[#E5DAC9] bg-[#FAF6EE] p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-semibold text-[#161412]">
                        {String(log.templateKey)} → {String(log.recipient)}
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="text-[#59524C]">
                          {log.createdAt
                            ? new Date(String(log.createdAt)).toLocaleString()
                            : ""}
                        </span>
                        <span
                          className={`px-2 py-0.5 font-semibold uppercase ${
                            status === "SENT"
                              ? "bg-emerald-900/10 text-emerald-900"
                              : status === "FAILED"
                                ? "bg-red-100 text-red-800"
                                : "bg-[#EA7D19]/15 text-[#B4520B]"
                          }`}
                        >
                          {status}
                        </span>
                        {canRetry && (
                          <button
                            type="button"
                            disabled={emailActionBusy}
                            onClick={() => void handleRetryEmail(String(log.id))}
                            className="border border-[#161412] bg-white px-2 py-0.5 font-semibold text-[#161412] uppercase hover:border-[#D96B16] disabled:opacity-50"
                          >
                            Retry Send
                          </button>
                        )}
                      </div>
                    </div>
                    <p className="mt-1 font-medium text-[#231F1C]">
                      {String(log.subject)}
                    </p>
                    {Boolean(log.errorText) && (
                      <p className="mt-1 text-red-700">
                        Error: {String(log.errorText)}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {tab === "AUDIT" && (
          <div className="space-y-2 text-xs">
            {auditLogs.map((log) => (
              <div
                key={String(log.id)}
                className="flex flex-wrap justify-between border border-[#E5DAC9] bg-[#FAF6EE] p-3"
              >
                <span>
                  <strong>{String(log.action)}</strong> · {String(log.entityType)} (
                  {String(log.entityId)})
                </span>
                <span className="text-[#59524C]">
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
