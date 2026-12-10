import type { MetadataRoute } from "next";
import { BRAND } from "@/lib/brand";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: BRAND.displayName,
    short_name: "Roaming Africa",
    description: BRAND.subTagline,
    start_url: "/",
    display: "standalone",
    background_color: "#F3ECE0",
    theme_color: "#D96B16",
    icons: [
      {
        src: "/images/logo/icon-192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/images/logo/icon-512.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
