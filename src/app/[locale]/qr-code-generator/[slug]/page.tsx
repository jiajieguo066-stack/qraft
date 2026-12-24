import { notFound } from "next/navigation";
import { SeoLanding } from "@/components/seo-landing";
import { isLocale } from "@/lib/i18n";
import { breadcrumbJsonLd, faqJsonLd, getUseCase, hreflangMap, localizedUseCase, organizationJsonLd, productJsonLd, siteUrl } from "@/lib/seo";
import { getQrPseoPage } from "@/lib/pseo";

export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) return {};
  const useCase = localizedUseCase(slug, locale);
  if (!useCase) return {};
  const path = `/qr-code-generator/${slug}`;
  return {
    title: useCase.title,
    description: useCase.description,
    alternates: { canonical: `${siteUrl()}/${locale}${path}`, languages: hreflangMap(path) },
  };
}

export default async function Page({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const useCase = localizedUseCase(slug, locale);
  const raw = getUseCase(slug);
  const page = getQrPseoPage(slug);
  if (!useCase || !raw || !page) notFound();
  const related = page.related_slugs
    .map((relatedSlug) => {
      const relatedPage = getQrPseoPage(relatedSlug);
      return relatedPage ? { slug: relatedSlug, label: relatedPage.h1 } : null;
    })
    .filter((item): item is { slug: string; label: string } => Boolean(item));
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd()) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd(raw.faqs)) }} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            breadcrumbJsonLd([
              { name: "Home", path: `/${locale}` },
              { name: "QR Code Generator", path: `/${locale}/qr-code-generator` },
              { name: page.h1, path: `/${locale}/qr-code-generator/${slug}` },
            ]),
          ),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(productJsonLd({ name: page.h1, description: page.meta_description, path: `/${locale}/qr-code-generator/${slug}` })),
        }}
      />
      <SeoLanding
        slug={slug}
        title={useCase.heading}
        blurb={useCase.blurb}
        faqs={raw.faqs}
        type={useCase.type}
        sections={page.unique_sections}
        related={related}
        updatedAt={page.updated_at}
        initialFields={page.generator.default_fields}
      />
    </>
  );
}
