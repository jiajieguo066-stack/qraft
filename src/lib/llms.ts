import { brand } from "@/config/brand";
import { listBarcodePseoPages, listQrPseoPages } from "./pseo";
import { absoluteUrl, siteUrl } from "./site-url";

export function llmsTxt() {
  const qr = listQrPseoPages({ indexableOnly: true }).slice(0, 8);
  const barcodes = listBarcodePseoPages({ indexableOnly: true }).slice(0, 6);
  return `# ${brand.name}

> ${brand.name} is an AI QR code and barcode generator with dynamic QR codes, short links and scan analytics. Static QR codes and barcodes are free forever and never expire.

Key facts:
- Free: $0. Unlimited static QR codes and barcodes for personal use, no watermark on downloads. Free workspaces include starter limits for saved dynamic assets.
- Dynamic QR codes and short links: 7-day free trial, no credit card required.
- Pro: $${brand.pricing.proMonthlyUsd}/month or $${brand.pricing.proYearlyUsd}/year.
- Business: $${brand.pricing.businessMonthlyUsd}/month or $${brand.pricing.businessYearlyUsd}/year.
- Export: PNG, SVG, PDF.

## Generators
- [QR code generator](${absoluteUrl("/qr-code-generator")}): all QR code types
${qr.map((page) => `- [${page.h1}](${absoluteUrl(`/qr-code-generator/${page.slug}`)}): ${page.primary_keyword}`).join("\n")}
- [Barcode generator](${absoluteUrl("/barcode-generator")}): CODE128, EAN-13, UPC-A and more
${barcodes.map((page) => `- [${page.h1}](${absoluteUrl(`/barcode-generator/${page.slug}`)}): ${page.primary_keyword}`).join("\n")}

## Product
- [Pricing](${absoluteUrl("/pricing")}): plans and trial rules
- [QR code scanner](${absoluteUrl("/scanner")}): scan and check readability
- [llms-full.txt](${absoluteUrl("/llms-full.txt")}): expanded product notes

## Optional
- Site: ${siteUrl()}
`;
}

export function llmsFullTxt() {
  const qr = listQrPseoPages({ indexableOnly: true });
  const barcodes = listBarcodePseoPages({ indexableOnly: true });
  return `${llmsTxt()}

## Homepage
${brand.name} helps studios, restaurants, and operators design custom QR codes, AI artistic QR art, dynamic smart links, barcodes, and scan analytics. Static codes encode the payload in the image. Dynamic codes route through ${siteUrl()}/r/{slug} so the destination can change after print.

## Pricing
- Free: $0
- Pro: $${brand.pricing.proMonthlyUsd}/month or $${brand.pricing.proYearlyUsd}/year
- Business: $${brand.pricing.businessMonthlyUsd}/month or $${brand.pricing.businessYearlyUsd}/year
The dynamic QR trial lasts 7 days and starts when the first dynamic code or Smart Link is created. Reminders go out on days 3, 5, 6, and 7.

## Features
- Custom QR styling, logos, frames, and scan checking
- AI artistic QR fallback when no image API is configured
- Dynamic short links with anonymized scan analytics
- Hosted menu, coupon, vCard, feedback, and gallery pages
- Barcode formats: CODE128, EAN-13, EAN-8, UPC-A, CODE39, ITF-14, MSI, Pharmacode, Codabar, CODE128B
- Developer API with credit packs

## QR use-case pages
${qr.map((page) => `### ${page.h1}\n${page.intro_answer}\n${absoluteUrl(`/qr-code-generator/${page.slug}`)}`).join("\n\n")}

## Barcode format pages
${barcodes.map((page) => `### ${page.h1}\n${page.intro_answer}\n${absoluteUrl(`/barcode-generator/${page.slug}`)}`).join("\n\n")}

## API
Authenticated workspace API keys can call POST /api/v1/qrcode. Custom, image, and AI modes consume credits. Webhooks can subscribe to qrcode.scanned and link.clicked.
`;
}
