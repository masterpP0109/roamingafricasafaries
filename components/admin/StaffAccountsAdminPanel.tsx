"use client";

import { useState } from "react";
import { CheckCircle2, KeyRound, Plus, Trash2, UserCheck, UserX } from "lucide-react";

export type AdminStaffUserRow = {
  id: string;
  email: string;
  name: string;
  role: string;
  title: string | null;
  isActive: boolean;
  isPublicGuide: boolean;
  createdAt: string;
};

const STAFF_ROLES = [
  "ADMIN",
  "EDITOR",
  "SPECIALIST",
  "BOOKING_STAFF",
  "FINANCE",
] as const;

export function StaffAccountsAdminPanel({
  users,
  currentUserId,
  onRefresh,
  onNotice,
}: {
  users: AdminStaffUserRow[];
  currentUserId: string;
  onRefresh: () => void;
  onNotice: (msg: string) => void;
}) {
  const [showAdd, setShowAdd] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [title, setTitle] = useState("CMS Content Editor");
  const [role, setRole] = useState<string>("EDITOR");
  const [password, setPassword] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  const pendingUsers = users.filter((u) => !u.isActive);

  async function createStaffUser(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, title, role, password }),
    });
    const data = await res.json();
    if (!res.ok) {
      onNotice(data.error || "Unable to create staff account.");
      return;
    }
    setShowAdd(false);
    setName("");
    setEmail("");
    setPassword("");
    onNotice(`Created active staff account for ${data.user.email}.`);
    onRefresh();
  }

  async function updateUser(
    id: string,
    payload: Record<string, unknown>,
    successMsg: string
  ) {
    setBusyId(id);
    try {
      const res = await fetch(`/api/admin/users/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        onNotice(data.error || "Unable to update staff account.");
        return;
      }
      onNotice(successMsg);
      onRefresh();
    } finally {
      setBusyId(null);
    }
  }

  async function deleteUser(u: AdminStaffUserRow) {
    if (!window.confirm(`Remove staff account for ${u.name} (${u.email})?`)) return;
    const res = await fetch(`/api/admin/users/${u.id}`, { method: "DELETE" });
    const data = await res.json();
    if (!res.ok) {
      onNotice(data.error || "Unable to remove staff account.");
      return;
    }
    onNotice(`Removed ${u.email}.`);
    onRefresh();
  }

  return (
    <div className="space-y-4 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-3 border border-[#E5DAC9] bg-[#FAF6EE] p-4">
        <div>
          <h2 className="font-editorial text-2xl font-semibold text-[#161412]">
            Staff &amp; CMS Accounts ({users.length})
          </h2>
          <p className="text-[#59524C]">
            Approve new sign-up requests, assign CMS roles, deactivate access, or send password reset emails.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowAdd((p) => !p)}
          className="inline-flex items-center gap-1 bg-[#D96B16] px-4 py-2 font-semibold text-white uppercase"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Add Staff Account</span>
        </button>
      </div>

      {pendingUsers.length > 0 && (
        <div className="border border-[#D96B16] bg-[#FAF6EE] p-4">
          <p className="font-semibold text-[#B4520B] uppercase">
            {pendingUsers.length} Pending Sign-Up Request
            {pendingUsers.length === 1 ? "" : "s"} Awaiting Approval
          </p>
          <div className="mt-3 space-y-2">
            {pendingUsers.map((u) => (
              <div
                key={u.id}
                className="flex flex-wrap items-center justify-between gap-3 border border-[#E5DAC9] bg-white p-3"
              >
                <div>
                  <p className="font-semibold text-[#161412]">
                    {u.name} ({u.email})
                  </p>
                  <p className="text-[#59524C]">
                    {u.title || "Staff Member"} · Requested {u.role}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={busyId === u.id}
                  onClick={() =>
                    void updateUser(
                      u.id,
                      { isActive: true },
                      `Approved and activated ${u.email}.`
                    )
                  }
                  className="inline-flex items-center gap-1 bg-emerald-700 px-3 py-1.5 font-semibold text-white uppercase hover:bg-emerald-800"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>Approve &amp; Activate</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {showAdd && (
        <form
          onSubmit={createStaffUser}
          className="space-y-3 border border-[#D96B16] bg-[#FAF6EE] p-4"
        >
          <p className="font-editorial text-xl font-semibold text-[#161412]">
            Create Active Staff Member
          </p>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Full Name"
              className="border border-[#E5DAC9] bg-white px-2.5 py-1.5"
            />
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="staff@roamingafricansafaris.co.zw"
              className="border border-[#E5DAC9] bg-white px-2.5 py-1.5"
            />
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Job Title"
              className="border border-[#E5DAC9] bg-white px-2.5 py-1.5"
            />
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="border border-[#E5DAC9] bg-white px-2.5 py-1.5"
            >
              {STAFF_ROLES.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
            <input
              required
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Min 8 chars + letter + digit"
              className="border border-[#E5DAC9] bg-white px-2.5 py-1.5"
            />
          </div>
          <button
            type="submit"
            className="bg-[#161412] px-4 py-2 font-semibold text-white uppercase"
          >
            Create Account
          </button>
        </form>
      )}

      <div className="space-y-2">
        {users.map((u) => {
          const isSelf = u.id === currentUserId;
          return (
            <div
              key={u.id}
              className="flex flex-wrap items-center justify-between gap-3 border border-[#E5DAC9] bg-[#FAF6EE] p-4"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-semibold text-[#161412]">
                    {u.name}
                  </span>
                  <span
                    className={`px-2 py-0.5 text-[10px] font-semibold uppercase ${
                      u.isActive
                        ? "bg-emerald-900/10 text-emerald-900"
                        : "bg-amber-100 text-amber-900"
                    }`}
                  >
                    {u.isActive ? "ACTIVE" : "PENDING APPROVAL"}
                  </span>
                  {isSelf && (
                    <span className="bg-[#161412] px-2 py-0.5 text-[10px] font-semibold text-[#EA7D19] uppercase">
                      YOU
                    </span>
                  )}
                </div>
                <p className="text-[#59524C]">
                  {u.email}
                  {u.title ? ` · ${u.title}` : ""}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  aria-label={`Role for ${u.name}`}
                  value={u.role}
                  disabled={isSelf || busyId === u.id}
                  onChange={(e) =>
                    void updateUser(
                      u.id,
                      { role: e.target.value },
                      `Updated ${u.name}'s role to ${e.target.value}.`
                    )
                  }
                  className="border border-[#E5DAC9] bg-white px-2 py-1 font-semibold disabled:opacity-60"
                >
                  {STAFF_ROLES.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>

                {!isSelf && (
                  <button
                    type="button"
                    disabled={busyId === u.id}
                    onClick={() =>
                      void updateUser(
                        u.id,
                        { isActive: !u.isActive },
                        u.isActive
                          ? `Deactivated ${u.email}.`
                          : `Activated ${u.email}.`
                      )
                    }
                    className="inline-flex items-center gap-1 border border-[#161412] bg-white px-2.5 py-1 font-semibold uppercase"
                  >
                    {u.isActive ? (
                      <>
                        <UserX className="h-3.5 w-3.5" />
                        <span>Deactivate</span>
                      </>
                    ) : (
                      <>
                        <UserCheck className="h-3.5 w-3.5 text-emerald-700" />
                        <span>Activate</span>
                      </>
                    )}
                  </button>
                )}

                <button
                  type="button"
                  disabled={busyId === u.id}
                  onClick={() =>
                    void updateUser(
                      u.id,
                      { action: "SEND_RESET_EMAIL" },
                      `Password reset link emailed to ${u.email}.`
                    )
                  }
                  className="inline-flex items-center gap-1 border border-[#D96B16] bg-white px-2.5 py-1 font-semibold text-[#B4520B] uppercase"
                >
                  <KeyRound className="h-3.5 w-3.5" />
                  <span>Reset Link</span>
                </button>

                {!isSelf && (
                  <button
                    type="button"
                    onClick={() => void deleteUser(u)}
                    aria-label={`Delete ${u.name}`}
                    className="text-red-700 hover:text-red-900"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
