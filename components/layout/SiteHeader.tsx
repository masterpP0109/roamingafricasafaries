"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  Bookmark,
  Compass,
  CreditCard,
  Menu,
  Search,
  ShoppingBag,
  UserCheck,
  X,
} from "lucide-react";
import { useSaved } from "@/components/saved/SavedProvider";
import { BrandMark } from "@/components/ui/BrandMark";

const PRIMARY_NAV = [
  { href: "/destinations", label: "Destinations" },
  { href: "/accommodations", label: "Accommodations" },
  { href: "/experiences", label: "Experiences" },
  { href: "/safaris", label: "Safari Journeys" },
  { href: "/gallery", label: "Gallery" },
  { href: "/travel-guide", label: "Travel Guide" },
];

export function SiteHeader({ simplified = false }: { simplified?: boolean }) {
  const pathname = usePathname();
  const { items, basketItems } = useSaved();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  if (pathname.startsWith("/admin") || pathname.startsWith("/pay/")) {
    return null;
  }

  const isCheckoutOrQuote =
    simplified || pathname.startsWith("/checkout") || pathname.startsWith("/quote");

  return (
    <header className="sticky top-0 z-40 border-b border-[#E5DAC9] bg-[#FAF6EE]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-1.5 sm:px-6 sm:py-2 lg:px-8">
        <Link href="/" aria-label="Roaming Africa Safaris Home" className="shrink-0">
          <BrandMark variant="light" size="xl" showText={false} />
        </Link>

        {isCheckoutOrQuote ? (
          <div className="flex items-center gap-4 text-xs text-[#59524C]">
            <span className="hidden sm:inline">Victoria Falls Travel Specialists</span>
            <Link
              href="/contact"
              className="border border-[#E5DAC9] bg-white px-3 py-1.5 font-semibold text-[#161412] hover:border-[#D96B16]"
            >
              Need Help?
            </Link>
          </div>
        ) : (
          <>
            <nav
              aria-label="Primary navigation"
              className="hidden items-center gap-5 xl:flex"
            >
              {PRIMARY_NAV.map((link) => {
                const active =
                  pathname === link.href || pathname.startsWith(`${link.href}/`);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`whitespace-nowrap text-sm font-medium transition-colors ${
                      active
                        ? "text-[#161412] underline decoration-[#D96B16] decoration-2 underline-offset-8"
                        : "text-[#231F1C]/85 hover:text-[#B4520B]"
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </nav>

            <div className="hidden items-center gap-2 xl:flex">
              <button
                type="button"
                onClick={() => setSearchOpen((prev) => !prev)}
                aria-label="Search experiences"
                className="inline-flex h-9 w-9 items-center justify-center border border-[#E5DAC9] bg-white text-[#161412] transition-colors hover:border-[#D96B16]"
              >
                <Search className="h-4 w-4" />
              </button>

              <Link
                href="/my-safari-basket"
                aria-label={`My Safari Basket (${basketItems.length})`}
                className="relative inline-flex h-9 items-center gap-1.5 border border-[#E5DAC9] bg-white px-3 text-xs font-semibold text-[#161412] transition-colors hover:border-[#D96B16]"
              >
                <ShoppingBag className="h-3.5 w-3.5 text-[#D96B16]" />
                <span>Basket</span>
                {basketItems.length > 0 && (
                  <span className="ml-0.5 bg-[#D96B16] px-1.5 py-0.5 text-[10px] font-bold text-white">
                    {basketItems.length}
                  </span>
                )}
              </Link>

              <Link
                href="/saved-journeys"
                aria-label={`Saved Journeys (${items.length})`}
                className="relative inline-flex h-9 items-center gap-1.5 border border-[#E5DAC9] px-2.5 text-xs font-medium text-[#161412] transition-colors hover:border-[#D96B16]"
              >
                <Bookmark className="h-3.5 w-3.5" />
                <span>Saved</span>
                {items.length > 0 && (
                  <span className="ml-0.5 bg-[#161412] px-1.5 py-0.5 text-[10px] text-[#FAF6EE]">
                    {items.length}
                  </span>
                )}
              </Link>

              <Link
                href="/my-safari"
                className="inline-flex h-9 items-center gap-1.5 border border-[#E5DAC9] px-2.5 text-xs font-medium text-[#161412] transition-colors hover:border-[#D96B16]"
              >
                <UserCheck className="h-3.5 w-3.5" />
                <span>Passport</span>
              </Link>

              <Link
                href="/pay"
                className={`inline-flex h-9 items-center gap-1.5 border px-2.5 text-xs font-semibold transition-colors ${
                  pathname === "/pay"
                    ? "border-[#D96B16] bg-[#FAF6EE] text-[#B4520B]"
                    : "border-[#E5DAC9] bg-white text-[#161412] hover:border-[#D96B16]"
                }`}
              >
                <CreditCard className="h-3.5 w-3.5 text-[#D96B16]" />
                <span>Pay</span>
              </Link>

              <Link
                href="/plan-my-safari"
                className="inline-flex h-9 items-center gap-2 bg-[#D96B16] px-4 text-xs font-semibold tracking-wider text-white uppercase transition-colors hover:bg-[#B4520B]"
              >
                <Compass className="h-3.5 w-3.5" />
                <span>Plan Safari</span>
              </Link>
            </div>

            <div className="flex items-center gap-2 xl:hidden">
              <Link
                href="/pay"
                aria-label="Make a Payment"
                className={`inline-flex h-10 items-center gap-1 border px-2.5 text-xs font-semibold ${
                  pathname === "/pay"
                    ? "border-[#D96B16] bg-[#FAF6EE] text-[#B4520B]"
                    : "border-[#E5DAC9] bg-white text-[#161412]"
                }`}
              >
                <CreditCard className="h-4 w-4 text-[#D96B16]" />
                <span className="hidden sm:inline">Pay</span>
              </Link>
              <Link
                href="/my-safari-basket"
                aria-label={`My Safari Basket (${basketItems.length})`}
                className="inline-flex h-10 items-center gap-1 border border-[#E5DAC9] bg-white px-2.5 text-xs font-semibold text-[#161412]"
              >
                <ShoppingBag className="h-4 w-4 text-[#D96B16]" />
                {basketItems.length > 0 && <span>{basketItems.length}</span>}
              </Link>
              <Link
                href="/plan-my-safari"
                className="bg-[#D96B16] px-3 py-2.5 text-[11px] font-semibold tracking-wider text-white uppercase"
              >
                Plan Safari
              </Link>
              <button
                type="button"
                onClick={() => setMobileOpen((prev) => !prev)}
                aria-label="Toggle navigation menu"
                aria-expanded={mobileOpen}
                className="inline-flex h-10 w-10 items-center justify-center border border-[#E5DAC9] bg-white text-[#161412]"
              >
                {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </div>
          </>
        )}
      </div>

      {searchOpen && !isCheckoutOrQuote && (
        <div className="border-t border-[#E5DAC9] bg-[#F3ECE0] px-4 py-3">
          <form
            action="/experiences"
            method="GET"
            className="mx-auto flex max-w-3xl items-center gap-2"
          >
            <input
              type="search"
              name="q"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Victoria Falls helicopter, Chobe safari, sunset cruise..."
              className="w-full border border-[#D96B16]/40 bg-white px-3.5 py-2 text-sm text-[#231F1C]"
            />
            <button
              type="submit"
              className="bg-[#161412] px-5 py-2 text-xs font-semibold tracking-wider text-[#FAF6EE] uppercase hover:bg-[#D96B16]"
            >
              Search
            </button>
          </form>
        </div>
      )}

      {mobileOpen && !isCheckoutOrQuote && (
        <div className="border-t border-[#E5DAC9] bg-[#FAF6EE] px-4 py-5 xl:hidden">
          <nav className="flex flex-col gap-3" aria-label="Mobile navigation">
            {PRIMARY_NAV.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="border-b border-[#E5DAC9]/70 pb-2 text-base font-medium text-[#231F1C]"
              >
                {link.label}
              </Link>
            ))}
            <div className="mt-2 grid grid-cols-2 gap-2">
              <Link
                href="/my-safari-basket"
                onClick={() => setMobileOpen(false)}
                className="border border-[#161412] bg-white px-3 py-2 text-center text-xs font-semibold text-[#161412]"
              >
                Safari Basket ({basketItems.length})
              </Link>
              <Link
                href="/saved-journeys"
                onClick={() => setMobileOpen(false)}
                className="border border-[#E5DAC9] bg-white px-3 py-2 text-center text-xs font-medium text-[#161412]"
              >
                Saved ({items.length})
              </Link>
              <Link
                href="/my-safari"
                onClick={() => setMobileOpen(false)}
                className="border border-[#E5DAC9] bg-white px-3 py-2 text-center text-xs font-medium text-[#161412]"
              >
                Journey Passport
              </Link>
              <Link
                href="/pay"
                onClick={() => setMobileOpen(false)}
                className="border border-[#D96B16] bg-white px-3 py-2 text-center text-xs font-semibold text-[#B4520B]"
              >
                Make a Payment
              </Link>
              <Link
                href="/compass"
                onClick={() => setMobileOpen(false)}
                className="border border-[#E5DAC9] bg-white px-3 py-2 text-center text-xs font-medium text-[#161412]"
              >
                Roaming Compass
              </Link>
              <Link
                href="/about"
                onClick={() => setMobileOpen(false)}
                className="border border-[#E5DAC9] bg-white px-3 py-2 text-center text-xs font-medium text-[#161412]"
              >
                Our Story
              </Link>
              <Link
                href="/contact"
                onClick={() => setMobileOpen(false)}
                className="border border-[#E5DAC9] bg-white px-3 py-2 text-center text-xs font-medium text-[#161412]"
              >
                Contact Us
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
