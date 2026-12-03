import type { Metadata } from "next";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  title: "Travel Guide",
  robots: { index: false, follow: false },
};

export default function TravelGuidePage() {
  redirect("/");
}
