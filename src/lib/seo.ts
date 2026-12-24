import { brand, type Locale } from "@/config/brand";
import { getBarcodePseoPage, getQrPseoPage, listBarcodePseoPages, listQrPseoPages } from "./pseo";
import { absoluteUrl, getSiteUrl, siteUrl } from "./site-url";

export { siteUrl, getSiteUrl, absoluteUrl };

export function localizedPath(locale: Locale, path: string) {
  if (locale === "en") return path;
  if (path === "/") return `/${locale}`;
  return `/${locale}${path}`;
}

export function hreflangMap(path: string) {
  const origin = siteUrl();
  const languages: Record<string, string> = {
    "x-default": `${origin}${path === "/" ? "" : path}`,
  };
  for (const locale of brand.locales) {
    languages[locale] = `${origin}${localizedPath(locale, path)}`;
  }
  return languages;
}

export function getUseCase(slug: string) {
  const page = getQrPseoPage(slug);
  if (!page) return null;
  return {
    title: page.h1,
    keyword: page.primary_keyword,
    blurb: page.intro_answer,
    type: page.generator.qr_type || "url",
    faqs: page.faq,
    page,
  };
}

export function localizedUseCase(slug: string, locale: Locale) {
  const base = getUseCase(slug);
  if (!base) return null;
  const titles: Record<Locale, string> = {
    en: base.title,
    es: `${base.title.replace(" Generator", "")} — generador QR`,
    fr: `${base.title.replace(" Generator", "")} — générateur QR`,
    de: `${base.title.replace(" Generator", "")} — QR-Generator`,
    ja: `${base.title.replace("QR Code Generator", "QRコード生成")}`,
    zh: `${base.title.replace("QR Code Generator", "二维码生成器")}`,
  };
  return {
    ...base,
    title: locale === "en" ? base.page.title : titles[locale],
    heading: locale === "en" ? base.page.h1 : titles[locale],
    description: locale === "en" ? base.page.meta_description : base.blurb,
  };
}

export function getBarcodePage(slug: string) {
  return getBarcodePseoPage(slug);
}

export function softwareJsonLd(locale: Locale) {
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: brand.name,
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
      description: "Static QR codes and barcodes are free",
    },
    description: brand.description,
    url: absoluteUrl(localizedPath(locale, "/")),
  };
}

export function organizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${siteUrl()}/#organization`,
        name: brand.name,
        url: `${siteUrl()}/`,
        logo: `${siteUrl()}/logo.png`,
      },
      {
        "@type": "WebSite",
        "@id": `${siteUrl()}/#website`,
        url: `${siteUrl()}/`,
        name: brand.name,
        publisher: { "@id": `${siteUrl()}/#organization` },
      },
    ],
  };
}

export function faqJsonLd(faqs: { q: string; a: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function productJsonLd(opts: { name: string; description: string; path: string; price?: string }) {
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: opts.name,
    description: opts.description,
    brand: { "@type": "Brand", name: brand.name },
    offers: {
      "@type": "Offer",
      price: opts.price || "0",
      priceCurrency: "USD",
      url: absoluteUrl(opts.path),
      availability: "https://schema.org/InStock",
    },
  };
}

export function pricingProductJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: `${brand.name} plans`,
    brand: { "@type": "Brand", name: brand.name },
    offers: [
      { "@type": "Offer", name: "Free", price: "0", priceCurrency: "USD", url: absoluteUrl("/pricing") },
      { "@type": "Offer", name: "Pro monthly", price: String(brand.pricing.proMonthlyUsd), priceCurrency: "USD", url: absoluteUrl("/pricing") },
      { "@type": "Offer", name: "Pro yearly", price: String(brand.pricing.proYearlyUsd), priceCurrency: "USD", url: absoluteUrl("/pricing") },
      { "@type": "Offer", name: "Business monthly", price: String(brand.pricing.businessMonthlyUsd), priceCurrency: "USD", url: absoluteUrl("/pricing") },
      { "@type": "Offer", name: "Business yearly", price: String(brand.pricing.businessYearlyUsd), priceCurrency: "USD", url: absoluteUrl("/pricing") },
    ],
  };
}

export function pseoSitemapEntries(kind: "qr" | "barcode") {
  const pages = kind === "qr" ? listQrPseoPages({ indexableOnly: true }) : listBarcodePseoPages({ indexableOnly: true });
  const prefix = kind === "qr" ? "/qr-code-generator" : "/barcode-generator";
  return pages.map((page) => ({
    path: `${prefix}/${page.slug}`,
    lastmod: page.updated_at,
  }));
}
