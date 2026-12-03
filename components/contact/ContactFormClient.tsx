"use client";

import { useState } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";
import { TurnstileWidget } from "@/components/security/TurnstileWidget";

export function ContactFormClient() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [consent, setConsent] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  const [turnstileResetKey, setTurnstileResetKey] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [referenceCode, setReferenceCode] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!turnstileToken) {
      setError("Please complete the security verification check before sending.");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          email,
          phone,
          message,
          contactChannel: "WEB",
          leadSource: "CONTACT_PAGE",
          marketingConsent: consent,
          turnstileToken,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to submit message.");
        setTurnstileResetKey((k) => k + 1);
        return;
      }
      setReferenceCode(data.referenceCode);
    } catch {
      setError("Network error submitting your message.");
      setTurnstileResetKey((k) => k + 1);
    } finally {
      setSubmitting(false);
    }
  }

  if (referenceCode) {
    return (
      <div className="border border-[#161412] bg-[#FAF6EE] p-8">
        <p className="inline-flex items-center gap-2 font-editorial text-2xl font-semibold text-[#161412]">
          <CheckCircle2 className="h-5 w-5" />
          Message Received ({referenceCode})
        </p>
        <p className="mt-2 text-sm text-[#59524C]">
          Thank you, {fullName}. Our Victoria Falls desk has logged your enquiry and
          will reply to <strong>{email}</strong>.
        </p>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 border border-[#E5DAC9] bg-[#FAF6EE] p-6 sm:p-8"
    >
      <h2 className="font-editorial text-3xl font-semibold text-[#161412]">
        Send a Message to Victoria Falls
      </h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-semibold text-[#161412] uppercase">
            Full Name *
          </label>
          <input
            required
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="mt-1.5 w-full border border-[#EA7D19] bg-white px-3 py-2.5 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#161412] uppercase">
            Email Address *
          </label>
          <input
            required
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1.5 w-full border border-[#EA7D19] bg-white px-3 py-2.5 text-sm"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-[#161412] uppercase">
          Phone or WhatsApp
        </label>
        <input
          type="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="+263 ..."
          className="mt-1.5 w-full border border-[#EA7D19] bg-white px-3 py-2.5 text-sm"
        />
      </div>

      <div>
        <label className="block text-xs font-semibold text-[#161412] uppercase">
          How Can We Help? *
        </label>
        <textarea
          required
          rows={4}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Tell us your travel dates, preferred activities, or questions..."
          className="mt-1.5 w-full border border-[#EA7D19] bg-white px-3 py-2.5 text-sm"
        />
      </div>

      <label className="flex items-start gap-2 text-xs text-[#59524C]">
        <input
          type="checkbox"
          checked={consent}
          onChange={(e) => setConsent(e.target.checked)}
          className="mt-0.5 h-4 w-4 accent-[#161412]"
        />
        <span>
          I agree to receive occasional seasonal travel updates (transactional replies
          about your enquiry are always sent regardless).
        </span>
      </label>

      <TurnstileWidget
        action="contact_enquiry"
        onToken={setTurnstileToken}
        resetKey={turnstileResetKey}
      />

      {error && <p className="text-sm text-red-700">{error}</p>}

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex items-center gap-2 bg-[#161412] px-6 py-3 text-xs font-semibold tracking-wider text-[#F3ECE0] uppercase hover:bg-[#0F0D0C] disabled:opacity-60"
      >
        {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
        <span>Send Enquiry</span>
      </button>
    </form>
  );
}
