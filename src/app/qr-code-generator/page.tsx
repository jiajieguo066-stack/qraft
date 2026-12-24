import Link from "next/link";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { listQrPseoPages } from "@/lib/pseo";
import { hreflangMap, siteUrl } from "@/lib/seo";

export const metadata = {
  title: "QR Code Generator",
  description: "Browse Qraft QR code generators for Wi-Fi, menus, vCards, PDFs, reviews, and more.",
  alternates: { canonical: `${siteUrl()}/qr-code-generator`, languages: hreflangMap("/qr-code-generator") },
};

export default function Page() {
  const pages = listQrPseoPages({ indexableOnly: true });
  return (
    <>
      <SiteHeader />
      <main className="shell" style={{ paddingBottom: 48 }}>
        <h1 className="display" style={{ fontSize: 48 }}>QR code generators</h1>
        <p className="muted">Pick a use case. Each page includes a live generator, FAQs, and print guidance.</p>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 12, marginTop: 24 }}>
          {pages.map((page) => (
            <Link key={page.slug} href={`/qr-code-generator/${page.slug}`} className="card" style={{ padding: 16 }}>
              <strong>{page.h1}</strong>
              <p className="muted" style={{ marginBottom: 0 }}>{page.primary_keyword}</p>
            </Link>
          ))}
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
