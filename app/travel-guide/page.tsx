import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { getPublishedJournalArticles } from "@/lib/data/public";

export const metadata: Metadata = {
  title: "Travel Guide & Safari Intelligence Hub",
  description:
    "Seasonal guidance, Kazungula/Chobe border checklists, packing advice, and wildlife knowledge from Victoria Falls specialists.",
};

export default async function TravelGuidePage() {
  const articles = await getPublishedJournalArticles();

  return (
    <div className="bg-[#F4F0E7]">
      <section className="border-b border-[#E3DACB] bg-[#23392B] py-16 text-[#F4F0E7]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold tracking-[0.26em] text-[#D0B78B] uppercase">
            Safari Intelligence Hub
          </p>
          <h1 className="mt-2 font-editorial text-4xl font-semibold sm:text-6xl">
            Travel Guide
          </h1>
          <p className="mt-4 max-w-2xl text-base text-[#F4F0E7]/85">
            Practical, locally verified intelligence on Victoria Falls water seasons,
            Chobe border crossings, currency, and safari preparation.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-3">
          {articles.map((art) => (
            <article
              key={art.id}
              className="flex flex-col border border-[#E3DACB] bg-[#FAF8F3]"
            >
              <div className="relative aspect-[4/3] overflow-hidden">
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
                  <Link href={`/journal/${art.slug}`} className="hover:text-[#967B52]">
                    {art.title}
                  </Link>
                </h2>
                <p className="mt-2 text-sm text-[#5A6058]">{art.excerpt}</p>
                <div className="mt-auto border-t border-[#E3DACB] pt-4 text-xs text-[#5A6058]">
                  <p>
                    Reviewed:{" "}
                    {new Date(art.lastReviewedAt).toLocaleDateString("en-GB", {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    })}
                  </p>
                  <Link
                    href={`/journal/${art.slug}`}
                    className="mt-2 inline-block font-semibold tracking-wider text-[#23392B] uppercase"
                  >
                    Read Guide →
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
