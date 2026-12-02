import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { getPublishedJournalArticles } from "@/lib/data/public";
import { PageHero } from "@/components/ui/PageHero";

export const metadata: Metadata = {
  title: "Travel Guide & Safari Intelligence Hub",
  description:
    "Seasonal guidance, Kazungula/Chobe border checklists, packing advice, and wildlife knowledge from Victoria Falls specialists.",
};

export default async function TravelGuidePage() {
  const articles = await getPublishedJournalArticles();

  return (
    <div className="bg-[#F3ECE0]">
      <PageHero
        eyebrow="Safari Intelligence Hub"
        title="Travel Guide"
        description="Practical, locally verified intelligence on Victoria Falls water seasons, Chobe border crossings, currency, and safari preparation."
        image="/images/hero-victoria-falls.jpg"
        imageAlt="Aerial mist rising over Victoria Falls and the Zambezi River"
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Travel Guide" }]}
      />

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-3">
          {articles.map((art) => (
            <article
              key={art.id}
              className="flex flex-col border border-[#E5DAC9] bg-[#FAF6EE]"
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
                <p className="text-[11px] font-semibold tracking-[0.2em] text-[#B4520B] uppercase">
                  {art.category}
                </p>
                <h2 className="mt-2 font-editorial text-2xl font-semibold text-[#161412]">
                  <Link href={`/journal/${art.slug}`} className="hover:text-[#B4520B]">
                    {art.title}
                  </Link>
                </h2>
                <p className="mt-2 text-sm text-[#59524C]">{art.excerpt}</p>
                <div className="mt-auto border-t border-[#E5DAC9] pt-4 text-xs text-[#59524C]">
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
                    className="mt-2 inline-block font-semibold tracking-wider text-[#161412] uppercase"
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
