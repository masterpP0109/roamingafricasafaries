import type { Metadata } from "next";
import Image from "@/components/ui/CmsImage";
import Link from "next/link";
import { getPublishedJournalArticles } from "@/lib/data/public";
import { PageHero } from "@/components/ui/PageHero";

export const metadata: Metadata = {
  title: "Safari Journal",
  description:
    "Editorial field guides, seasonal river notes, and travel intelligence from Victoria Falls.",
};

export default async function JournalPage() {
  const articles = await getPublishedJournalArticles();

  return (
    <div className="bg-[#F3ECE0]">
      <PageHero
        eyebrow="Field Notes & Guides"
        title="Travel Journal"
        description="Editorial field guides, seasonal river notes, and practical travel tips from Victoria Falls."
        image="/images/day-game-drive.jpg"
        imageAlt="Open 4x4 safari vehicle observing a young elephant at a bush waterhole"
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Journal" }]}
      />

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-3">
          {articles.map((art) => (
            <article
              key={art.id}
              className="flex flex-col border border-[#E5DAC9] bg-[#FAF6EE]"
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
                <p className="text-[11px] font-semibold tracking-[0.2em] text-[#B4520B] uppercase">
                  {art.category}
                </p>
                <h2 className="mt-2 font-editorial text-2xl font-semibold text-[#161412]">
                  <Link href={`/journal/${art.slug}`}>{art.title}</Link>
                </h2>
                <p className="mt-2 text-sm text-[#59524C]">{art.excerpt}</p>
                <Link
                  href={`/journal/${art.slug}`}
                  className="mt-auto pt-4 text-xs font-semibold tracking-wider text-[#161412] uppercase"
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
