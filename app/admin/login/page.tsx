"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  UserPlus,
  X,
} from "lucide-react";
import { BrandMark } from "@/components/ui/BrandMark";
import { TurnstileWidget } from "@/components/security/TurnstileWidget";

function PasswordChecklist({ password }: { password: string }) {
  const rules = [
    { label: "At least 8 characters", met: password.length >= 8 },
    { label: "Contains at least one letter", met: /[A-Za-z]/.test(password) },
    { label: "Contains at least one number", met: /\d/.test(password) },
  ];
  return (
    <ul className="mt-1.5 space-y-1 text-[11px]">
      {rules.map((r) => (
        <li
          key={r.label}
          className={`flex items-center gap-1.5 ${
            r.met ? "text-emerald-800" : "text-[#59524C]"
          }`}
        >
          <CheckCircle2
            className={`h-3 w-3 ${r.met ? "text-emerald-700" : "text-[#C7B9A5]"}`}
          />
          <span>{r.label}</span>
        </li>
      ))}
    </ul>
  );
}

export default function AdminLoginPage() {
  const router = useRouter();

  // Sign-in state
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  const [turnstileResetKey, setTurnstileResetKey] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Sign-Up modal state
  const [signupOpen, setSignupOpen] = useState(false);
  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regTitle, setRegTitle] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regConfirmPassword, setRegConfirmPassword] = useState("");
  const [showRegPassword, setShowRegPassword] = useState(false);
  const [regInviteCode, setRegInviteCode] = useState("");
  const [regToken, setRegToken] = useState<string | null>(null);
  const [regResetKey, setRegResetKey] = useState(0);
  const [regLoading, setRegLoading] = useState(false);
  const [regError, setRegError] = useState<string | null>(null);
  const [regSuccess, setRegSuccess] = useState<string | null>(null);

  // Forgot-password modal state
  const [forgotOpen, setForgotOpen] = useState(false);
  const [forgotMode, setForgotMode] = useState<"REQUEST" | "TOKEN">("REQUEST");
  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotTurnstileToken, setForgotTurnstileToken] = useState<string | null>(null);
  const [forgotTurnstileKey, setForgotTurnstileKey] = useState(0);
  const [forgotLoading, setForgotLoading] = useState(false);
  const [forgotError, setForgotError] = useState<string | null>(null);
  const [forgotSuccess, setForgotSuccess] = useState<string | null>(null);

  // Inline token reset inside modal
  const [resetTokenInput, setResetTokenInput] = useState("");
  const [resetPasswordInput, setResetPasswordInput] = useState("");
  const [resetConfirmInput, setResetConfirmInput] = useState("");
  const [showResetPassword, setShowResetPassword] = useState(false);

  async function handleLoginSubmit(e: React.FormEvent) {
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
        body: JSON.stringify({ email, password, rememberMe, turnstileToken }),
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

  async function handleRegisterSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!regToken) {
      setRegError("Please complete the security verification check before creating an account.");
      return;
    }
    if (regPassword !== regConfirmPassword) {
      setRegError("Passwords do not match.");
      return;
    }
    setRegLoading(true);
    setRegError(null);
    setRegSuccess(null);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: regName,
          email: regEmail,
          title: regTitle || undefined,
          password: regPassword,
          confirmPassword: regConfirmPassword,
          inviteCode: regInviteCode || undefined,
          turnstileToken: regToken,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setRegError(data.error || "Could not create account.");
        setRegResetKey((k) => k + 1);
        return;
      }
      if (data.pendingApproval) {
        setRegSuccess(
          data.message ||
            "Account created! An administrator has been notified to approve and activate your CMS access."
        );
        setRegPassword("");
        setRegConfirmPassword("");
      } else {
        setRegSuccess("Account activated! Entering Operations Console...");
        router.push("/admin");
        router.refresh();
      }
    } catch {
      setRegError("Network error during registration.");
      setRegResetKey((k) => k + 1);
    } finally {
      setRegLoading(false);
    }
  }

  async function handleForgotSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!forgotTurnstileToken) {
      setForgotError("Please complete the security verification check first.");
      return;
    }
    setForgotLoading(true);
    setForgotError(null);
    setForgotSuccess(null);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: forgotEmail,
          turnstileToken: forgotTurnstileToken,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setForgotError(data.error || "Could not send password reset instructions.");
        setForgotTurnstileKey((k) => k + 1);
        return;
      }
      setForgotSuccess(
        data.message ||
          "If a staff account matches that email, password reset instructions have been sent."
      );
    } catch {
      setForgotError("Network error requesting password reset.");
      setForgotTurnstileKey((k) => k + 1);
    } finally {
      setForgotLoading(false);
    }
  }

  async function handleTokenResetSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (resetPasswordInput !== resetConfirmInput) {
      setForgotError("Passwords do not match.");
      return;
    }
    setForgotLoading(true);
    setForgotError(null);
    setForgotSuccess(null);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token: resetTokenInput,
          password: resetPasswordInput,
          confirmPassword: resetConfirmInput,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setForgotError(data.error || "Unable to reset password.");
        return;
      }
      setForgotSuccess(data.message || "Password updated! You can now sign in.");
      setResetTokenInput("");
      setResetPasswordInput("");
      setResetConfirmInput("");
    } catch {
      setForgotError("Network error resetting password.");
    } finally {
      setForgotLoading(false);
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
          Sign in to manage website copy, videos, accommodation rates, and bookings,
          or create a staff account below.
        </p>

        <form onSubmit={handleLoginSubmit} className="mt-6 space-y-4">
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
            <div className="flex items-center justify-between">
              <label className="block text-xs font-semibold text-[#161412] uppercase">
                Password
              </label>
              <button
                type="button"
                onClick={() => {
                  setForgotEmail(email);
                  setForgotError(null);
                  setForgotSuccess(null);
                  setForgotMode("REQUEST");
                  setForgotOpen(true);
                }}
                className="text-[11px] font-semibold text-[#B4520B] underline underline-offset-4 hover:text-[#161412]"
              >
                Forgot password?
              </button>
            </div>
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
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#59524C] hover:text-[#161412]"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <label className="flex items-center gap-2 text-xs text-[#59524C]">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="accent-[#D96B16]"
            />
            <span>Keep me signed in for 30 days</span>
          </label>

          <TurnstileWidget
            action="admin_login"
            onToken={setTurnstileToken}
            resetKey={turnstileResetKey}
          />
          {error && (
            <p className="border border-red-300 bg-red-50 px-3 py-2 text-xs text-red-800">
              {error}
            </p>
          )}
          <button
            type="submit"
            disabled={loading}
            className="inline-flex w-full items-center justify-center gap-2 bg-[#161412] px-5 py-3 text-xs font-semibold tracking-wider text-[#F3ECE0] uppercase hover:bg-[#0F0D0C] disabled:opacity-50"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            <span>Sign In to Operations Console</span>
          </button>
        </form>

        <div className="mt-5 border-t border-[#E5DAC9] pt-4 space-y-3 text-center">
          <button
            type="button"
            onClick={() => {
              setRegError(null);
              setRegSuccess(null);
              setSignupOpen(true);
            }}
            className="inline-flex w-full items-center justify-center gap-2 border border-[#D96B16] bg-white px-4 py-2.5 text-xs font-semibold tracking-wider text-[#B4520B] uppercase transition-colors hover:bg-[#D96B16] hover:text-white"
          >
            <UserPlus className="h-4 w-4" />
            <span>Create Staff Account</span>
          </button>

          <div className="pt-1 text-xs text-[#59524C]">
            <Link href="/" className="underline underline-offset-4 hover:text-[#161412]">
              ← Return to Public Website
            </Link>
          </div>
        </div>
      </div>

      {/* Sign-Up Modal */}
      {signupOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Create CMS Staff Account"
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/75 p-4"
        >
          <div className="my-8 w-full max-w-lg border border-[#EA7D19]/70 bg-[#FAF6EE] p-6 sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.22em] text-[#B4520B] uppercase">
                  <UserPlus className="h-3.5 w-3.5" />
                  <span>Operations CMS Registration</span>
                </p>
                <h2 className="mt-1 font-editorial text-3xl font-semibold text-[#161412]">
                  Create Staff Account
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSignupOpen(false)}
                aria-label="Close sign up modal"
                className="border border-[#E5DAC9] bg-white p-1.5 text-[#161412] hover:border-[#D96B16]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {regSuccess ? (
              <div className="mt-5 space-y-4 border border-emerald-700/30 bg-white p-5 text-xs">
                <p className="font-semibold text-emerald-900">{regSuccess}</p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setSignupOpen(false)}
                    className="bg-[#161412] px-4 py-2 font-semibold text-white uppercase"
                  >
                    Back to Sign In
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleRegisterSubmit} className="mt-5 space-y-3.5 text-xs">
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block font-semibold text-[#161412] uppercase">
                      Full Name
                    </label>
                    <input
                      required
                      value={regName}
                      onChange={(e) => setRegName(e.target.value)}
                      placeholder="Tatenda Moyo"
                      className="mt-1 w-full border border-[#E5DAC9] bg-white px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-[#161412] uppercase">
                      Role / Title
                    </label>
                    <input
                      value={regTitle}
                      onChange={(e) => setRegTitle(e.target.value)}
                      placeholder="Travel Specialist / Editor"
                      className="mt-1 w-full border border-[#E5DAC9] bg-white px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-[#161412] uppercase">
                    Staff Email Address
                  </label>
                  <input
                    required
                    type="email"
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    placeholder="specialist@roamingafricansafaris.co.zw"
                    className="mt-1 w-full border border-[#E5DAC9] bg-white px-3 py-2 text-sm"
                  />
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block font-semibold text-[#161412] uppercase">
                      Password
                    </label>
                    <div className="relative mt-1">
                      <input
                        required
                        type={showRegPassword ? "text" : "password"}
                        value={regPassword}
                        onChange={(e) => setRegPassword(e.target.value)}
                        className="w-full border border-[#E5DAC9] bg-white py-2 pl-3 pr-9 text-sm"
                      />
                      <button
                        type="button"
                        onClick={() => setShowRegPassword((p) => !p)}
                        aria-label={showRegPassword ? "Hide password" : "Show password"}
                        className="absolute right-2 top-1/2 -translate-y-1/2 text-[#59524C]"
                      >
                        {showRegPassword ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className="block font-semibold text-[#161412] uppercase">
                      Confirm Password
                    </label>
                    <input
                      required
                      type={showRegPassword ? "text" : "password"}
                      value={regConfirmPassword}
                      onChange={(e) => setRegConfirmPassword(e.target.value)}
                      className="mt-1 w-full border border-[#E5DAC9] bg-white px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <PasswordChecklist password={regPassword} />

                <div>
                  <label className="block font-semibold text-[#161412] uppercase">
                    Staff Invite Code (Optional)
                  </label>
                  <input
                    value={regInviteCode}
                    onChange={(e) => setRegInviteCode(e.target.value)}
                    placeholder="Leave blank to request administrator approval"
                    className="mt-1 w-full border border-[#E5DAC9] bg-white px-3 py-2 text-sm"
                  />
                </div>

                <TurnstileWidget
                  action="admin_register"
                  onToken={setRegToken}
                  resetKey={regResetKey}
                />

                {regError && (
                  <p className="border border-red-300 bg-red-50 px-3 py-2 text-red-800">
                    {regError}
                  </p>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setSignupOpen(false)}
                    className="text-xs font-semibold text-[#59524C] underline underline-offset-4 hover:text-[#161412]"
                  >
                    Already have an account? Sign In
                  </button>
                  <button
                    type="submit"
                    disabled={regLoading}
                    className="inline-flex items-center gap-2 bg-[#D96B16] px-5 py-2.5 font-semibold text-white uppercase hover:bg-[#B4520B] disabled:opacity-50"
                  >
                    {regLoading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                    <span>Create Account</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Forgot & Reset Password Modal */}
      {forgotOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Reset CMS Password"
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/75 p-4"
        >
          <div className="my-8 w-full max-w-md border border-[#EA7D19]/70 bg-[#FAF6EE] p-6 sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.22em] text-[#B4520B] uppercase">
                  <KeyRound className="h-3.5 w-3.5" />
                  <span>Password Recovery</span>
                </p>
                <h2 className="mt-1 font-editorial text-3xl font-semibold text-[#161412]">
                  Forgot Password
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setForgotOpen(false)}
                aria-label="Close forgot password modal"
                className="border border-[#E5DAC9] bg-white p-1.5 text-[#161412] hover:border-[#D96B16]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 flex gap-2 border-b border-[#E5DAC9] pb-3 text-xs">
              <button
                type="button"
                onClick={() => {
                  setForgotMode("REQUEST");
                  setForgotError(null);
                  setForgotSuccess(null);
                }}
                className={`px-3 py-1.5 font-semibold uppercase ${
                  forgotMode === "REQUEST"
                    ? "bg-[#161412] text-white"
                    : "border border-[#E5DAC9] bg-white text-[#161412]"
                }`}
              >
                Send Reset Email
              </button>
              <button
                type="button"
                onClick={() => {
                  setForgotMode("TOKEN");
                  setForgotError(null);
                  setForgotSuccess(null);
                }}
                className={`px-3 py-1.5 font-semibold uppercase ${
                  forgotMode === "TOKEN"
                    ? "bg-[#D96B16] text-white"
                    : "border border-[#E5DAC9] bg-white text-[#161412]"
                }`}
              >
                Enter Reset Token
              </button>
            </div>

            {forgotSuccess && (
              <div className="mt-4 border border-emerald-700/30 bg-white p-3.5 text-xs font-medium text-emerald-900">
                {forgotSuccess}
              </div>
            )}
            {forgotError && (
              <p className="mt-4 border border-red-300 bg-red-50 px-3 py-2 text-xs text-red-800">
                {forgotError}
              </p>
            )}

            {forgotMode === "REQUEST" ? (
              <form onSubmit={handleForgotSubmit} className="mt-4 space-y-4 text-xs">
                <div>
                  <label className="block font-semibold text-[#161412] uppercase">
                    Staff Email Address
                  </label>
                  <input
                    required
                    type="email"
                    value={forgotEmail}
                    onChange={(e) => setForgotEmail(e.target.value)}
                    placeholder="staff@roamingafricansafaris.co.zw"
                    className="mt-1 w-full border border-[#E5DAC9] bg-white px-3 py-2 text-sm"
                  />
                </div>
                <TurnstileWidget
                  action="admin_forgot_password"
                  onToken={setForgotTurnstileToken}
                  resetKey={forgotTurnstileKey}
                />
                <button
                  type="submit"
                  disabled={forgotLoading}
                  className="inline-flex w-full items-center justify-center gap-2 bg-[#161412] px-5 py-2.5 font-semibold text-white uppercase disabled:opacity-50"
                >
                  {forgotLoading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  <span>Send Reset Link</span>
                </button>
              </form>
            ) : (
              <form onSubmit={handleTokenResetSubmit} className="mt-4 space-y-3 text-xs">
                <div>
                  <label className="block font-semibold text-[#161412] uppercase">
                    Reset Token
                  </label>
                  <input
                    required
                    value={resetTokenInput}
                    onChange={(e) => setResetTokenInput(e.target.value)}
                    placeholder="Paste token from reset email"
                    className="mt-1 w-full border border-[#E5DAC9] bg-white px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#161412] uppercase">
                    New Password
                  </label>
                  <div className="relative mt-1">
                    <input
                      required
                      type={showResetPassword ? "text" : "password"}
                      value={resetPasswordInput}
                      onChange={(e) => setResetPasswordInput(e.target.value)}
                      className="w-full border border-[#E5DAC9] bg-white py-2 pl-3 pr-9 text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => setShowResetPassword((p) => !p)}
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-[#59524C]"
                      aria-label={showResetPassword ? "Hide password" : "Show password"}
                    >
                      {showResetPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                  <PasswordChecklist password={resetPasswordInput} />
                </div>
                <div>
                  <label className="block font-semibold text-[#161412] uppercase">
                    Confirm New Password
                  </label>
                  <input
                    required
                    type={showResetPassword ? "text" : "password"}
                    value={resetConfirmInput}
                    onChange={(e) => setResetConfirmInput(e.target.value)}
                    className="mt-1 w-full border border-[#E5DAC9] bg-white px-3 py-2 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  disabled={forgotLoading}
                  className="inline-flex w-full items-center justify-center gap-2 bg-[#D96B16] px-5 py-2.5 font-semibold text-white uppercase hover:bg-[#B4520B] disabled:opacity-50"
                >
                  {forgotLoading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  <span>Update Password</span>
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
