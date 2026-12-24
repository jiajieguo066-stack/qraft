import Link from "next/link";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { listBarcodePseoPages } from "@/lib/pseo";
import { hreflangMap, siteUrl } from "@/lib/seo";

export const metadata = {
  title: "Barcode Generator",
  description: "Generate CODE128, EAN-13, UPC-A, and other barcodes as print-ready SVG.",
  alternates: { canonical: `${siteUrl()}/barcode-generator`, languages: hreflangMap("/barcode-generator") },
};

export default function Page() {
  const pages = listBarcodePseoPages({ indexableOnly: true });
  return (
    <>
      <SiteHeader />
      <main className="shell" style={{ paddingBottom: 48 }}>
        <h1 className="display" style={{ fontSize: 48 }}>Barcode generators</h1>
        <p className="muted">Choose a symbology. Each page validates the value and renders a downloadable barcode.</p>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 12, marginTop: 24 }}>
          {pages.map((page) => (
            <Link key={page.slug} href={`/barcode-generator/${page.slug}`} className="card" style={{ padding: 16 }}>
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
