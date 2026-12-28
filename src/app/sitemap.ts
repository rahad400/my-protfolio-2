import type { MetadataRoute } from "next";
import { SITE_URL } from "@/data/seo";

// Public pages Google should index. Admin and API pages stay out.
export default function sitemap(): MetadataRoute.Sitemap {
  const pages = [
    { path: "/", priority: 1 },
    { path: "/projects", priority: 0.9 },
    { path: "/about", priority: 0.8 },
    { path: "/skills", priority: 0.8 },
    { path: "/contact", priority: 0.7 },
    { path: "/journey", priority: 0.6 },
    { path: "/education", priority: 0.6 },
  ];

  return pages.map((page) => ({
    url: `${SITE_URL}${page.path}`,
    lastModified: new Date(),
    changeFrequency: "monthly",
    priority: page.priority,
  }));
}
