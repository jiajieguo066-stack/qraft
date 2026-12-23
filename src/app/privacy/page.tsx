import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { brand } from "@/config/brand";

export const metadata = { title: "Privacy" };

export default function PrivacyPage() {
  return (
    <>
      <SiteHeader />
      <main className="shell" style={{ paddingBottom: 48, maxWidth: 760 }}>
        <h1 className="display" style={{ fontSize: 48 }}>Privacy</h1>
        <p>{brand.name} stores account, workspace, and QR assets in a local SQLite database. Scan analytics are anonymized: we record timestamp, device class, OS, browser, referrer, and UTM parameters. Raw IP addresses are never stored; a keyed hash is kept only for abuse resistance.</p>
        <p>Essential cookies keep you signed in and remember language. Optional analytics cookies stay off until you accept them in the preference banner.</p>
        <p>You can export workspace data or delete a workspace from Settings. Contact {brand.supportEmail} for privacy requests.</p>
      </main>
      <SiteFooter />
    </>
  );
}
