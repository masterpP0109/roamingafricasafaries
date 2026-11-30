import type { Metadata } from "next";
import { Suspense } from "react";
import { Cormorant_Garamond, Inter } from "next/font/google";
import "./globals.css";
import { SavedProvider } from "@/components/saved/SavedProvider";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { BRAND } from "@/lib/brand";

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

export const metadata: Metadata = {
  metadataBase: new URL(process.env.APP_URL || "http://localhost:3000"),
  title: {
    default: `${BRAND.displayName} | Victoria Falls, Zambezi & Chobe`,
    template: `%s | ${BRAND.displayName}`,
  },
  description:
    "Extraordinary African journeys, thoughtfully crafted around you from Victoria Falls, Zimbabwe. Explore Air, Land & Water experiences, curated safari journeys, and tailored planning.",
  openGraph: {
    type: "website",
    siteName: BRAND.displayName,
    title: `${BRAND.displayName} — Go Where the Wild Calls`,
    description:
      "Victoria Falls helicopter flights, Zambezi river cruises, Chobe safaris, and personalised travel planning from local specialists.",
    images: [{ url: "/images/hero-victoria-falls.jpg", width: 1200, height: 675 }],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${inter.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-[#F4F0E7] text-[#222622]">
        <SavedProvider>
          <Suspense fallback={<div className="h-[69px] border-b border-[#E3DACB] bg-[#FAF8F3]" />}>
            <SiteHeader />
          </Suspense>
          <main className="flex-1">{children}</main>
          <SiteFooter />
        </SavedProvider>
      </body>
    </html>
  );
}
