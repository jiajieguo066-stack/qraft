import fs from "fs";
import path from "path";

const updated = "2026-12-24";

const qrPages = [
  page("url", "url", "URL QR Code Generator", "url qr code", ["website qr code", "link qr code"], "Turn any website URL into a branded QR code that can stay static or become a dynamic short link you can retarget after print.", "dynamic"),
  page("wifi", "wifi", "WiFi QR Code Generator", "wifi qr code", ["wifi qr", "share wifi password"], "Create a Wi-Fi QR code guests can scan to join a network without typing the password. Credentials stay in the pattern, so the code never expires.", "static"),
  page("vcard", "vcard", "vCard QR Code Generator", "vcard qr code", ["contact qr code", "digital business card qr"], "Put a contact card on packaging or a badge. Scanners can save the vCard or open a hosted profile with a one-tap .vcf download.", "static"),
  page("pdf", "pdf", "PDF QR Code Generator", "pdf qr code", ["document qr code", "menu pdf qr"], "Share menus, lookbooks, and spec sheets with a PDF QR code. Dynamic PDF codes can point at a new file later without reprinting.", "dynamic"),
  page("restaurant-menu", "restaurant-menu", "Restaurant Menu QR Code Generator", "restaurant menu qr code", ["digital menu qr", "qr menu"], "Publish a mobile menu page and print a QR that stays current when specials, prices, or sold-out dishes change.", "dynamic"),
  page("google-reviews", "google-reviews", "Google Reviews QR Code Generator", "google review qr code", ["review qr code", "google rating qr"], "Send happy customers straight to your Google review form with a branded QR code on receipts, tables, and packaging.", "dynamic"),
  page("whatsapp", "whatsapp", "WhatsApp QR Code Generator", "whatsapp qr code", ["wa.me qr", "chat qr code"], "Open a WhatsApp chat with a prefilled message from a single scan. Useful for support desks, bookings, and storefronts.", "dynamic"),
  page("instagram", "instagram", "Instagram QR Code Generator", "instagram qr code", ["ig qr code", "social qr"], "Grow a profile or campaign with a styled Instagram QR code for packaging, events, and storefront windows.", "dynamic"),
  page("email", "email", "Email QR Code Generator", "email qr code", ["mailto qr", "contact email qr"], "Let scanners open a prefilled email with subject and body already written, without typing an address.", "static"),
  page("sms", "sms", "SMS QR Code Generator", "sms qr code", ["text message qr", "sms link qr"], "Start a text conversation with a prefilled SMS QR code for support, RSVPs, and campaign replies.", "static"),
  page("event", "event", "Event QR Code Generator", "event qr code", ["calendar qr code", "vevent qr"], "Share a calendar event with title, time, and location so guests can save it in one scan.", "static"),
  page("coupon", "coupon", "Coupon QR Code Generator", "coupon qr code", ["promo qr code", "discount qr"], "Publish a hosted coupon page with a redeemable code, expiry, and scan tracking for in-store offers.", "dynamic"),
  page("text", "text", "Text QR Code Generator", "text qr code", ["plain text qr", "message qr code"], "Encode a short note, serial number, or instruction directly in a static QR code that works offline and never expires.", "static"),
  page("phone", "phone", "Phone QR Code Generator", "phone number qr code", ["call qr code", "tel qr"], "Let customers start a phone call from a poster or business card without typing the number.", "static"),
  page("youtube", "youtube", "YouTube QR Code Generator", "youtube qr code", ["video qr code", "channel qr"], "Send scanners to a YouTube video, playlist, or channel from packaging, classrooms, and event signage.", "dynamic"),
  page("location", "location", "Location QR Code Generator", "location qr code", ["google maps qr", "address qr code"], "Open a map pin or directions from a printed code on invitations, storefronts, and delivery inserts.", "dynamic"),
  page("feedback", "feedback", "Feedback QR Code Generator", "feedback qr code", ["survey qr", "rating qr code"], "Collect a rating and comment on a hosted feedback page, then review responses in the workspace.", "dynamic"),
  page("gallery", "gallery", "Image Gallery QR Code Generator", "image gallery qr code", ["photo qr code", "portfolio qr"], "Share a hosted image gallery from a single QR code on lookbooks, real-estate flyers, and event recaps.", "dynamic"),
  page("smart-link", "smart-link", "Smart Link QR Code Generator", "link in bio qr code", ["bio qr code", "smart link qr"], "Send scanners to a hosted bio page with multiple destinations, then edit the page without reprinting the code.", "dynamic"),
  page("crypto", "crypto", "Crypto QR Code Generator", "bitcoin qr code", ["crypto wallet qr", "ethereum qr code"], "Encode a wallet address and optional amount so payers can scan instead of copying a long string.", "static"),
  page("facebook", "url", "Facebook QR Code Generator", "facebook qr code", ["fb page qr", "facebook link qr"], "Point a branded QR code at a Facebook page, group, or campaign URL and update the destination later if the campaign moves.", "dynamic"),
  page("linkedin", "url", "LinkedIn QR Code Generator", "linkedin qr code", ["linkedin profile qr", "resume qr code"], "Share a LinkedIn profile or company page from a badge, resume, or conference booth with a scan-friendly QR code.", "dynamic"),
  page("tiktok", "url", "TikTok QR Code Generator", "tiktok qr code", ["tiktok profile qr", "short video qr"], "Send scanners to a TikTok profile or campaign video from packaging and event signage.", "dynamic"),
  page("app-download", "url", "App Download QR Code Generator", "app download qr code", ["app store qr", "play store qr"], "Route scanners to an App Store or Play Store listing, or to a smart link that chooses the right store.", "dynamic"),
  page("google-maps", "location", "Google Maps QR Code Generator", "google maps qr code", ["maps qr", "directions qr code"], "Open Google Maps directions to a store, venue, or pickup point from a printed QR code.", "dynamic"),
  page("paypal", "url", "PayPal QR Code Generator", "paypal qr code", ["payment qr code", "donate paypal qr"], "Share a PayPal.me or checkout link as a QR code for invoices, tip jars, and donation signs.", "dynamic"),
  page("calendar", "event", "Calendar QR Code Generator", "calendar qr code", ["add to calendar qr", "ics qr code"], "Let guests add a meeting, class, or launch event to their calendar with one scan.", "static"),
  page("file-download", "pdf", "File Download QR Code Generator", "file download qr code", ["download qr code", "document download qr"], "Share a hosted file or download URL with a dynamic QR code you can retarget when the asset changes.", "dynamic"),
  page("video", "youtube", "Video QR Code Generator", "video qr code", ["mp4 qr code", "product video qr"], "Send scanners to a product video, tutorial, or hosted clip from packaging and manuals.", "dynamic"),
  page("booking", "url", "Booking QR Code Generator", "booking qr code", ["appointment qr code", "reservation qr"], "Send scanners to a booking page for appointments, tables, or classes, and keep the printed code stable while the calendar changes.", "dynamic"),
];

