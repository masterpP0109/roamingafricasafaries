import { Suspense } from "react";
import type { Metadata } from "next";
import Image from "@/components/ui/CmsImage";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getJournalArticleBySlug,
  getPublishedJournalArticles,
} from "@/lib/data/public";

export async function generateStaticParams() {
  const articles = await getPublishedJournalArticles();
  return articles.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = await getJournalArticleBySlug(slug);
  if (!article) return { title: "Article Not Found" };
  return {
    title: article.seoTitle || article.title,
    description: article.seoDescription || article.excerpt,
  };
}

async function ArticleBody({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = await getJournalArticleBySlug(slug);
  if (!article) notFound();

  const paragraphs = article.content.split("\n\n");

  return (
    <article className="bg-[#F3ECE0]">
      <section className="border-b border-[#E5DAC9] bg-[#161412] py-16 text-[#F3ECE0]">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold tracking-[0.24em] text-[#EA7D19] uppercase">
            {article.category}
          </p>
          <h1 className="mt-2 font-editorial text-4xl font-semibold sm:text-5xl">
            {article.title}
          </h1>
          <div className="mt-4 flex flex-wrap gap-4 text-xs text-[#F3ECE0]/80">
            <span>By {article.authorName}</span>
            <span>
              Last reviewed:{" "}
              {new Date(article.lastReviewedAt).toLocaleDateString("en-GB", {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </span>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="relative aspect-[16/9] overflow-hidden border border-[#E5DAC9]">
          <Image
            src={article.featuredImage}
            alt={article.title}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 896px"
            className="object-cover"
          />
        </div>

        <div className="mt-8 space-y-5 text-base leading-relaxed text-[#231F1C]">
          {paragraphs.map((p, idx) => (
            <p key={idx} className="whitespace-pre-line">
              {p}
            </p>
          ))}
        </div>

        {article.sourceNotes && (
          <p className="mt-8 border-t border-[#E5DAC9] pt-4 text-xs text-[#59524C]">
            <strong>Reference note:</strong> {article.sourceNotes}
          </p>
        )}

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border border-[#EA7D19] bg-[#FAF6EE] p-6">
          <div>
            <h2 className="font-editorial text-2xl font-semibold text-[#161412]">
              Ready to plan around these conditions?
            </h2>
            <p className="text-sm text-[#59524C]">
              {article.destination
                ? `Explore verified experiences in ${article.destination.name} or start the Safari Planner.`
                : "Start the Personalised Safari Planner with our Victoria Falls team."}
            </p>
          </div>
          <div className="flex gap-3">
            {article.destination && (
              <Link
                href={`/destinations/${article.destination.slug}`}
                className="border border-[#161412] px-4 py-2.5 text-xs font-semibold tracking-wider text-[#161412] uppercase"
              >
                {article.destination.name} Guide
              </Link>
            )}
            <Link
              href="/plan-my-safari"
              className="bg-[#161412] px-4 py-2.5 text-xs font-semibold tracking-wider text-[#F3ECE0] uppercase"
            >
              Plan My Safari
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}

export default function JournalArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<div className="p-16 text-center text-sm">Loading article...</div>}>
      <ArticleBody params={params} />
    </Suspense>
  );
}
