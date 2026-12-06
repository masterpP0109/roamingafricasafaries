import Image from "@/components/ui/CmsImage";
import {
  DEFAULT_SITE_FRONTEND_CONTENT,
  type SiteFrontendContent,
} from "@/lib/site-content";

export function DayInTheWild({
  content = DEFAULT_SITE_FRONTEND_CONTENT.home.dayInTheWild,
}: {
  content?: SiteFrontendContent["home"]["dayInTheWild"];
}) {
  return (
    <section className="bg-[#161412] py-20 text-[#F3ECE0]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-[0.26em] text-[#EA7D19] uppercase">
            {content.eyebrow}
          </p>
          <h2 className="mt-2 font-editorial text-4xl font-semibold sm:text-5xl">
            {content.title}
          </h2>
          <p className="mt-3 text-base text-[#F3ECE0]/80">{content.description}</p>
        </div>

        <div className="mt-12 grid gap-8 md:grid-cols-2 lg:grid-cols-4">
          {content.chapters.map((chapter) => (
            <article
              key={`${chapter.time}-${chapter.label}`}
              className="flex flex-col border border-[#EA7D19]/25 bg-[#0F0D0C]"
            >
              <div className="relative aspect-[4/3] overflow-hidden">
                <Image
                  src={chapter.image}
                  alt={chapter.alt}
                  fill
                  sizes="(max-width: 768px) 100vw, 25vw"
                  className="object-cover"
                />
              </div>
              <div className="flex flex-1 flex-col p-5">
                <p className="text-xs font-semibold tracking-[0.2em] text-[#EA7D19] uppercase">
                  {chapter.time} — {chapter.label}
                </p>
                <h3 className="mt-2 font-editorial text-2xl font-semibold text-white">
                  {chapter.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#F3ECE0]/80">
                  {chapter.copy}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
