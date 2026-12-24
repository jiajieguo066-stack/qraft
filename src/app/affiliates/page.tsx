import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { hreflangMap, siteUrl } from "@/lib/seo";

export const metadata = {
  title: "Qraft Affiliate Program – 25% to 30% Lifetime Commission",
  description: "Join the Qraft affiliate program and earn 25% lifetime recurring commission, upgraded to 30%. 90-day cookie, monthly payouts, $50 minimum payout.",
  alternates: { canonical: `${siteUrl()}/affiliates`, languages: hreflangMap("/affiliates") },
};

export default function AffiliatesPage() {
  return (
    <>
      <SiteHeader />
      <main className="shell" style={{ paddingBottom: 48 }}>
        <h1 className="display" style={{ fontSize: 48 }}>Earn 25%–30% lifetime commission with Qraft</h1>
        <p className="muted" style={{ maxWidth: 760, lineHeight: 1.7 }}>
          Recommend Qraft to businesses, creators and agencies that need QR codes, and earn recurring commission for as long as your referrals stay subscribed.
        </p>
        <div style={{ display: "flex", gap: 10, marginTop: 18, flexWrap: "wrap" }}>
          <a className="btn btn-accent" href="mailto:hello@qraft.app?subject=Affiliate%20application">Become an affiliate</a>
          <a className="btn btn-ghost" href="#how-it-works">See how it works</a>
        </div>

        <h2 style={{ marginTop: 36 }}>Commission tiers</h2>
        <table className="card" style={{ width: "100%", borderCollapse: "collapse", padding: 12 }}>
          <thead>
            <tr>
              <th align="left" style={{ padding: 12 }}>Tier</th>
              <th align="left" style={{ padding: 12 }}>Commission</th>
              <th align="left" style={{ padding: 12 }}>How to qualify</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td style={{ padding: 12 }}>Standard</td>
              <td style={{ padding: 12 }}>25% lifetime recurring</td>
              <td style={{ padding: 12 }}>All approved affiliates start here</td>
            </tr>
            <tr>
              <td style={{ padding: 12 }}>Partner</td>
              <td style={{ padding: 12 }}>30% lifetime recurring</td>
              <td style={{ padding: 12 }}>10+ paying customers, or $500+ referred MRR, in the last 90 days</td>
            </tr>
          </tbody>
        </table>
        <p className="muted">The upgrade applies to commissions earned after you qualify.</p>

        <h2>Program terms at a glance</h2>
        <ul className="muted" style={{ lineHeight: 1.8 }}>
          <li><strong>Recurring:</strong> commission on every subscription payment from your referrals, for the lifetime of the subscription.</li>
          <li><strong>Cookie:</strong> 90 days.</li>
          <li><strong>Payouts:</strong> monthly, once approved commissions reach $50. Balances below $50 roll over.</li>
          <li><strong>Approval hold:</strong> commissions are approved after a 30-day hold to cover refunds.</li>
          <li><strong>Refunds and chargebacks:</strong> the related commission is reversed.</li>
        </ul>

        <h2 id="how-it-works">How it works</h2>
        <ol className="muted" style={{ lineHeight: 1.8 }}>
          <li><strong>Apply.</strong> Sign up for the affiliate program and get your unique referral link.</li>
          <li><strong>Share.</strong> Add your link to tutorials, reviews, newsletters, videos or client recommendations.</li>
          <li><strong>Earn.</strong> When someone signs up through your link within 90 days and subscribes, you earn commission on their payments.</li>
        </ol>

        <h2>Who it's for</h2>
        <ul className="muted" style={{ lineHeight: 1.8 }}>
          <li>Marketing, design and small-business bloggers and YouTubers</li>
          <li>Agencies and freelancers who create QR codes for clients</li>
          <li>Newsletter writers covering SaaS tools and side businesses</li>
          <li>Communities for restaurants, real estate, events and retail</li>
        </ul>

        <h2>Affiliate FAQ</h2>
        <p><strong>How long do I earn commission?</strong> For as long as your referred customer keeps a paid subscription.</p>
        <p><strong>When do I get paid?</strong> Monthly, once your approved balance reaches $50.</p>
        <p><strong>How long is the referral cookie?</strong> 90 days.</p>
        <p><strong>Can I refer myself?</strong> No. Self-referrals are not eligible for commission.</p>
        <p><strong>Can I bid on the Qraft brand name in ads?</strong> Please don't bid on "Qraft" or misspellings in paid search. Other promotion is welcome within our program terms.</p>

        <p style={{ marginTop: 28 }}>
          <a className="btn btn-accent" href="mailto:hello@qraft.app?subject=Affiliate%20application">Start earning with Qraft → Become an affiliate</a>
        </p>
      </main>
      <SiteFooter />
    </>
  );
}
