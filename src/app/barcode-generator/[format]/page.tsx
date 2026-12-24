import { notFound } from "next/navigation";
import { BarcodeLanding } from "@/components/barcode-landing";
import { barcodeBcidFromPage, barcodePseoSlugs, getBarcodePseoPage } from "@/lib/pseo";
import { PUBLIC_BARCODE_DEFAULTS } from "@/lib/barcode";
import { breadcrumbJsonLd, faqJsonLd, hreflangMap, organizationJsonLd, productJsonLd, siteUrl } from "@/lib/seo";

export function generateStaticParams() {
  return barcodePseoSlugs.map((format) => ({ format }));
}

export async function generateMetadata({ params }: { params: Promise<{ format: string }> }) {
  const { format } = await params;
  const page = getBarcodePseoPage(format);
  if (!page) return {};
  const path = `/barcode-generator/${page.slug}`;
  return {
    title: page.title,
    description: page.meta_description,
    alternates: { canonical: `${siteUrl()}${path}`, languages: hreflangMap(path) },
    openGraph: { title: page.title, description: page.meta_description, url: `${siteUrl()}${path}` },
  };
}

export default async function Page({ params }: { params: Promise<{ format: string }> }) {
  const { format } = await params;
  const page = getBarcodePseoPage(format);
  if (!page) notFound();
  const related = page.related_slugs
    .map((slug) => {
      const relatedPage = getBarcodePseoPage(slug);
      return relatedPage ? { slug, label: relatedPage.h1 } : null;
    })
    .filter((item): item is { slug: string; label: string } => Boolean(item));
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd()) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd(page.faq)) }} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            breadcrumbJsonLd([
              { name: "Home", path: "/" },
              { name: "Barcode Generator", path: "/barcode-generator" },
              { name: page.h1, path: `/barcode-generator/${page.slug}` },
            ]),
          ),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(productJsonLd({ name: page.h1, description: page.meta_description, path: `/barcode-generator/${page.slug}` })),
        }}
      />
      <BarcodeLanding
        title={page.h1}
        blurb={page.intro_answer}
        faqs={page.faq}
        sections={page.unique_sections}
        format={page.generator.barcode_format || page.slug}
        defaultValue={page.generator.default_fields?.value || PUBLIC_BARCODE_DEFAULTS[page.slug] || "QRAFT"}
        related={related}
        updatedAt={page.updated_at}
        slug={page.slug}
        bcid={barcodeBcidFromPage(page)}
      />
    </>
  );
}
