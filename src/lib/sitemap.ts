import { brand } from "@/config/brand";
import { localizedPath, pseoSitemapEntries } from "./seo";
import { absoluteUrl, siteUrl } from "./site-url";
import { pseoLastmod, listBarcodePseoPages, listQrPseoPages } from "./pseo";

export const CORE_PATHS = [
  "/",
  "/pricing",
  "/scanner",
  "/privacy",
  "/terms",
  "/qr-code-generator",
  "/barcode-generator",
  "/affiliates",
  "/agencies",
];

export function sitemapIndexXml() {
  const qrLast = pseoLastmod(listQrPseoPages({ indexableOnly: true }));
  const barcodeLast = pseoLastmod(listBarcodePseoPages({ indexableOnly: true }));
  const coreLast = "2026-12-24";
  const shards = [
    { loc: absoluteUrl("/sitemaps/core.xml"), lastmod: coreLast },
    { loc: absoluteUrl("/sitemaps/pseo-qr.xml"), lastmod: qrLast },
    { loc: absoluteUrl("/sitemaps/pseo-barcode.xml"), lastmod: barcodeLast },
  ];
  return `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${shards.map((shard) => `  <sitemap><loc>${shard.loc}</loc><lastmod>${shard.lastmod}</lastmod></sitemap>`).join("\n")}
</sitemapindex>
`;
}

function urlEntry(path: string, lastmod: string) {
  const origin = siteUrl();
  const loc = `${origin}${path === "/" ? "" : path}`;
  const alternates = [
    `    <xhtml:link rel="alternate" hreflang="x-default" href="${origin}${path === "/" ? "" : path}"/>`,
    ...brand.locales.map(
      (locale) =>
        `    <xhtml:link rel="alternate" hreflang="${locale}" href="${origin}${localizedPath(locale, path) === "/" ? "" : localizedPath(locale, path)}"/>`,
    ),
  ];
  const urls = brand.locales.map((locale) => {
    const localized = localizedPath(locale, path);
    const href = `${origin}${localized === "/" ? "" : localized}`;
    return `  <url>
    <loc>${href}</loc>
    <lastmod>${lastmod}</lastmod>
${alternates.join("\n")}
  </url>`;
  });
  void loc;
  return urls.join("\n");
}

export function urlsetXml(entries: { path: string; lastmod: string }[]) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
${entries.map((entry) => urlEntry(entry.path, entry.lastmod)).join("\n")}
</urlset>
`;
}

export function coreSitemapXml() {
  return urlsetXml(CORE_PATHS.map((path) => ({ path, lastmod: "2026-12-24" })));
}

export function qrSitemapXml() {
  return urlsetXml(pseoSitemapEntries("qr"));
}

export function barcodeSitemapXml() {
  return urlsetXml(pseoSitemapEntries("barcode"));
}

export function shardXml(shard: string) {
  if (shard === "core.xml" || shard === "core") return coreSitemapXml();
  if (shard === "pseo-qr.xml" || shard === "pseo-qr") return qrSitemapXml();
  if (shard === "pseo-barcode.xml" || shard === "pseo-barcode") return barcodeSitemapXml();
  return null;
}
