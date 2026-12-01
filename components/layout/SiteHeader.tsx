"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  Bookmark,
  Compass,
  Menu,
  Search,
  ShoppingBag,
  UserCheck,
  X,
} from "lucide-react";
import { useSaved } from "@/components/saved/SavedProvider";

const PRIMARY_NAV = [
  { href: "/destinations", label: "Destinations" },
  { href: "/experiences", label: "Experiences" },
  { href: "/safaris", label: "Safari Journeys" },
  { href: "/about", label: "Our Story" },
  { href: "/travel-guide", label: "Travel Guide" },
];

export function SiteHeader({ simplified = false }: { simplified?: boolean }) {
  const pathname = usePathname();
  const { items, basketItems } = useSaved();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const isCheckoutOrQuote =
    simplified ||
    pathname.startsWith("/checkout") ||
    pathname.startsWith("/admin");

  if (pathname.startsWith("/admin")) {
    return null;
  }

  return (
    <header className="sticky top-0 z-40 border-b border-[#E3DACB] bg-[#FAF8F3]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <Link href="/" className="group flex flex-col">
          <span className="font-editorial text-xl font-semibold tracking-[0.14em] text-[#23392B] uppercase sm:text-2xl">
            Roaming Africa
          </span>
          <span className="text-[10px] font-medium tracking-[0.3em] text-[#967B52] uppercase">
            Safaris · Victoria Falls
          </span>
        </Link>

        {isCheckoutOrQuote ? (
          <div className="flex items-center gap-4 text-xs text-[#5A6058]">
            <span>Verified Victoria Falls Desk</span>
            <Link
              href="/contact"
              className="border border-[#E3DACB] px-3 py-1.5 font-medium text-[#23392B] hover:border-[#23392B]"
            >
              Need Help?
            </Link>
          </div>
        ) : (
          <>
            <nav
              aria-label="Primary navigation"
              className="hidden items-center gap-7 lg:flex"
            >
              {PRIMARY_NAV.map((link) => {
                const active =
                  pathname === link.href || pathname.startsWith(`${link.href}/`);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`text-sm font-medium transition-colors ${
                      active
                        ? "text-[#23392B] underline decoration-[#967B52] underline-offset-8"
                        : "text-[#222622]/85 hover:text-[#23392B]"
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </nav>

            <div className="hidden items-center gap-3 lg:flex">
              <button
                type="button"
                onClick={() => setSearchOpen((prev) => !prev)}
                aria-label="Search experiences"
                className="inline-flex h-9 w-9 items-center justify-center border border-[#E3DACB] text-[#23392B] transition-colors hover:border-[#23392B]"
              >
                <Search className="h-4 w-4" />
              </button>

              <Link
                href="/my-safari-basket"
                aria-label={`My Safari Basket (${basketItems.length})`}
                className="relative inline-flex h-9 items-center gap-1.5 border border-[#D0B78B] bg-white px-3 text-xs font-semibold text-[#23392B] transition-colors hover:border-[#23392B]"
              >
                <ShoppingBag className="h-3.5 w-3.5 text-[#967B52]" />
                <span>Basket</span>
                {basketItems.length > 0 && (
                  <span className="ml-0.5 bg-[#23392B] px-1.5 py-0.5 text-[10px] text-[#F4F0E7]">
                    {basketItems.length}
                  </span>
                )}
              </Link>

              <Link
                href="/saved-journeys"
                aria-label={`Saved Journeys (${items.length})`}
                className="relative inline-flex h-9 items-center gap-1.5 border border-[#E3DACB] px-3 text-xs font-medium text-[#23392B] transition-colors hover:border-[#23392B]"
              >
                <Bookmark className="h-3.5 w-3.5" />
                <span>Saved</span>
                {items.length > 0 && (
                  <span className="ml-0.5 bg-[#23392B] px-1.5 py-0.5 text-[10px] text-[#F4F0E7]">
                    {items.length}
                  </span>
                )}
              </Link>

              <Link
                href="/my-safari"
                className="inline-flex h-9 items-center gap-1.5 border border-[#E3DACB] px-3 text-xs font-medium text-[#23392B] transition-colors hover:border-[#23392B]"
              >
                <UserCheck className="h-3.5 w-3.5" />
                <span>My Safari</span>
              </Link>

              <Link
                href="/plan-my-safari"
                className="inline-flex h-9 items-center gap-2 bg-[#23392B] px-4 text-xs font-semibold tracking-wider text-[#F4F0E7] uppercase transition-colors hover:bg-[#18281E]"
              >
                <Compass className="h-3.5 w-3.5 text-[#D0B78B]" />
                <span>Plan My Safari</span>
              </Link>
            </div>

            <div className="flex items-center gap-2 lg:hidden">
              <Link
                href="/plan-my-safari"
                className="bg-[#23392B] px-3 py-2 text-[11px] font-semibold tracking-wider text-[#F4F0E7] uppercase"
              >
                Plan Safari
              </Link>
              <button
                type="button"
                onClick={() => setMobileOpen((prev) => !prev)}
                aria-label="Toggle navigation menu"
                aria-expanded={mobileOpen}
                className="inline-flex h-10 w-10 items-center justify-center border border-[#E3DACB] text-[#23392B]"
              >
                {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </div>
          </>
        )}
      </div>

      {searchOpen && !isCheckoutOrQuote && (
        <div className="border-t border-[#E3DACB] bg-[#F4F0E7] px-4 py-3">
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
              className="w-full border border-[#D0B78B] bg-white px-3.5 py-2 text-sm text-[#222622]"
            />
            <button
              type="submit"
              className="bg-[#23392B] px-5 py-2 text-xs font-semibold tracking-wider text-[#F4F0E7] uppercase"
            >
              Search
            </button>
          </form>
        </div>
      )}

      {mobileOpen && !isCheckoutOrQuote && (
        <div className="border-t border-[#E3DACB] bg-[#FAF8F3] px-4 py-5 lg:hidden">
          <nav className="flex flex-col gap-3" aria-label="Mobile navigation">
            {PRIMARY_NAV.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="border-b border-[#E3DACB]/60 pb-2 text-base font-medium text-[#222622]"
              >
                {link.label}
              </Link>
            ))}
            <div className="mt-2 grid grid-cols-2 gap-2">
              <Link
                href="/my-safari-basket"
                onClick={() => setMobileOpen(false)}
                className="border border-[#23392B] bg-white px-3 py-2 text-center text-xs font-semibold text-[#23392B]"
              >
                My Safari Basket ({basketItems.length})
              </Link>
              <Link
                href="/saved-journeys"
                onClick={() => setMobileOpen(false)}
                className="border border-[#D0B78B] px-3 py-2 text-center text-xs font-medium text-[#23392B]"
              >
                Saved ({items.length})
              </Link>
              <Link
                href="/my-safari"
                onClick={() => setMobileOpen(false)}
                className="border border-[#D0B78B] px-3 py-2 text-center text-xs font-medium text-[#23392B]"
              >
                My Safari Passport
              </Link>
              <Link
                href="/compass"
                onClick={() => setMobileOpen(false)}
                className="border border-[#D0B78B] px-3 py-2 text-center text-xs font-medium text-[#23392B]"
              >
                Roaming Compass
              </Link>
              <Link
                href="/contact"
                onClick={() => setMobileOpen(false)}
                className="border border-[#D0B78B] px-3 py-2 text-center text-xs font-medium text-[#23392B]"
              >
                Contact Desk
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
