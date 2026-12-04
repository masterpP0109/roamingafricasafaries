import type { Metadata } from "next";
import { notFound } from "next/navigation";

export const metadata: Metadata = {
  title: "My Safari — Journey Passport",
  robots: { index: false, follow: false },
};

export default function MySafariPage() {
  notFound();
}
