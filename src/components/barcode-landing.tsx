import { BarcodeWidget } from "./barcode-widget";
import { PseoArticle } from "./pseo-article";

export function BarcodeLanding({
  title,
  blurb,
  faqs,
  sections,
  format,
  defaultValue,
  related,
  updatedAt,
  slug,
  bcid,
}: {
  title: string;
  blurb: string;
  faqs: { q: string; a: string }[];
  sections: { heading: string; body: string }[];
  format: string;
  defaultValue: string;
  related: { slug: string; label: string }[];
  updatedAt: string;
  slug: string;
  bcid: string;
}) {
  return (
    <PseoArticle
      h1={title}
      intro={blurb}
      generator={<BarcodeWidget slug={slug} format={format} bcid={bcid} defaultValue={defaultValue} />}
      sections={sections}
      faqs={faqs}
      related={related}
      relatedPrefix="/barcode-generator"
      updatedAt={updatedAt}
    />
  );
}
