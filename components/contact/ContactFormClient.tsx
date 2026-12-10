"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Loader2,
  Mail,
  MessageSquare,
  Phone,
  RotateCcw,
} from "lucide-react";
import { BRAND, buildWhatsAppUrlWithNumber } from "@/lib/brand";
import { TurnstileWidget } from "@/components/security/TurnstileWidget";

export type ContactTopic =
  | "NEW_SAFARI"
  | "ACCOMMODATION"
  | "EXPERIENCES"
  | "EXISTING_BOOKING"
  | "GROUP_SPECIAL"
  | "GENERAL";

export type ContactBrandInfo = {
  displayName: string;
  location: string;
  email: string;
  phones: readonly string[];
  whatsappNumberE164: string;
  supportHours: string;
};

type ReplyChannel = "EMAIL" | "WHATSAPP" | "PHONE";

const TOPIC_OPTIONS: Array<{
  id: ContactTopic;
  label: string;
  placeholder: string;
}> = [
  {
    id: "NEW_SAFARI",
    label: "Plan a New Safari",
    placeholder:
      "Share your dream itinerary—dates or month, places you want to see (Victoria Falls, Zambezi, Chobe), and pace...",
  },
  {
    id: "ACCOMMODATION",
    label: "Accommodations",
    placeholder:
      "Tell us your preferred hotels or safari lodges, room configuration, budget level, and check-in dates...",
  },
  {
    id: "EXPERIENCES",
    label: "Experiences",
    placeholder:
      "Let us know which Air, Land & Water activities interest you (helicopter flights, sunset cruise, rafting, Chobe day trip)...",
  },
  {
    id: "EXISTING_BOOKING",
    label: "Existing Booking / Quote",
    placeholder:
      "Tell us how we can help with your quote, date changes, transfers, or payment link...",
  },
  {
    id: "GROUP_SPECIAL",
    label: "Group / Honeymoon",
    placeholder:
      "Share details about your honeymoon, family gathering, or private group trip so we can tailor exclusive arrangements...",
  },
  {
    id: "GENERAL",
    label: "General Question",
    placeholder:
      "Ask anything about seasons, park fees, cross-border logistics, visas, or Victoria Falls travel...",
  },
];

const REPLY_CHANNELS: Array<{
  id: ReplyChannel;
  label: string;
  apiChannel: "EMAIL" | "WHATSAPP" | "WEB";
}> = [
  { id: "EMAIL", label: "Email", apiChannel: "EMAIL" },
  { id: "WHATSAPP", label: "WhatsApp", apiChannel: "WHATSAPP" },
  { id: "PHONE", label: "Phone Call", apiChannel: "WEB" },
];

