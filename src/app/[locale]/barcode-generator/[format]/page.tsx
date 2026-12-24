import { notFound } from "next/navigation";
import { BarcodeLanding } from "@/components/barcode-landing";
import { isLocale } from "@/lib/i18n";
import { barcodeFormatFromSlug, getBarcodePseoPage } from "@/lib/pseo";
import { breadcrumbJsonLd, faqJsonLd, hreflangMap, organizationJsonLd, productJsonLd, siteUrl } from "@/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ locale: string; format: string }> }) {
  const { locale, format } = await params;
  if (!isLocale(locale)) return {};
  const page = getBarcodePseoPage(format);
  if (!page) return {};
  const path = `/barcode-generator/${page.slug}`;
  return {
    title: page.title,
    description: page.meta_description,
    alternates: { canonical: `${siteUrl()}/${locale}${path}`, languages: hreflangMap(path) },
  };
}

export default async function Page({ params }: { params: Promise<{ locale: string; format: string }> }) {
  const { locale, format } = await params;
  if (!isLocale(locale)) notFound();
  const page = getBarcodePseoPage(format);
  const barcodeFormat = barcodeFormatFromSlug(format);
  if (!page || !barcodeFormat) notFound();
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd()) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd(page.faq)) }} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            breadcrumbJsonLd([
              { name: "Home", path: `/${locale}` },
              { name: "Barcode Generator", path: `/${locale}/barcode-generator/${page.slug}` },
              { name: page.h1, path: `/${locale}/barcode-generator/${page.slug}` },
            ]),
          ),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(productJsonLd({ name: page.h1, description: page.meta_description, path: `/${locale}/barcode-generator/${page.slug}` })),
        }}
      />
      <BarcodeLanding
        title={page.h1}
        blurb={page.intro_answer}
        faqs={page.faq}
        sections={page.unique_sections}
        format={barcodeFormat}
        defaultValue={page.generator.default_fields?.value || "QRAFT"}
        related={[]}
        updatedAt={page.updated_at}
      />
    </>
  );
}
