"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Lock, Loader2 } from "lucide-react";
import { BrandMark } from "@/components/ui/BrandMark";
import { TurnstileWidget } from "@/components/security/TurnstileWidget";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  const [turnstileResetKey, setTurnstileResetKey] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!turnstileToken) {
      setError("Please complete the security verification check before signing in.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, turnstileToken }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Sign-in failed.");
        setTurnstileResetKey((k) => k + 1);
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setError("Network error during login.");
      setTurnstileResetKey((k) => k + 1);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#161412] px-4 py-12">
      <div className="w-full max-w-md border border-[#EA7D19]/60 bg-[#FAF6EE] p-8">
        <div className="mb-5">
          <BrandMark variant="light" size="md" />
        </div>
        <div className="flex items-center gap-2 text-xs font-semibold tracking-[0.22em] text-[#B4520B] uppercase">
          <Lock className="h-4 w-4" />
          <span>Operations CMS</span>
        </div>
        <h1 className="mt-2 font-editorial text-3xl font-semibold text-[#161412]">
          Staff Sign-In
        </h1>
        <p className="mt-1 text-xs text-[#59524C]">
          Authorised Victoria Falls specialists, editors, booking staff, and finance
          administrators only.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#161412] uppercase">
              Staff Email
            </label>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@roamingafricansafaris.co.zw"
              className="mt-1.5 w-full border border-[#EA7D19] bg-white px-3 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#161412] uppercase">
              Password
            </label>
            <input
              required
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1.5 w-full border border-[#EA7D19] bg-white px-3 py-2.5 text-sm"
            />
          </div>
          <TurnstileWidget
            action="admin_login"
            onToken={setTurnstileToken}
            resetKey={turnstileResetKey}
          />
          {error && <p className="text-xs text-red-700">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="inline-flex w-full items-center justify-center gap-2 bg-[#161412] px-5 py-3 text-xs font-semibold tracking-wider text-[#F3ECE0] uppercase hover:bg-[#0F0D0C] disabled:opacity-50"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            <span>Sign In to Operations Console</span>
          </button>
        </form>

        <div className="mt-6 border-t border-[#E5DAC9] pt-4 text-center text-xs text-[#59524C]">
          <Link href="/" className="underline underline-offset-4 hover:text-[#161412]">
            ← Return to Public Website
          </Link>
        </div>
      </div>
    </div>
  );
}
