import Image from "next/image";

const CHAPTERS = [
  {
    time: "06:00",
    label: "Dawn",
    title: "Awaken to Africa",
    copy: "Begin your morning with freshly brewed coffee, the gentle sounds of birdsong and the beauty of an African sunrise.",
    image: "/images/day-sunrise-coffee.jpg",
    alt: "Sunlit riverfront safari lodge veranda framed by Zambezi trees in the morning",
  },
  {
    time: "07:00",
    label: "Exploration",
    title: "Into the Wilderness",
    copy: "Head out on safari, discover remarkable wildlife or take to the skies for breathtaking views of Victoria Falls.",
    image: "/images/day-game-drive.jpg",
    alt: "Open-sided 4x4 safari vehicle observing a young elephant drinking at a bush waterhole",
  },
  {
    time: "13:00",
    label: "Midday",
    title: "A Moment to Unwind",
    copy: "Enjoy a leisurely lunch, relax beside the pool or simply take in the peaceful surroundings of your accommodation.",
    image: "/images/day-lodge-stillness.jpg",
    alt: "Shaded thatched safari lodge balcony overlooking a tranquil wildlife waterhole at sunset",
  },
  {
    time: "17:00",
    label: "Sundowners",
    title: "The Magic of Golden Hour",
    copy: "Watch the sun disappear over the Zambezi as you enjoy a refreshing drink and reflect on another unforgettable day in Africa.",
    image: "/images/day-golden-hour.jpg",
    alt: "Couple enjoying a candlelit Zambezi sunset river cruise at golden hour",
  },
];

export function DayInTheWild() {
  return (
    <section className="bg-[#161412] py-20 text-[#F3ECE0]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-[0.26em] text-[#EA7D19] uppercase">
            Imagine Yourself Here
          </p>
          <h2 className="mt-2 font-editorial text-4xl font-semibold sm:text-5xl">
            A Day in the Wild
          </h2>
          <p className="mt-3 text-base text-[#F3ECE0]/80">
            Wake to the sounds of nature, explore remarkable landscapes and end your day
            beneath a golden African sky. Imagine what your journey could look like.
          </p>
        </div>

        <div className="mt-12 grid gap-8 md:grid-cols-2 lg:grid-cols-4">
          {CHAPTERS.map((chapter) => (
            <article
              key={chapter.time}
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
