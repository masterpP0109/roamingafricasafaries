import Image from "next/image";

const CHAPTERS = [
  {
    time: "06:00",
    label: "The World Awakens",
    title: "Before the wilderness stirs",
    copy: "Begin with freshly brewed coffee overlooking rising mist as Zambezi birdlife wakes and guides prepare the open-sided 4x4 for first light.",
    image: "/images/day-sunrise-coffee.jpg",
    alt: "Morning pour-over coffee overlooking misty African savannah at sunrise",
  },
  {
    time: "07:00",
    label: "Into the Wild",
    title: "Follow nature's rhythm",
    copy: "Trace fresh elephant tracks down riverine woodland roads in Zambezi National Park or soar above the thundering curtain of Victoria Falls.",
    image: "/images/day-game-drive.jpg",
    alt: "Open-sided 4x4 safari vehicle along a red-earth Zambezi bush track",
  },
  {
    time: "13:00",
    label: "Time to Unwind",
    title: "A moment of stillness",
    copy: "Return from the morning heat to shaded timber decks, quiet river views, and unhurried conversation before afternoon adventures begin.",
    image: "/images/day-lodge-stillness.jpg",
    alt: "Shaded timber and canvas safari verandah overlooking a quiet African river",
  },
  {
    time: "17:00",
    label: "The Golden Hour",
    title: "End somewhere extraordinary",
    copy: "Drift across the calm upper Zambezi as amber light settles over the palms, hippos surface nearby, and another African day draws softly to a close.",
    image: "/images/day-golden-hour.jpg",
    alt: "Private Zambezi riverside sundowner setup at golden sunset",
  },
];

export function DayInTheWild() {
  return (
    <section className="bg-[#23392B] py-20 text-[#F4F0E7]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-[0.26em] text-[#D0B78B] uppercase">
            Signature Story
          </p>
          <h2 className="mt-2 font-editorial text-4xl font-semibold sm:text-5xl">
            A Day in the Wild
          </h2>
          <p className="mt-3 text-base text-[#F4F0E7]/80">
            How an unhurried Victoria Falls and Zambezi day unfolds from dawn coffee
            to golden-hour sundowners.
          </p>
        </div>

        <div className="mt-12 grid gap-8 md:grid-cols-2 lg:grid-cols-4">
          {CHAPTERS.map((chapter) => (
            <article
              key={chapter.time}
              className="flex flex-col border border-[#D0B78B]/25 bg-[#18281E]"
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
                <p className="text-xs font-semibold tracking-[0.2em] text-[#D0B78B] uppercase">
                  {chapter.time} — {chapter.label}
                </p>
                <h3 className="mt-2 font-editorial text-2xl font-semibold text-white">
                  {chapter.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#F4F0E7]/80">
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