export function ContactFormClient({
  selectedTopic: controlledTopic,
  onTopicChange,
  brand = BRAND,
}: {
  selectedTopic?: ContactTopic;
  onTopicChange?: (topic: ContactTopic) => void;
  brand?: ContactBrandInfo;
}) {
  const [internalTopic, setInternalTopic] = useState<ContactTopic>("NEW_SAFARI");
  const activeTopic = controlledTopic ?? internalTopic;

  function handleSelectTopic(topic: ContactTopic) {
    if (onTopicChange) {
      onTopicChange(topic);
    } else {
      setInternalTopic(topic);
    }
  }

  const [replyChannel, setReplyChannel] = useState<ReplyChannel>("EMAIL");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [preferredMonth, setPreferredMonth] = useState("");
  const [adultsCount, setAdultsCount] = useState(2);
  const [childrenCount, setChildrenCount] = useState(0);
  const [bookingRef, setBookingRef] = useState("");
  const [message, setMessage] = useState("");
  const [consent, setConsent] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  const [turnstileResetKey, setTurnstileResetKey] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [confirmation, setConfirmation] = useState<{
    referenceCode: string;
    resumeUrl?: string;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const activeTopicMeta =
    TOPIC_OPTIONS.find((item) => item.id === activeTopic) || TOPIC_OPTIONS[0];

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!turnstileToken) {
      setError("Please complete the security verification check before sending.");
      return;
    }
    setSubmitting(true);
    setError(null);

    const selectedChannel =
      REPLY_CHANNELS.find((c) => c.id === replyChannel) || REPLY_CHANNELS[0];
    const trimmedPhone = phone.trim();
    const trimmedRef = bookingRef.trim();
    const trimmedMonth = preferredMonth.trim();

    const contextLines = [
      `[Enquiry Topic: ${activeTopicMeta.label}]`,
      `[Preferred Reply: ${selectedChannel.label}]`,
      activeTopic === "EXISTING_BOOKING" && trimmedRef
        ? `[Existing Reference: ${trimmedRef}]`
        : null,
    ]
      .filter(Boolean)
      .join(" ");

    const composedMessage = `${contextLines}\n\n${message.trim()}`;

    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          email,
          phone: trimmedPhone || undefined,
          whatsapp:
            replyChannel === "WHATSAPP" && trimmedPhone
              ? trimmedPhone
              : undefined,
          contactChannel: selectedChannel.apiChannel,
          leadSource: `CONTACT_PAGE_${activeTopic}`,
          preferredStyle: activeTopicMeta.label,
          preferredMonth: trimmedMonth || undefined,
          adultsCount,
          childrenCount,
          message: composedMessage,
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
      setConfirmation({
        referenceCode: data.referenceCode,
        resumeUrl: typeof data.resumeUrl === "string" ? data.resumeUrl : undefined,
      });
    } catch {
      setError("Network error submitting your message.");
      setTurnstileResetKey((k) => k + 1);
    } finally {
      setSubmitting(false);
    }
  }

  function handleResetForm() {
    setConfirmation(null);
    setMessage("");
    setBookingRef("");
    setError(null);
    setTurnstileToken(null);
    setTurnstileResetKey((k) => k + 1);
  }

  if (confirmation) {
    const waFollowupUrl = buildWhatsAppUrlWithNumber(
      `Hello ${brand.displayName}, I just submitted an enquiry (${confirmation.referenceCode}) regarding "${activeTopicMeta.label}". My name is ${fullName}.`,
      brand.whatsappNumberE164
    );

    return (
      <div className="space-y-6 border border-[#161412] bg-[#FAF6EE] p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E5DAC9] pb-5">
          <div>
            <p className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.2em] text-[#B4520B] uppercase">
              <CheckCircle2 className="h-4 w-4" />
              Enquiry Logged With Victoria Falls Desk
            </p>
            <h3 className="mt-2 font-editorial text-3xl font-semibold text-[#161412]">
              Thank you, {fullName}
            </h3>
            <p className="mt-1 text-sm text-[#59524C]">
              Topic: <strong className="text-[#161412]">{activeTopicMeta.label}</strong>{" "}
              · Reply preference:{" "}
              <strong className="text-[#161412]">
                {REPLY_CHANNELS.find((c) => c.id === replyChannel)?.label}
              </strong>
            </p>
          </div>
          <span className="border border-[#161412] bg-[#161412] px-3.5 py-2 text-xs font-semibold tracking-wider text-[#FAF6EE] uppercase">
            Ref: {confirmation.referenceCode}
          </span>
        </div>

        <div className="space-y-3 border border-[#E5DAC9] bg-white p-5">
          <p className="text-xs font-semibold tracking-[0.18em] text-[#B4520B] uppercase">
            What Happens Next
          </p>
          <ol className="space-y-2.5 text-sm text-[#231F1C]">
            <li className="flex items-start gap-2.5">
              <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center bg-[#F3ECE0] text-xs font-bold text-[#161412]">
                1
              </span>
              <span>
                A confirmation email has been sent to{" "}
                <strong>{email}</strong> with your reference{" "}
                <strong>{confirmation.referenceCode}</strong>.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center bg-[#F3ECE0] text-xs font-bold text-[#161412]">
                2
              </span>
              <span>
                Our Victoria Falls travel specialists are reviewing your request
                and checking live local availability (typical email turnaround
                is 2–4 hours during {brand.supportHours}).
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center bg-[#F3ECE0] text-xs font-bold text-[#161412]">
                3
              </span>
              <span>
                You will receive a tailored itinerary or direct answer—and if
                you want faster back-and-forth, jump straight onto WhatsApp with
                your reference below.
              </span>
            </li>
          </ol>
        </div>

        <div className="flex flex-wrap gap-3">
          <a
            href={waFollowupUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 bg-[#161412] px-5 py-3 text-xs font-semibold tracking-wider text-[#FAF6EE] uppercase hover:bg-[#0F0D0C]"
          >
            <MessageSquare className="h-4 w-4 text-[#EA7D19]" />
            <span>Continue on WhatsApp</span>
          </a>
          <Link
            href={confirmation.resumeUrl || "/plan-my-safari"}
            className="inline-flex items-center gap-2 border border-[#161412] bg-white px-5 py-3 text-xs font-semibold tracking-wider text-[#161412] uppercase hover:border-[#D96B16] hover:text-[#B4520B]"
          >
            <span>Continue in Full Safari Planner</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <button
            type="button"
            onClick={handleResetForm}
            className="inline-flex items-center gap-1.5 border border-[#E5DAC9] px-4 py-3 text-xs font-medium text-[#59524C] hover:border-[#161412] hover:text-[#161412]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Send Another Message</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-5 border border-[#E5DAC9] bg-[#FAF6EE] p-6 sm:p-8"
    >
      <div>
        <p className="text-xs font-semibold tracking-[0.2em] text-[#B4520B] uppercase">
          Step 1 of Your Journey
        </p>
        <h2 className="mt-1 font-editorial text-3xl font-semibold text-[#161412]">
          Send a Message to Victoria Falls
        </h2>
        <p className="mt-1 text-sm text-[#59524C]">
          Pick a topic so your enquiry routes straight to the right local
          specialist.
        </p>
      </div>

      {/* Topic Pills */}
      <div>
        <span className="block text-xs font-semibold text-[#161412] uppercase">
          What Can We Help You With?
        </span>
        <div className="mt-2 flex flex-wrap gap-2">
          {TOPIC_OPTIONS.map((topic) => {
            const selected = activeTopic === topic.id;
            return (
              <button
                key={topic.id}
                type="button"
                onClick={() => handleSelectTopic(topic.id)}
                className={`border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  selected
                    ? "border-[#161412] bg-[#161412] text-[#FAF6EE]"
                    : "border-[#E5DAC9] bg-white text-[#231F1C] hover:border-[#D96B16]"
                }`}
              >
                {topic.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Preferred Reply Channel */}
      <div>
        <span className="block text-xs font-semibold text-[#161412] uppercase">
          Preferred Reply Channel
        </span>
        <div className="mt-2 grid grid-cols-3 gap-2">
          {REPLY_CHANNELS.map((channel) => {
            const active = replyChannel === channel.id;
            const Icon =
              channel.id === "EMAIL"
                ? Mail
                : channel.id === "WHATSAPP"
                  ? MessageSquare
                  : Phone;
            return (
              <button
                key={channel.id}
                type="button"
                onClick={() => setReplyChannel(channel.id)}
                className={`inline-flex items-center justify-center gap-1.5 border px-3 py-2 text-xs font-semibold transition-colors ${
                  active
                    ? "border-[#D96B16] bg-[#FFF8F1] text-[#B4520B]"
                    : "border-[#E5DAC9] bg-white text-[#59524C] hover:border-[#161412]"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{channel.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="contact-full-name"
            className="block text-xs font-semibold text-[#161412] uppercase"
          >
            Full Name *
          </label>
          <input
            id="contact-full-name"
            required
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="mt-1.5 w-full border border-[#EA7D19] bg-white px-3 py-2.5 text-sm text-[#161412]"
          />
        </div>
        <div>
          <label
            htmlFor="contact-email"
            className="block text-xs font-semibold text-[#161412] uppercase"
          >
            Email Address *
          </label>
          <input
            id="contact-email"
            required
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1.5 w-full border border-[#EA7D19] bg-white px-3 py-2.5 text-sm text-[#161412]"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="contact-phone"
            className="block text-xs font-semibold text-[#161412] uppercase"
          >
            {replyChannel === "WHATSAPP"
              ? "WhatsApp Number (Recommended)"
              : replyChannel === "PHONE"
                ? "Phone Number (Recommended)"
                : "Phone or WhatsApp (Optional)"}
          </label>
          <input
            id="contact-phone"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+263 ..."
            className="mt-1.5 w-full border border-[#EA7D19] bg-white px-3 py-2.5 text-sm text-[#161412]"
          />
        </div>

        <div>
          <label
            htmlFor="contact-month"
            className="block text-xs font-semibold text-[#161412] uppercase"
          >
            Approximate Travel Window
          </label>
          <input
            id="contact-month"
            type="text"
            value={preferredMonth}
            onChange={(e) => setPreferredMonth(e.target.value)}
            placeholder="e.g. August 2026 or Flexible"
            className="mt-1.5 w-full border border-[#E5DAC9] bg-white px-3 py-2.5 text-sm text-[#161412] focus:border-[#EA7D19]"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="contact-adults"
            className="block text-xs font-semibold text-[#161412] uppercase"
          >
            Adults
          </label>
          <input
            id="contact-adults"
            type="number"
            min={1}
            max={50}
            value={adultsCount}
            onChange={(e) =>
              setAdultsCount(
                Math.max(1, Math.min(50, Number(e.target.value) || 1))
              )
            }
            className="mt-1.5 w-full border border-[#E5DAC9] bg-white px-3 py-2.5 text-sm text-[#161412] focus:border-[#EA7D19]"
          />
        </div>
        <div>
          <label
            htmlFor="contact-children"
            className="block text-xs font-semibold text-[#161412] uppercase"
          >
            Children (Under 18)
          </label>
          <input
            id="contact-children"
            type="number"
            min={0}
            max={30}
            value={childrenCount}
            onChange={(e) =>
              setChildrenCount(
                Math.max(0, Math.min(30, Number(e.target.value) || 0))
              )
            }
            className="mt-1.5 w-full border border-[#E5DAC9] bg-white px-3 py-2.5 text-sm text-[#161412] focus:border-[#EA7D19]"
          />
        </div>
      </div>

      {activeTopic === "EXISTING_BOOKING" && (
        <div>
          <label
            htmlFor="contact-booking-ref"
            className="block text-xs font-semibold text-[#161412] uppercase"
          >
            Booking or Quote Reference (If Known)
          </label>
          <input
            id="contact-booking-ref"
            type="text"
            value={bookingRef}
            onChange={(e) => setBookingRef(e.target.value)}
            placeholder="e.g. RAS-E-... or RAS-Q-..."
            className="mt-1.5 w-full border border-[#E5DAC9] bg-white px-3 py-2.5 text-sm text-[#161412] focus:border-[#EA7D19]"
          />
        </div>
      )}

      <div>
        <label
          htmlFor="contact-message"
          className="block text-xs font-semibold text-[#161412] uppercase"
        >
          How Can We Help? *
        </label>
        <textarea
          id="contact-message"
          required
          rows={4}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder={activeTopicMeta.placeholder}
          className="mt-1.5 w-full border border-[#EA7D19] bg-white px-3 py-2.5 text-sm text-[#161412]"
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
          I agree to receive occasional seasonal travel updates (transactional
          replies about your enquiry are always sent regardless).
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
        className="inline-flex items-center gap-2 bg-[#161412] px-6 py-3.5 text-xs font-semibold tracking-wider text-[#F3ECE0] uppercase hover:bg-[#0F0D0C] disabled:opacity-60"
      >
        {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
        <span>Send Enquiry to Victoria Falls</span>
      </button>
    </form>
  );
}
