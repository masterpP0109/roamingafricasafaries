"use client";

import Image, { type ImageProps } from "next/image";
import { useSiteMediaOverrides } from "@/components/site-cms/SiteMediaProvider";

export default function CmsImage(props: ImageProps) {
  const overrides = useSiteMediaOverrides();
  const src =
    typeof props.src === "string"
      ? overrides[props.src] || props.src
      : props.src;
  const shouldUnoptimize =
    props.unoptimized ??
    (typeof src === "string" &&
      (src.startsWith("/api/media/") ||
        src.startsWith("http://") ||
        src.startsWith("https://")));
  return <Image {...props} alt={props.alt ?? ""} src={src} unoptimized={shouldUnoptimize} />;
}
