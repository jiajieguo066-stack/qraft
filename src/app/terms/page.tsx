import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { brand } from "@/config/brand";

export const metadata = { title: "Terms" };

export default function TermsPage() {
  return (
    <>
      <SiteHeader />
      <main className="shell" style={{ paddingBottom: 48, maxWidth: 760 }}>
        <h1 className="display" style={{ fontSize: 48 }}>Terms</h1>
        <p>{brand.name} provides QR, barcode, smart link, and analytics tools. Static codes encode data directly and do not expire. Dynamic codes and Smart Links include a 7-day trial that starts on first use, then require Premium to keep redirecting.</p>
        <p>You are responsible for destination content. Phishing, malware, and deceptive redirects are prohibited and may be blocked.</p>
        <p>Premium and API credit packs are billed in the selected currency. Taxes may apply. Demo checkout is available when Stripe is not configured.</p>
      </main>
      <SiteFooter />
    </>
  );
}
