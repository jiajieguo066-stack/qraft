import type { MetadataRoute } from "next";
import { brand, seoUseCases } from "@/config/brand";
import { localizedPath, siteUrl } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  const origin = siteUrl();
  const paths = ["/", "/pricing", "/scanner", "/privacy", "/terms", ...seoUseCases.map((slug) => `/qr-code-generator/${slug}`)];
  const entries: MetadataRoute.Sitemap = [];
  for (const locale of brand.locales) {
    for (const path of paths) {
      entries.push({
        url: `${origin}${localizedPath(locale, path)}`,
        changeFrequency: "weekly",
        priority: path === "/" ? 1 : 0.7,
      });
    }
  }
  return entries;
}
