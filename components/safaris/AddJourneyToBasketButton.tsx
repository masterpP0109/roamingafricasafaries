"use client";

import { useRouter } from "next/navigation";
import { ShoppingBag } from "lucide-react";
import { useSaved } from "@/components/saved/SavedProvider";

export function AddJourneyToBasketButton({
  journey,
}: {
  journey: {
    slug: string;
    title: string;
    destinationName: string;
    durationDays: number;
    indicativePriceCents: number | null;
    featuredImage: string;
  };
}) {
  const router = useRouter();
  const { addToBasket } = useSaved();

  function handleAdd() {
    addToBasket({
      type: "journey",
      slug: journey.slug,
      title: journey.title,
      category: `${journey.durationDays}-DAY JOURNEY`,
      destinationName: journey.destinationName,
      image: journey.featuredImage,
      preferredDate: "",
      timeSlot: "FULL_DAY",
      adultsCount: 2,
      childrenCount: 0,
      childAges: [],
      unitPriceCents: journey.indicativePriceCents,
      estimatedSubtotalCents: (journey.indicativePriceCents ?? 0) * 2,
      durationHours: journey.durationDays * 8,
      minAge: 0,
    });
    router.push("/my-safari-basket");
  }

  return (
    <button
      type="button"
      onClick={handleAdd}
      className="inline-flex w-full items-center justify-center gap-2 bg-[#B4520B] px-5 py-3.5 text-xs font-semibold tracking-[0.16em] text-white uppercase transition-colors hover:bg-[#7A623F]"
    >
      <ShoppingBag className="h-4 w-4" />
      <span>Customise &amp; Book Package</span>
    </button>
  );
}
