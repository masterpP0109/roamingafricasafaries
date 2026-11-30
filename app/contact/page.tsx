import type { Metadata } from "next";
import { Mail, MapPin, MessageSquare, Phone } from "lucide-react";
import { BRAND, buildWhatsAppUrl } from "@/lib/brand";
import { ContactFormClient } from "@/components/contact/ContactFormClient";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Contact Roaming Africa Safaris in Victoria Falls, Zimbabwe by email, phone, WhatsApp, or online enquiry.",
};

export default function ContactPage() {
  const waUrl = buildWhatsAppUrl(
    "Hello Roaming Africa Safaris, I have a question about Victoria Falls experiences."
  );

  return (
    <div className="bg-[#F4F0E7]">
      <section className="border-b border-[#E3DACB] bg-[#23392B] py-16 text-[#F4F0E7]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold tracking-[0.26em] text-[#D0B78B] uppercase">
            Direct Specialist Support
          </p>
          <h1 className="mt-2 font-editorial text-4xl font-semibold sm:text-6xl">
            Speak With Victoria Falls
          </h1>
          <p className="mt-4 max-w-2xl text-base text-[#F4F0E7]/85">
            {BRAND.supportHours}
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-5">
            <div className="border border-[#E3DACB] bg-[#FAF8F3] p-6 space-y-4">
              <div className="flex items-start gap-3">
                <MapPin className="mt-1 h-5 w-5 text-[#967B52]" />
                <div>
                  <p className="text-xs font-semibold tracking-wider text-[#967B52] uppercase">
                    Location
                  </p>
                  <p className="text-sm font-medium text-[#222622]">{BRAND.location}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Mail className="mt-1 h-5 w-5 text-[#967B52]" />
                <div>
                  <p className="text-xs font-semibold tracking-wider text-[#967B52] uppercase">
                    Bookings Email
                  </p>
                  <a
                    href={`mailto:${BRAND.email}`}
                    className="text-sm font-medium text-[#23392B] underline underline-offset-4"
                  >
                    {BRAND.email}
                  </a>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="mt-1 h-5 w-5 text-[#967B52]" />
                <div>
                  <p className="text-xs font-semibold tracking-wider text-[#967B52] uppercase">
                    Telephone &amp; WhatsApp
                  </p>
                  <p className="text-sm font-medium text-[#222622]">
                    {BRAND.phones.join(" · ")}
                  </p>
                </div>
              </div>
            </div>

            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 border border-[#23392B] bg-[#23392B] px-6 py-4 text-xs font-semibold tracking-wider text-[#F4F0E7] uppercase hover:bg-[#18281E]"
            >
              <MessageSquare className="h-4 w-4 text-[#D0B78B]" />
              <span>Open WhatsApp Chat</span>
            </a>
          </div>

          <div className="lg:col-span-7">
            <ContactFormClient />
          </div>
        </div>
      </section>
    </div>
  );
}
