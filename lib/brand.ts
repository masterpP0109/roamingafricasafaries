export const BRAND = {
  displayName: "Roaming Africa Safaris",
  registeredTradingName: "Roaming African Safaris",
  tagline: "From the first dream to the final footprint.",
  subTagline: "Air, Land & Water adventures crafted from Victoria Falls, Zimbabwe.",
  websiteUrl: "https://roamingafricansafaris.co.zw",
  location: "Victoria Falls, Zimbabwe",
  email: "bookings@roamingafricansafaris.co.zw",
  phones: ["+263 71 755 9739", "+263 77 273 2580"] as const,
  whatsappNumberE164: "263717559739",
  whatsappSecondaryE164: "263772732580",
  supportHours: "Daily 07:00 – 19:00 CAT (Central Africa Time)",
} as const;

export function buildWhatsAppUrl(message: string, useSecondary = false): string {
  const num = useSecondary ? BRAND.whatsappSecondaryE164 : BRAND.whatsappNumberE164;
  return `https://wa.me/${num}?text=${encodeURIComponent(message)}`;
}
