"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Eye, EyeOff, KeyRound, Loader2 } from "lucide-react";
import { BrandMark } from "@/components/ui/BrandMark";

function ResetPasswordInner() {
  const searchParams = useSearchParams();
  const initialToken = searchParams.get("token") || "";

  const [token, setToken] = useState(initialToken);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    setLoading(true);
    setError(null);
    setSuccess(null);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password, confirmPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to reset password.");
        return;
      }
      setSuccess(data.message || "Password updated successfully.");
    } catch {
      setError("Network error while resetting password.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="w-full max-w-md border border-[#EA7D19]/60 bg-[#FAF6EE] p-8">
      <div className="mb-5">
        <BrandMark variant="light" size="md" />
      </div>
      <div className="flex items-center gap-2 text-xs font-semibold tracking-[0.22em] text-[#B4520B] uppercase">
        <KeyRound className="h-4 w-4" />
        <span>CMS Password Reset</span>
      </div>
      <h1 className="mt-2 font-editorial text-3xl font-semibold text-[#161412]">
        Set New Password
      </h1>
      <p className="mt-1 text-xs text-[#59524C]">
        Choose a strong password with at least 8 characters including a letter and a number.
      </p>

      {success ? (
        <div className="mt-6 space-y-4 border border-emerald-700/30 bg-white p-5 text-xs">
          <div className="flex items-center gap-2 font-semibold text-emerald-900">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{success}</span>
          </div>
          <Link
            href="/admin/login"
            className="inline-block w-full bg-[#161412] px-5 py-3 text-center font-semibold tracking-wider text-[#F3ECE0] uppercase hover:bg-[#D96B16]"
          >
            Proceed to Staff Sign-In →
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-6 space-y-4 text-xs">
          {!initialToken && (
            <div>
              <label className="block font-semibold text-[#161412] uppercase">
                Reset Token
              </label>
              <input
                required
                value={token}
                onChange={(e) => setToken(e.target.value)}
                placeholder="Paste reset token"
                className="mt-1.5 w-full border border-[#EA7D19] bg-white px-3 py-2.5 text-sm"
              />
            </div>
          )}

          <div>
            <label className="block font-semibold text-[#161412] uppercase">
              New Password
            </label>
            <div className="relative mt-1.5">
              <input
                required
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full border border-[#EA7D19] bg-white py-2.5 pl-3 pr-10 text-sm"
              />
              <button
                type="button"
                onClick={() => setShowPassword((p) => !p)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#59524C]"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div>
            <label className="block font-semibold text-[#161412] uppercase">
              Confirm New Password
            </label>
            <input
              required
              type={showPassword ? "text" : "password"}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="mt-1.5 w-full border border-[#EA7D19] bg-white px-3 py-2.5 text-sm"
            />
          </div>

          {error && (
            <p className="border border-red-300 bg-red-50 px-3 py-2 text-red-800">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="inline-flex w-full items-center justify-center gap-2 bg-[#161412] px-5 py-3 font-semibold tracking-wider text-[#F3ECE0] uppercase hover:bg-[#0F0D0C] disabled:opacity-50"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            <span>Reset Password</span>
          </button>
        </form>
      )}

      <div className="mt-6 border-t border-[#E5DAC9] pt-4 text-center text-xs text-[#59524C]">
        <Link href="/admin/login" className="underline underline-offset-4 hover:text-[#161412]">
          ← Back to Staff Sign-In
        </Link>
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#161412] px-4 py-12">
      <Suspense
        fallback={
          <div className="border border-[#EA7D19]/60 bg-[#FAF6EE] p-8 text-sm">
            Loading password reset form...
          </div>
        }
      >
        <ResetPasswordInner />
      </Suspense>
    </div>
  );
}
