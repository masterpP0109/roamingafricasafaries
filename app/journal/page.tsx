import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { getPublishedJournalArticles } from "@/lib/data/public";

export const metadata: Metadata = {
  title: "Safari Journal",
  description:
    "Editorial field guides, seasonal river notes, and travel intelligence from Victoria Falls.",
};

export default async function JournalPage() {
  const articles = await getPublishedJournalArticles();

  return (
    <div className="bg-[#F4F0E7]">
      <section className="border-b border-[#E3DACB] bg-[#23392B] py-16 text-[#F4F0E7]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold tracking-[0.26em] text-[#D0B78B] uppercase">
            Field Notes &amp; Guides
          </p>
          <h1 className="mt-2 font-editorial text-4xl font-semibold sm:text-6xl">
            Travel Journal
          </h1>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-3">
          {articles.map((art) => (
            <article
              key={art.id}
              className="flex flex-col border border-[#E3DACB] bg-[#FAF8F3]"
            >
              <div className="relative aspect-[4/3]">
                <Image
                  src={art.featuredImage}
                  alt={art.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover"
                />
              </div>
              <div className="flex flex-1 flex-col p-6">
                <p className="text-[11px] font-semibold tracking-[0.2em] text-[#967B52] uppercase">
                  {art.category}
                </p>
                <h2 className="mt-2 font-editorial text-2xl font-semibold text-[#23392B]">
                  <Link href={`/journal/${art.slug}`}>{art.title}</Link>
                </h2>
                <p className="mt-2 text-sm text-[#5A6058]">{art.excerpt}</p>
                <Link
                  href={`/journal/${art.slug}`}
                  className="mt-auto pt-4 text-xs font-semibold tracking-wider text-[#23392B] uppercase"
                >
                  Read Article →
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
