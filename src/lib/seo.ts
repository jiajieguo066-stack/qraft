import { brand, seoUseCases, type Locale, type SeoUseCase } from "@/config/brand";

export function siteUrl() {
  return process.env.NEXT_PUBLIC_SITE_URL || `https://${brand.domain}`;
}

export function localizedPath(locale: Locale, path: string) {
  if (locale === "en") return path;
  if (path === "/") return `/${locale}`;
  return `/${locale}${path}`;
}

export function hreflangMap(path: string) {
  const origin = siteUrl();
  const languages: Record<string, string> = {
    "x-default": `${origin}${path === "/" ? "" : path}`,
  };
  for (const locale of brand.locales) {
    languages[locale] = `${origin}${localizedPath(locale, path)}`;
  }
  return languages;
}

const useCaseCopy: Record<
  SeoUseCase,
  { title: string; keyword: string; blurb: string; type: string; faqs: { q: string; a: string }[] }
> = {
  url: {
    title: "URL QR Code Generator",
    keyword: "url qr code",
    blurb: "Turn any website link into a branded, trackable QR code. Edit the destination later without reprinting.",
    type: "url",
    faqs: [
      { q: "Can I change the URL after printing?", a: "Yes. Dynamic URL codes route through a short link you can edit anytime." },
      { q: "Do URL QR codes expire?", a: "The printed pattern does not expire. Dynamic routing stays live on Premium after the 7-day trial." },
    ],
  },
  wifi: {
    title: "WiFi QR Code Generator",
    keyword: "wifi qr code",
    blurb: "Share network access with a static Wi-Fi QR code. Guests scan once and join without typing a password.",
    type: "wifi",
    faqs: [
      { q: "Is a Wi-Fi QR code static?", a: "Yes. Credentials are encoded directly in the pattern and never start a trial." },
      { q: "Which encryption types work?", a: "WPA/WPA2, WEP, and open networks are supported." },
    ],
  },
  vcard: {
    title: "vCard QR Code Generator",
    keyword: "vcard qr code",
    blurb: "Put a contact card on a business card. Scanners can save the vCard or open a hosted profile with a .vcf download.",
    type: "vcard",
    faqs: [
      { q: "Can people download a .vcf file?", a: "Yes. Hosted vCard pages include a one-tap contact download." },
      { q: "Does a static vCard need an account?", a: "No. Direct-encoded vCards work offline and never expire." },
    ],
  },
  pdf: {
    title: "PDF QR Code Generator",
    keyword: "pdf qr code",
    blurb: "Share menus, lookbooks, and spec sheets with a dynamic PDF QR code you can retarget after print.",
    type: "pdf",
    faqs: [
      { q: "Can I replace the PDF later?", a: "Yes. Update the destination URL and existing printed codes follow the new file." },
      { q: "Is scan tracking included?", a: "Dynamic PDF codes record anonymized scan analytics during trial and Premium." },
    ],
  },
  "restaurant-menu": {
    title: "Restaurant Menu QR Code Generator",
    keyword: "restaurant menu qr code",
    blurb: "Publish a mobile menu page and print a QR that stays current when specials change.",
    type: "restaurant-menu",
    faqs: [
      { q: "Can I update prices without reprinting?", a: "Yes. The hosted menu is editable; the QR keeps pointing at the same page." },
      { q: "Does the menu work on any phone?", a: "Yes. The hosted page is mobile-first and needs no app." },
    ],
  },
  "google-reviews": {
    title: "Google Reviews QR Code Generator",
    keyword: "google review qr code",
    blurb: "Send happy customers straight to your Google review form with a branded QR code.",
    type: "google-reviews",
    faqs: [
      { q: "Where should the QR point?", a: "Use your Google review short link so scanners land on the write-review screen." },
      { q: "Can I track review scans?", a: "Dynamic review codes include anonymized scan analytics." },
    ],
  },
  whatsapp: {
    title: "WhatsApp QR Code Generator",
    keyword: "whatsapp qr code",
    blurb: "Open a WhatsApp chat with a prefilled message from a single scan.",
    type: "whatsapp",
    faqs: [
      { q: "Can I prefill the message?", a: "Yes. Add the phone number and optional starter message." },
      { q: "Does this work internationally?", a: "Use the full country code without spaces or symbols." },
    ],
  },
  instagram: {
    title: "Instagram QR Code Generator",
    keyword: "instagram qr code",
    blurb: "Grow a profile or campaign with a styled Instagram QR code for packaging, events, and storefronts.",
    type: "instagram",
    faqs: [
      { q: "Can I link a profile or a post?", a: "Yes. Paste any Instagram URL or enter a handle." },
      { q: "Can I add my logo?", a: "Yes. Custom, AI Art, and Image modes all support a center logo." },
    ],
  },
  email: {
    title: "Email QR Code Generator",
    keyword: "email qr code",
    blurb: "Let scanners open a prefilled email with subject and body already written.",
    type: "email",
    faqs: [
      { q: "Is an email QR static?", a: "Yes. The mailto payload is stored in the pattern and never expires." },
      { q: "Can I prefill the subject?", a: "Yes. Subject and body fields are encoded into the code." },
    ],
  },
  sms: {
    title: "SMS QR Code Generator",
    keyword: "sms qr code",
    blurb: "Start a text conversation with a prefilled SMS QR code for support, RSVPs, and campaigns.",
    type: "sms",
    faqs: [
      { q: "Does SMS QR work on iPhone and Android?", a: "Yes. Both platforms open the Messages app with the number and text filled in." },
      { q: "Is this a static code?", a: "Yes. SMS payloads are encoded directly and do not start a trial." },
    ],
  },
  event: {
    title: "Event QR Code Generator",
    keyword: "event qr code",
    blurb: "Share a calendar event with title, time, and location so guests can save it in one scan.",
    type: "event",
    faqs: [
      { q: "What calendar format is used?", a: "The code encodes a VEVENT payload that modern phones recognize." },
      { q: "Can I include a location?", a: "Yes. Title, start, end, location, and description are supported." },
    ],
  },
  coupon: {
    title: "Coupon QR Code Generator",
    keyword: "coupon qr code",
    blurb: "Publish a hosted coupon page with a redeemable code, expiry, and scan tracking.",
    type: "coupon",
    faqs: [
      { q: "Can I change the offer later?", a: "Yes. Hosted coupon pages are editable after the QR is printed." },
      { q: "Can staff verify scans?", a: "Analytics show when and on which devices the coupon was opened." },
    ],
  },
};

