"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Lock, Loader2 } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Sign-in failed.");
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setError("Network error during login.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#23392B] px-4 py-12">
      <div className="w-full max-w-md border border-[#D0B78B] bg-[#FAF8F3] p-8">
        <div className="flex items-center gap-2 text-xs font-semibold tracking-[0.22em] text-[#967B52] uppercase">
          <Lock className="h-4 w-4" />
          <span>Roaming Africa Safaris · Operations CMS</span>
        </div>
        <h1 className="mt-2 font-editorial text-3xl font-semibold text-[#23392B]">
          Staff Sign-In
        </h1>
        <p className="mt-1 text-xs text-[#5A6058]">
          Authorised Victoria Falls specialists, editors, booking staff, and finance
          administrators only.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#23392B] uppercase">
              Staff Email
            </label>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@roamingafricansafaris.co.zw"
              className="mt-1.5 w-full border border-[#D0B78B] bg-white px-3 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#23392B] uppercase">
              Password
            </label>
            <input
              required
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1.5 w-full border border-[#D0B78B] bg-white px-3 py-2.5 text-sm"
            />
          </div>
          {error && <p className="text-xs text-red-700">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="inline-flex w-full items-center justify-center gap-2 bg-[#23392B] px-5 py-3 text-xs font-semibold tracking-wider text-[#F4F0E7] uppercase hover:bg-[#18281E] disabled:opacity-50"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            <span>Sign In to Operations Console</span>
          </button>
        </form>

        <div className="mt-6 border-t border-[#E3DACB] pt-4 text-center text-xs text-[#5A6058]">
          <Link href="/" className="underline underline-offset-4 hover:text-[#23392B]">
            ← Return to Public Website
          </Link>
        </div>
      </div>
    </div>
  );
}
