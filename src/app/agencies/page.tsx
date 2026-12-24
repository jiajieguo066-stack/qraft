import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { hreflangMap, siteUrl } from "@/lib/seo";

export const metadata = {
  title: "White-Label QR Code Platform for Agencies | Qraft",
  description: "Manage QR codes, dynamic links and scan analytics for multiple clients under your own brand. Qraft agency plans: Teams $49/month and white-label $129/month.",
  alternates: { canonical: `${siteUrl()}/agencies`, languages: hreflangMap("/agencies") },
};

export default function AgenciesPage() {
  return (
    <>
      <SiteHeader />
      <main className="shell" style={{ paddingBottom: 48 }}>
        <h1 className="display" style={{ fontSize: 48 }}>White-label QR codes for agencies</h1>
        <p className="muted" style={{ maxWidth: 760, lineHeight: 1.7 }}>
          Create, manage and report on QR codes and smart links for all your clients in one place, with your own branding and domain.
        </p>
        <div style={{ display: "flex", gap: 10, marginTop: 18, flexWrap: "wrap" }}>
          <a className="btn btn-accent" href="/pricing">Start with an agency plan</a>
          <a className="btn btn-ghost" href="mailto:hello@qraft.app?subject=Agency%20volume">Talk to us about client volume</a>
        </div>

        <h2 style={{ marginTop: 36 }}>Plans</h2>
        <table className="card" style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              <th align="left" style={{ padding: 12 }}>Plan</th>
              <th align="left" style={{ padding: 12 }}>Price</th>
              <th align="left" style={{ padding: 12 }}>Includes</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td style={{ padding: 12 }}>Teams</td>
              <td style={{ padding: 12 }}>$49/month</td>
              <td style={{ padding: 12 }}>Team workspace, custom short-link domain, up to 20 client spaces</td>
            </tr>
            <tr>
              <td style={{ padding: 12 }}>Agency white-label</td>
              <td style={{ padding: 12 }}>$129/month</td>
              <td style={{ padding: 12 }}>Everything in Teams, plus white-label dashboard, custom domain and bulk CSV generation, up to 100 client spaces</td>
            </tr>
          </tbody>
        </table>

        <h2>Why agencies use Qraft</h2>
        <ul className="muted" style={{ lineHeight: 1.8 }}>
          <li><strong>One workspace per client.</strong> Keep each client's codes, links and analytics separate.</li>
          <li><strong>Your brand, not ours.</strong> Use your logo and domain on client-facing dashboards and short links.</li>
          <li><strong>Dynamic codes for campaigns.</strong> Update destinations after printing and report scan results to clients.</li>
          <li><strong>Bulk creation.</strong> Generate many codes from a CSV for packaging, events or multi-location clients.</li>
          <li><strong>Design that scans.</strong> Custom and AI art styles with a readability check before delivery.</li>
        </ul>

        <h2>Example agency workflow</h2>
        <ol className="muted" style={{ lineHeight: 1.8 }}>
          <li>Create a client workspace and apply the client's branding.</li>
          <li>Generate dynamic QR codes for menus, packaging, signage or campaigns.</li>
          <li>Share scan reports with the client and update destinations as campaigns change.</li>
        </ol>

        <h2>Agency FAQ</h2>
        <p><strong>Can I use my own domain for short links?</strong> Yes. Agency plans support custom domains.</p>
        <p><strong>Can I remove Qraft branding?</strong> Yes, on the Agency white-label plan.</p>
        <p><strong>Can I create QR codes in bulk?</strong> Yes. The Agency white-label plan includes bulk CSV generation.</p>
        <p><strong>Can I switch plans later?</strong> Yes. Upgrade or downgrade from billing settings.</p>

        <p style={{ marginTop: 28 }}>
          <a className="btn btn-accent" href="/pricing">Launch client QR campaigns under your brand → Start with an agency plan</a>
        </p>
      </main>
      <SiteFooter />
    </>
  );
}
