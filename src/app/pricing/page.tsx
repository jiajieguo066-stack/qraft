import { PricingPage } from "@/components/pricing-page";
import { pricingProductJsonLd } from "@/lib/seo";

export const metadata = { title: "Pricing" };

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(pricingProductJsonLd()) }} />
      <PricingPage />
    </>
  );
}
