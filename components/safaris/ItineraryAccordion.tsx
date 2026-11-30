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
            className="text-[#23392B] underline underline-offset-4"
          >
            Expand All Days
          </button>
          <button
            type="button"
            onClick={collapseAll}
            className="text-[#5A6058] underline underline-offset-4"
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
          className="inline-flex items-center gap-1.5 border border-[#D0B78B] bg-white px-3.5 py-2 text-xs font-semibold text-[#23392B] hover:border-[#23392B]"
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
              className="border border-[#E3DACB] bg-[#FAF8F3]"
            >
              <button
                type="button"
                onClick={() => toggleDay(day.dayNumber)}
                aria-expanded={isOpen}
                className="flex w-full items-center justify-between gap-4 p-5 text-left"
              >
                <div>
                  <p className="text-xs font-semibold tracking-[0.2em] text-[#967B52] uppercase">
                    Day {day.dayNumber} · {day.destinationName}
                  </p>
                  <h3 className="mt-1 font-editorial text-2xl font-semibold text-[#23392B]">
                    {day.title}
                  </h3>
                </div>
                {isOpen ? (
                  <ChevronUp className="h-5 w-5 shrink-0 text-[#23392B]" />
                ) : (
                  <ChevronDown className="h-5 w-5 shrink-0 text-[#23392B]" />
                )}
              </button>

              {isOpen && (
                <div className="space-y-4 border-t border-[#E3DACB] bg-white p-6 text-sm">
                  <p className="leading-relaxed text-[#222622]">
                    {day.editorialDescription}
                  </p>
                  <div className="grid gap-4 sm:grid-cols-3">
                    <div className="border border-[#E3DACB] bg-[#FAF8F3] p-3.5">
                      <p className="text-[11px] font-semibold tracking-wider text-[#967B52] uppercase">
                        Morning
                      </p>
                      <p className="mt-1 text-xs text-[#222622]">{day.morningActivities}</p>
                    </div>
                    <div className="border border-[#E3DACB] bg-[#FAF8F3] p-3.5">
                      <p className="text-[11px] font-semibold tracking-wider text-[#967B52] uppercase">
                        Afternoon
                      </p>
                      <p className="mt-1 text-xs text-[#222622]">{day.afternoonActivities}</p>
                    </div>
                    <div className="border border-[#E3DACB] bg-[#FAF8F3] p-3.5">
                      <p className="text-[11px] font-semibold tracking-wider text-[#967B52] uppercase">
                        Evening
                      </p>
                      <p className="mt-1 text-xs text-[#222622]">{day.eveningActivities}</p>
                    </div>
                  </div>

                  <div className="grid gap-3 border-t border-[#E3DACB] pt-4 text-xs text-[#5A6058] sm:grid-cols-2">
                    <p>
                      <strong className="text-[#23392B]">Accommodation:</strong>{" "}
                      {day.accommodationNote}
                    </p>
                    <p>
                      <strong className="text-[#23392B]">Meals:</strong> {day.meals}
                    </p>
                    <p>
                      <strong className="text-[#23392B]">Transport:</strong> {day.transport}
                    </p>
                    <p>
                      <strong className="text-[#23392B]">Estimated Transit:</strong>{" "}
                      {day.estimatedTravelDuration}
                    </p>
                  </div>

                  {day.items.length > 0 && (
                    <div className="border-t border-[#E3DACB] pt-4">
                      <p className="text-xs font-semibold tracking-wider text-[#23392B] uppercase">
                        Linked Verified Experiences
                      </p>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {day.items.map((item) =>
                          item.experience ? (
                            <Link
                              key={item.id}
                              href={`/experiences/${item.experience.slug}`}
                              className="border border-[#D0B78B] bg-[#FAF8F3] px-3 py-1.5 text-xs font-medium text-[#23392B] hover:border-[#23392B]"
                            >
                              {item.experience.title}
                              {item.isOptional ? " (Optional)" : ""}
                            </Link>
                          ) : (
                            <span
                              key={item.id}
                              className="border border-[#E3DACB] px-3 py-1.5 text-xs text-[#5A6058]"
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