const barcodePages = [
  barcode("code128", "CODE128", "CODE128", "CODE 128 Barcode Generator", "code 128 barcode", ["code128 generator", "shipping barcode"], "CODE128 is a compact linear barcode for inventory, shipping labels, and internal SKUs. It encodes letters, numbers, and symbols."),
  barcode("ean-13", "EAN13", "EAN-13", "EAN-13 Barcode Generator", "ean 13 barcode", ["ean13 generator", "retail barcode"], "EAN-13 is the retail barcode used on most consumer products outside North America. It encodes 12 digits plus a check digit."),
  barcode("ean-8", "EAN8", "EAN-8", "EAN-8 Barcode Generator", "ean 8 barcode", ["ean8 generator", "small product barcode"], "EAN-8 is a shorter retail barcode for small packages where a full EAN-13 will not fit."),
  barcode("upc-a", "UPC", "UPC-A", "UPC-A Barcode Generator", "upc barcode", ["upc-a generator", "us retail barcode"], "UPC-A is the 12-digit retail barcode used on products sold in the United States and Canada."),
  barcode("code39", "CODE39", "CODE39", "CODE39 Barcode Generator", "code 39 barcode", ["code39 generator", "logistics barcode"], "CODE39 is a widely supported industrial barcode for badges, assets, and warehouse labels."),
  barcode("itf-14", "ITF14", "ITF-14", "ITF-14 Barcode Generator", "itf 14 barcode", ["itf14 generator", "carton barcode"], "ITF-14 marks cartons and cases in logistics. It encodes a 14-digit GTIN for outer packaging."),
  barcode("msi", "MSI", "MSI", "MSI Barcode Generator", "msi barcode", ["msi plessey", "inventory msi"], "MSI, also called Modified Plessey, is used for warehouse shelf labels and inventory control."),
  barcode("pharmacode", "pharmacode", "Pharmacode", "Pharmacode Barcode Generator", "pharmacode barcode", ["pharma barcode", "pharmaceutical code"], "Pharmacode is a pharmaceutical packaging barcode designed for high-speed production lines."),
  barcode("codabar", "codabar", "Codabar", "Codabar Barcode Generator", "codabar barcode", ["codabar generator", "library barcode"], "Codabar is used in libraries, blood banks, and photo labs because it is simple to print and scan."),
  barcode("code128b", "CODE128B", "CODE128B", "CODE128B Barcode Generator", "code 128b barcode", ["code128 subset b", "ascii barcode"], "CODE128B is the Code 128 subset for mixed-case ASCII text, useful when labels include letters and punctuation."),
];