const localePrefix: Record<Locale, string> = {
  en: "",
  es: "Generador de ",
  fr: "Générateur de ",
  de: "Generator für ",
  ja: "",
  zh: "",
};

export function getUseCase(slug: string) {
  if (!(seoUseCases as readonly string[]).includes(slug)) return null;
  return useCaseCopy[slug as SeoUseCase];
}

export function localizedUseCase(slug: string, locale: Locale) {
  const base = getUseCase(slug);
  if (!base) return null;
  const titles: Record<Locale, string> = {
    en: base.title,
    es: `${base.title.replace(" Generator", "")} — generador QR`,
    fr: `${base.title.replace(" Generator", "")} — générateur QR`,
    de: `${base.title.replace(" Generator", "")} — QR-Generator`,
    ja: `${base.title.replace("QR Code Generator", "QRコード生成")}`,
    zh: `${base.title.replace("QR Code Generator", "二维码生成器")}`,
  };
  return {
    ...base,
    title: titles[locale],
    heading: locale === "en" ? base.title : titles[locale],
    prefix: localePrefix[locale],
  };
}

export function softwareJsonLd(locale: Locale) {
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: brand.name,
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    offers: {
      "@type": "Offer",
      price: brand.pricing.premiumMonthlyUsd,
      priceCurrency: "USD",
    },
    description: brand.description,
    url: `${siteUrl()}${localizedPath(locale, "/")}`,
  };
}

export function faqJsonLd(faqs: { q: string; a: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
}
