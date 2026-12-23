"use client";

import type { ImageLoaderProps } from "next/image";
import localImages from "./image-map.json";

const images: Record<string, { id: string; widths: number[] }> = localImages;

export default function imageLoader({ src, width }: ImageLoaderProps) {
  const variant = src.startsWith("/") ? images[src.normalize("NFC")] : undefined;
  if (variant) {
    const { id, widths } = variant;
    const size = widths.find((candidate) => candidate >= width) ?? widths[widths.length - 1];
    return `/responsive/${id}-${size}.webp`;
  }
  // A newly published or external image must still work before the next build.
  return src.replaceAll(" ", "%20");
}