function page(slug, qrType, h1, keyword, secondary, intro, kind) {
  const related = ["wifi", "url", "vcard", "pdf", "restaurant-menu"].filter((item) => item !== slug).slice(0, 4);
  return {
    slug,
    locale: "en",
    page_type: "qr_use_case",
    primary_keyword: keyword,
    secondary_keywords: secondary,
    title: `${h1} – Free, No Sign-up | Qraft`,
    meta_description: intro.slice(0, 155),
    h1,
    intro_answer: `${intro} Static ${keyword} patterns store the payload in the image and keep working without a subscription. Dynamic codes add editable destinations, short links, and anonymized scan analytics, with a 7-day trial that starts only when the first dynamic code is created.`,
    unique_sections: [
      {
        heading: `When to use a ${h1.replace(" Generator", "")}`,
        body: `${h1.replace(" Generator", "s")} are useful when someone needs to act quickly from a phone camera: join a network, open a page, save a contact, or start a conversation. Print the code on packaging, table tents, badges, or invoices, then keep the destination current if you chose a dynamic code. Qraft renders a live preview, checks contrast and quiet zone, and lets you download PNG, SVG, or PDF without a watermark on static exports.`,
      },
      {
        heading: "How to create the code",
        body: `Open the generator on this page, confirm the ${qrType} fields, and adjust colors, dots, and an optional center logo. Run the scan check before download so low-contrast palettes do not ship. If the use case is dynamic, create a free workspace to save the short link, start the 7-day trial, and edit the destination later without reprinting. Static codes never start a trial and never expire.`,
      },
      {
        heading: "Print and placement tips",
        body: `Keep a quiet zone of at least four modules, avoid stretching the code, and test the printed piece under the lighting customers will actually use. Dark modules on a light background scan more reliably than inverted palettes. For storefronts and menus, place the code at a comfortable standing height and add a short caption such as “Scan to open.” Dynamic codes should use a high-contrast style because they often appear smaller on receipts and shelf talkers.`,
      },
    ],
    faq: [
      { q: `Do ${keyword}s expire?`, a: kind === "static" ? "No. Static codes store the content in the image and keep working without an account or subscription." : "The printed pattern does not expire. Dynamic routing stays live during the 7-day trial and on a paid Pro or Business plan." },
      { q: "Can I customize colors and add a logo?", a: "Yes. Custom, AI Art, and Image modes support brand colors, dot styles, corner eyes, and a center logo with high error correction." },
      { q: "Is a credit card required to try dynamic codes?", a: "No. The 7-day dynamic QR trial starts when you create the first dynamic code or Smart Link, and static codes remain free." },
      { q: "Which download formats are available?", a: "You can download PNG, SVG, WebP, and PDF. SVG is the best choice for print because it stays sharp at any size." },
    ],
    related_slugs: related,
    quality_status: "indexable",
    translation_status: { en: "indexable" },
    updated_at: updated,
    generator: { qr_type: qrType, default_fields: defaultFields(qrType, slug) },
  };
}

