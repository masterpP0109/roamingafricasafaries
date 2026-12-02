"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronDown, ChevronUp, Printer } from "lucide-react";

type DayData = {
  id: string;
  dayNumber: number;
  title: string;
  destinationName: string;
  editorialDescription: string;
  morningActivities: string;
  afternoonActivities: string;
  eveningActivities: string;
  accommodationNote: string;
  meals: string;
  transport: string;
  estimatedTravelDuration: string;
  items: Array<{
    id: string;
    title: string;
    isOptional: boolean;
    experience: { slug: string; title: string; category: string } | null;
  }>;
};

export function ItineraryAccordion({ days }: { days: DayData[] }) {
  const [openDays, setOpenDays] = useState<number[]>(days.length > 0 ? [days[0].dayNumber] : []);

  const toggleDay = (dayNumber: number) => {
    setOpenDays((prev) =>
      prev.includes(dayNumber) ? prev.filter((d) => d !== dayNumber) : [...prev, dayNumber]
    );
  };

  const expandAll = () => setOpenDays(days.map((d) => d.dayNumber));
  const collapseAll = () => setOpenDays([]);

  return (
    <div>
      <div className="no-print mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-3 text-xs font-semibold tracking-wider uppercase">
          <button
            type="button"
            onClick={expandAll}
            className="text-[#161412] underline underline-offset-4"
          >
            Expand All Days
          </button>
          <button
            type="button"
            onClick={collapseAll}
            className="text-[#59524C] underline underline-offset-4"
          >
            Collapse All
          </button>
        </div>
        <button
          type="button"
          onClick={() => {
            expandAll();
            setTimeout(() => window.print(), 150);
          }}
          className="inline-flex items-center gap-1.5 border border-[#EA7D19] bg-white px-3.5 py-2 text-xs font-semibold text-[#161412] hover:border-[#161412]"
        >
          <Printer className="h-3.5 w-3.5" />
          <span>Print / Save PDF Itinerary</span>
        </button>
      </div>

      <div className="space-y-4">
        {days.map((day) => {
          const isOpen = openDays.includes(day.dayNumber);
          return (
            <div
              key={day.id}
              className="border border-[#E5DAC9] bg-[#FAF6EE]"
            >
              <button
                type="button"
                onClick={() => toggleDay(day.dayNumber)}
                aria-expanded={isOpen}
                className="flex w-full items-center justify-between gap-4 p-5 text-left"
              >
                <div>
                  <p className="text-xs font-semibold tracking-[0.2em] text-[#B4520B] uppercase">
                    Day {day.dayNumber} · {day.destinationName}
                  </p>
                  <h3 className="mt-1 font-editorial text-2xl font-semibold text-[#161412]">
                    {day.title}
                  </h3>
                </div>
                {isOpen ? (
                  <ChevronUp className="h-5 w-5 shrink-0 text-[#161412]" />
                ) : (
                  <ChevronDown className="h-5 w-5 shrink-0 text-[#161412]" />
                )}
              </button>

              {isOpen && (
                <div className="space-y-4 border-t border-[#E5DAC9] bg-white p-6 text-sm">
                  <p className="leading-relaxed text-[#231F1C]">
                    {day.editorialDescription}
                  </p>
                  <div className="grid gap-4 sm:grid-cols-3">
                    <div className="border border-[#E5DAC9] bg-[#FAF6EE] p-3.5">
                      <p className="text-[11px] font-semibold tracking-wider text-[#B4520B] uppercase">
                        Morning
                      </p>
                      <p className="mt-1 text-xs text-[#231F1C]">{day.morningActivities}</p>
                    </div>
                    <div className="border border-[#E5DAC9] bg-[#FAF6EE] p-3.5">
                      <p className="text-[11px] font-semibold tracking-wider text-[#B4520B] uppercase">
                        Afternoon
                      </p>
                      <p className="mt-1 text-xs text-[#231F1C]">{day.afternoonActivities}</p>
                    </div>
                    <div className="border border-[#E5DAC9] bg-[#FAF6EE] p-3.5">
                      <p className="text-[11px] font-semibold tracking-wider text-[#B4520B] uppercase">
                        Evening
                      </p>
                      <p className="mt-1 text-xs text-[#231F1C]">{day.eveningActivities}</p>
                    </div>
                  </div>

                  <div className="grid gap-3 border-t border-[#E5DAC9] pt-4 text-xs text-[#59524C] sm:grid-cols-2">
                    <p>
                      <strong className="text-[#161412]">Accommodation:</strong>{" "}
                      {day.accommodationNote}
                    </p>
                    <p>
                      <strong className="text-[#161412]">Meals:</strong> {day.meals}
                    </p>
                    <p>
                      <strong className="text-[#161412]">Transport:</strong> {day.transport}
                    </p>
                    <p>
                      <strong className="text-[#161412]">Estimated Transit:</strong>{" "}
                      {day.estimatedTravelDuration}
                    </p>
                  </div>

                  {day.items.length > 0 && (
                    <div className="border-t border-[#E5DAC9] pt-4">
                      <p className="text-xs font-semibold tracking-wider text-[#161412] uppercase">
                        Linked Verified Experiences
                      </p>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {day.items.map((item) =>
                          item.experience ? (
                            <Link
                              key={item.id}
                              href={`/experiences/${item.experience.slug}`}
                              className="border border-[#EA7D19] bg-[#FAF6EE] px-3 py-1.5 text-xs font-medium text-[#161412] hover:border-[#161412]"
                            >
                              {item.experience.title}
                              {item.isOptional ? " (Optional)" : ""}
                            </Link>
                          ) : (
                            <span
                              key={item.id}
                              className="border border-[#E5DAC9] px-3 py-1.5 text-xs text-[#59524C]"
                            >
                              {item.title}
                            </span>
                          )
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
