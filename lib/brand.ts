export const BRAND_COLORS = {
  orange: "#D96B16",
  orangeVibrant: "#EA7D19",
  orangeDark: "#B4520B",
  obsidian: "#161412",
  obsidianDeep: "#0F0D0C",
  charcoal: "#231F1C",
  ivory: "#FAF6EE",
  canvas: "#F3ECE0",
  acorn: "#7A542E",
  sandBorder: "#E5DAC9",
  muted: "#59524C",
} as const;

export const BRAND = {
  displayName: "Roaming Africa Safaris",
  registeredTradingName: "Roaming African Safaris",
  motto: "Roam Free. Discover Africa.",
  tagline: "From the first dream to the final footprint.",
  subTagline: "Air, Land & Water adventures crafted from Victoria Falls, Zimbabwe.",
  logoPath: "/images/logo/roamingAfricaLogo.jpeg",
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

export function buildWhatsAppUrlWithNumber(
  message: string,
  customE164?: string
): string {
  const cleaned = (customE164 || "").replace(/[^\d]/g, "");
  const num = cleaned.length >= 6 ? cleaned : BRAND.whatsappNumberE164;
  return `https://wa.me/${num}?text=${encodeURIComponent(message)}`;
}

function normalizeUrlCandidate(raw: string | undefined): URL | null {
  if (!raw) return null;
  const cleaned = raw.trim().replace(/^['"]|['"]$/g, "");
  if (!cleaned || /\s/.test(cleaned)) return null;
  const withScheme = /^https?:\/\//i.test(cleaned)
    ? cleaned
    : `https://${cleaned}`;
  try {
    return new URL(withScheme);
  } catch {
    return null;
  }
}

export function getAppUrlObject(): URL {
  const candidates = [
    process.env.APP_URL,
    process.env.VERCEL_PROJECT_PRODUCTION_URL,
    process.env.VERCEL_URL,
    "http://localhost:3000",
  ];
  for (const candidate of candidates) {
    const parsed = normalizeUrlCandidate(candidate);
    if (parsed) return parsed;
  }
  return new URL("http://localhost:3000");
}

export function getAppUrl(): string {
  return getAppUrlObject().origin;
}