function defaultFields(qrType, slug) {
  if (qrType === "wifi") return { ssid: "HarborGuest", password: "welcome-guest", encryption: "WPA" };
  if (qrType === "vcard") return { firstName: "Mira", lastName: "Chen", phone: "+14155550148", email: "hello@example.com" };
  if (slug === "facebook") return { url: "https://facebook.com/qraft" };
  if (slug === "linkedin") return { url: "https://linkedin.com/company/qraft" };
  if (slug === "tiktok") return { url: "https://tiktok.com/@qraft" };
  if (slug === "app-download") return { url: "https://example.com/app" };
  if (slug === "paypal") return { url: "https://paypal.me/qraft" };
  if (slug === "booking") return { url: "https://example.com/book" };
  return { url: "https://example.com" };
}

function barcode(slug, format, label, h1, keyword, secondary, intro) {
  const related = ["code128", "ean-13", "upc-a", "code39"].filter((item) => item !== slug).slice(0, 3);
  return {
    slug,
    locale: "en",
    page_type: "barcode_format",
    primary_keyword: keyword,
    secondary_keywords: secondary,
    title: `${h1} – Free Download | Qraft`,
    meta_description: intro.slice(0, 155),
    h1,
    intro_answer: `${intro} Qraft generates a scan-ready ${label} barcode in the browser-facing studio, validates the value for that symbology, and lets you download a clean SVG for labels, packaging, and inventory sheets. Static barcodes stay free and do not expire.`,
    unique_sections: [
      {
        heading: `What ${label} is used for`,
        body: `${intro} Choose this format when scanners, retailers, or warehouse systems already expect ${label}. Using the wrong symbology is a common reason a printed label fails at checkout or receiving, so match the format your partners require before you print a batch.`,
      },
      {
        heading: "How to generate and validate the barcode",
        body: `Enter a value that matches the ${label} rules, preview the bars, and download the SVG. Qraft checks digit length and character set before rendering. For retail codes, include the check digit or let the encoder calculate it from the payload. Print at a size that keeps narrow bars readable, and leave quiet zones on both sides of the symbol.`,
      },
      {
        heading: "Print quality checklist",
        body: `Use solid black bars on a white background unless a scanner vendor specifies otherwise. Avoid placing barcodes across folds, seams, or glossy glare. After printing, scan a sample with the same hardware your team or retailer uses. If the label will sit next to a QR code, keep the two symbols separated so cameras do not lock onto the wrong target.`,
      },
    ],
    faq: [
      { q: `Is the ${label} generator free?`, a: "Yes. Static barcode generation and SVG download are free. Saving barcodes to a workspace is available after sign-in, with higher limits on paid plans." },
      { q: `What values does ${label} accept?`, a: intro },
      { q: "Can I download an SVG for print?", a: "Yes. The generator returns an SVG that stays sharp on labels, packaging, and spec sheets." },
      { q: "Do generated barcodes expire?", a: "No. A barcode is an image of the encoded value. It keeps scanning as long as the print remains readable." },
    ],
    related_slugs: related,
    quality_status: "indexable",
    translation_status: { en: "indexable" },
    updated_at: updated,
    generator: { barcode_format: format, default_fields: { value: defaultBarcodeValue(format) } },
  };
}

function defaultBarcodeValue(format) {
  if (format === "EAN13") return "5901234123457";
  if (format === "EAN8") return "96385074";
  if (format === "UPC") return "042100005264";
  if (format === "ITF14") return "10012345000017";
  if (format === "pharmacode") return "1234";
  if (format === "MSI") return "123456";
  if (format === "codabar") return "A123456A";
  if (format === "CODE39") return "QRAFT-39";
  return "HARBOR-CRATE-08";
}

const dir = path.join(process.cwd(), "src/data/pseo");
fs.mkdirSync(dir, { recursive: true });
fs.writeFileSync(path.join(dir, "qr-pages.json"), JSON.stringify({ version: 1, locale: "en", pages: qrPages }, null, 2));
fs.writeFileSync(path.join(dir, "barcode-pages.json"), JSON.stringify({ version: 1, locale: "en", pages: barcodePages }, null, 2));
console.log(`Wrote ${qrPages.length} QR pages and ${barcodePages.length} barcode pages`);
