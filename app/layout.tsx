import type { Metadata } from "next";
import { Suspense } from "react";
import { Cormorant_Garamond, Inter } from "next/font/google";
import "./globals.css";
import { SavedProvider } from "@/components/saved/SavedProvider";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteMediaProvider } from "@/components/site-cms/SiteMediaProvider";
import { BRAND, getAppUrl, getAppUrlObject } from "@/lib/brand";
import { getSiteCmsConfig } from "@/lib/site-cms";
import {
  buildVersionedSocialImageUrl,
  getGlobalSeoSocialConfig,
  truncateForSocial,
} from "@/lib/seo";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-serif",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const cfg = await getGlobalSeoSocialConfig();
  const baseUrl = getAppUrl();
  const socialImage = buildVersionedSocialImageUrl(
    cfg.defaultOgImage,
    cfg.ogAssetVersion
  );
  const ogDescription = truncateForSocial(cfg.defaultOgDescription, 155);

  return {
    metadataBase: getAppUrlObject(),
    title: {
      default: cfg.defaultSeoTitle,
      template: `%s | ${cfg.siteName}`,
    },
    description: cfg.defaultSeoDescription,
    alternates: { canonical: baseUrl },
    openGraph: {
      type: "website",
      locale: "en_ZW",
      url: baseUrl,
      siteName: cfg.siteName,
      title: cfg.defaultOgTitle,
      description: ogDescription,
      images: [
        {
          url: socialImage.url,
          secureUrl: socialImage.url.startsWith("https://")
            ? socialImage.url
            : undefined,
          width: socialImage.width,
          height: socialImage.height,
          type: socialImage.type,
          alt: cfg.defaultOgTitle,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: cfg.defaultOgTitle,
      description: ogDescription,
      images: [socialImage.url],
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const siteCms = await getSiteCmsConfig();
  const cmsBrand = siteCms.content.brand;
  const organizationJsonLd = {
    "@context": "https://schema.org",
    "@type": "TravelAgency",
    name: cmsBrand.displayName,
    legalName: cmsBrand.registeredTradingName,
    url: getAppUrl(),
    logo: `${getAppUrl()}/images/logo/roamingAfricaLogo.jpeg`,
    image: `${getAppUrl()}/images/og-roaming-africa-v1.jpg`,
    email: cmsBrand.email,
    telephone: cmsBrand.phones[0] || BRAND.phones[0],
    address: {
      "@type": "PostalAddress",
      addressLocality: "Victoria Falls",
      addressCountry: "ZW",
    },
    areaServed: [
      "Victoria Falls, Zimbabwe",
      "Zambezi National Park, Zimbabwe",
      "Chobe National Park, Botswana",
    ],
  };

  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${cormorant.variable} ${inter.variable} h-full antialiased`}
    >
      <body
        className="flex min-h-full flex-col bg-[#F3ECE0] text-[#231F1C]"
        style={
          {
            "--cms-brand-orange": siteCms.content.design.brandOrange,
            "--cms-brand-orange-vibrant": siteCms.content.design.brandOrangeVibrant,
            "--cms-brand-obsidian": siteCms.content.design.brandObsidian,
            "--cms-brand-ivory": siteCms.content.design.brandIvory,
            "--cms-brand-canvas": siteCms.content.design.brandCanvas,
          } as React.CSSProperties
        }
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(organizationJsonLd),
          }}
        />
        <SiteMediaProvider overrides={siteCms.mediaOverrides} content={siteCms.content}>
          <SavedProvider>
            <Suspense fallback={<div className="h-[85px] border-b border-[#E5DAC9] bg-[#FAF6EE] sm:h-[113px]" />}>
              <SiteHeader />
            </Suspense>
            <main className="flex-1">{children}</main>
            <Suspense fallback={<div className="h-24 bg-[#161412]" />}>
              <SiteFooter />
            </Suspense>
          </SavedProvider>
        </SiteMediaProvider>
      </body>
    </html>
  );
}
