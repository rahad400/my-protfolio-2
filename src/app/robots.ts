import type { MetadataRoute } from "next";
import { SITE_URL } from "@/data/seo";

// Let Google crawl the public site, keep admin + API out of search.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/api"],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
