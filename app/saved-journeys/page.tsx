"use client";

import Image from "next/image";
import Link from "next/link";
import { Trash2 } from "lucide-react";
import { useSaved } from "@/components/saved/SavedProvider";
import { formatUsd } from "@/lib/money";

export default function SavedJourneysPage() {
  const { items, toggleSaved, clearSaved } = useSaved();

  const savedSlugs = items.map((i) => i.slug).join(",");

  return (
    <div className="bg-[#F3ECE0]">
      <section className="border-b border-[#E5DAC9] bg-[#161412] py-16 text-[#F3ECE0]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold tracking-[0.26em] text-[#EA7D19] uppercase">
            Your Shortlist
          </p>
          <h1 className="mt-2 font-editorial text-4xl font-semibold sm:text-6xl">
            Saved Journeys &amp; Experiences
          </h1>
          <p className="mt-4 max-w-2xl text-base text-[#F3ECE0]/85">
            Keep track of favourite activities while comparing dates—no account
            required.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        {items.length === 0 ? (
          <div className="border border-[#E5DAC9] bg-[#FAF6EE] p-12 text-center">
            <h2 className="font-editorial text-3xl font-semibold text-[#161412]">
              Your shortlist is currently empty
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-[#59524C]">
              Tap &ldquo;Save&rdquo; on any Victoria Falls, Zambezi, or Chobe experience
              to collect your favourites here.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-4">
              <Link
                href="/experiences"
                className="bg-[#161412] px-6 py-3 text-xs font-semibold tracking-wider text-[#F3ECE0] uppercase"
              >
                Explore Experiences
              </Link>
              <Link
                href="/safaris"
                className="border border-[#161412] px-6 py-3 text-xs font-semibold tracking-wider text-[#161412] uppercase"
              >
                Browse Safari Journeys
              </Link>
            </div>
          </div>
        ) : (
          <>
            <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border border-[#EA7D19] bg-[#FAF6EE] p-5">
              <div>
                <p className="font-editorial text-2xl font-semibold text-[#161412]">
                  {items.length} Saved {items.length === 1 ? "Item" : "Items"}
                </p>
                <p className="text-xs text-[#59524C]">
                  Carry your shortlist straight into the Safari Planner to receive a
                  tailored proposal.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={clearSaved}
                  className="border border-[#E5DAC9] bg-white px-4 py-2.5 text-xs font-semibold text-[#59524C] uppercase hover:text-red-700"
                >
                  Clear All
                </button>
                <Link
                  href="/my-safari-basket"
                  className="border border-[#161412] bg-white px-5 py-2.5 text-xs font-semibold tracking-wider text-[#161412] uppercase hover:bg-[#161412] hover:text-[#F3ECE0]"
                >
                  Open My Safari Basket
                </Link>
                <Link
                  href={`/plan-my-safari?selected=${encodeURIComponent(savedSlugs)}`}
                  className="bg-[#161412] px-6 py-2.5 text-xs font-semibold tracking-wider text-[#F3ECE0] uppercase hover:bg-[#0F0D0C]"
                >
                  Send Shortlist to Safari Planner →
                </Link>
              </div>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {items.map((item) => (
                <article
                  key={`${item.type}-${item.slug}`}
                  className="flex flex-col border border-[#E5DAC9] bg-[#FAF6EE]"
                >
                  {item.image && (
                    <div className="relative aspect-[4/3]">
                      <Image
                        src={item.image}
                        alt={item.title}
                        fill
                        sizes="(max-width: 768px) 100vw, 33vw"
                        className="object-cover"
                      />
                    </div>
                  )}
                  <div className="flex flex-1 flex-col p-5">
                    <p className="text-[10px] font-semibold tracking-[0.2em] text-[#B4520B] uppercase">
                      {item.type} {item.subtitle ? `· ${item.subtitle}` : ""}
                    </p>
                    <h2 className="mt-1 font-editorial text-2xl font-semibold text-[#161412]">
                      <Link
                        href={
                          item.type === "experience"
                            ? `/experiences/${item.slug}`
                            : `/safaris/${item.slug}`
                        }
                      >
                        {item.title}
                      </Link>
                    </h2>
                    <div className="mt-auto flex items-center justify-between border-t border-[#E5DAC9] pt-4">
                      <span className="font-semibold text-[#161412]">
                        {formatUsd(item.priceCents)}
                      </span>
                      <button
                        type="button"
                        onClick={() => toggleSaved(item)}
                        className="inline-flex items-center gap-1 text-xs text-[#59524C] hover:text-red-700"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Remove</span>
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </>
        )}
      </section>
    </div>
  );
}
