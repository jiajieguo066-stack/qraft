import { notFound } from "next/navigation";
import { SeoLanding } from "@/components/seo-landing";
import { isLocale } from "@/lib/i18n";
import { faqJsonLd, getUseCase, hreflangMap, localizedUseCase, siteUrl } from "@/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) return {};
  const useCase = localizedUseCase(slug, locale);
  if (!useCase) return {};
  const path = `/qr-code-generator/${slug}`;
  return {
    title: useCase.title,
    description: useCase.blurb,
    alternates: { canonical: `${siteUrl()}/${locale}${path}`, languages: hreflangMap(path) },
  };
}

export default async function Page({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const useCase = localizedUseCase(slug, locale);
  const raw = getUseCase(slug);
  if (!useCase || !raw) notFound();
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd(raw.faqs)) }} />
      <SeoLanding slug={slug} title={useCase.heading} blurb={useCase.blurb} faqs={raw.faqs} type={useCase.type} />
    </>
  );
}
