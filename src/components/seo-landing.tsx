import { PseoArticle } from "./pseo-article";
import { QrStudio } from "./qr-studio";

export function SeoLanding({
  title,
  blurb,
  faqs,
  type,
  sections = [],
  related = [],
  updatedAt,
  initialFields,
}: {
  slug?: string;
  title: string;
  blurb: string;
  faqs: { q: string; a: string }[];
  type: string;
  sections?: { heading: string; body: string }[];
  related?: { slug: string; label: string }[];
  updatedAt?: string;
  initialFields?: Record<string, string>;
}) {
  return (
    <PseoArticle
      h1={title}
      intro={blurb}
      generator={<QrStudio initialType={type} initialFields={initialFields} />}
      sections={sections}
      faqs={faqs}
      related={related}
      relatedPrefix="/qr-code-generator"
      updatedAt={updatedAt}
    />
  );
}
