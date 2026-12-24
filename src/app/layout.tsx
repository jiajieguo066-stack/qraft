import type { Metadata } from "next";
import { Fraunces, Plus_Jakarta_Sans } from "next/font/google";
import { brand } from "@/config/brand";
import { AnalyticsRuntime } from "@/components/analytics-runtime";
import { CookieBanner } from "@/components/cookie-banner";
import { Providers } from "@/components/providers";
import { getRequestLocale } from "@/lib/request";
import { hreflangMap, organizationJsonLd, siteUrl, softwareJsonLd } from "@/lib/seo";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-sans" });
const fraunces = Fraunces({ subsets: ["latin"], variable: "--font-display" });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: {
    default: `${brand.name} · ${brand.tagline}`,
    template: `%s · ${brand.name}`,
  },
  description: brand.description,
  alternates: {
    canonical: siteUrl(),
    languages: hreflangMap("/"),
  },
  openGraph: {
    title: `${brand.name} · ${brand.tagline}`,
    description: brand.description,
    url: siteUrl(),
    siteName: brand.name,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: `${brand.name} · ${brand.tagline}`,
    description: brand.description,
  },
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const locale = await getRequestLocale();
  return (
    <html lang={locale}>
      <head>
        <link rel="describedby" href="/llms.txt" />
      </head>
      <body className={`${jakarta.variable} ${fraunces.variable}`}>
        <Providers initialLocale={locale}>
          <AnalyticsRuntime />
          <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd()) }} />
          <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareJsonLd(locale)) }} />
          {children}
          <CookieBanner />
        </Providers>
      </body>
    </html>
  );
}
