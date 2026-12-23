import { notFound } from "next/navigation";
import { SeoLanding } from "@/components/seo-landing";
import { faqJsonLd, getUseCase, hreflangMap, localizedUseCase, siteUrl } from "@/lib/seo";
import { getRequestLocale } from "@/lib/request";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const locale = await getRequestLocale();
  const useCase = localizedUseCase(slug, locale);
  if (!useCase) return {};
  const path = `/qr-code-generator/${slug}`;
  return {
    title: useCase.title,
    description: useCase.blurb,
    alternates: { canonical: `${siteUrl()}${path}`, languages: hreflangMap(path) },
    openGraph: { title: useCase.title, description: useCase.blurb, url: `${siteUrl()}${path}` },
  };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const locale = await getRequestLocale();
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
