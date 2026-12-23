import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/piloto", "/carta", "/cartas"],
      },
      {
        userAgent: "meta-webindexer",
        disallow: ["/piloto", "/carta", "/cartas", "/_next/image", "/responsive/"],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
