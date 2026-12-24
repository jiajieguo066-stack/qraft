/**
 * Central brand + product configuration.
 * Rename the product, swap domains, or reprice plans here — every surface reads from this file.
 */

export const brand = {
  name: "Qraft",
  legalName: "Qraft Labs",
  tagline: "QR codes, crafted.",
  description:
    "Studio-grade custom QR codes, AI artistic QR art, dynamic smart links, barcodes, and scan analytics.",
  domain: "qraft.app",
  supportEmail: "hello@qraft.app",
  twitter: "@qraft",
  localeDefault: "en" as const,
  locales: ["en", "es", "fr", "de", "ja", "zh"] as const,
  currencies: ["USD", "EUR", "GBP"] as const,
  defaultCurrency: "USD" as const,
  demoEmail: "demo@qraft.app",
  demoPassword: "qraft-demo",
  starterApiCredits: 40,
  freeLimits: {
    qrCodes: 3,
    smartLinks: 3,
    barcodes: 3,
    workspaces: 2,
  },
  trialDays: 7,
  pricing: {
    proMonthlyUsd: 9.99,
    proYearlyUsd: 79,
    businessMonthlyUsd: 24.99,
    businessYearlyUsd: 199,
    premiumMonthlyUsd: 9.99,
    premiumYearlyUsd: 79,
    apiPacks: [
      { credits: 6000, usd: 60 },
      { credits: 12000, usd: 120 },
      { credits: 24000, usd: 240 },
      { credits: 60000, usd: 600 },
      { credits: 120000, usd: 1200 },
    ],
    apiCreditCost: {
      custom: 2,
      image: 7,
      ai: 12,
    },
  },
  fx: {
    USD: 1,
    EUR: 0.92,
    GBP: 0.79,
  },
  vatNote: "Prices exclude VAT. Tax ID collected at checkout for reverse-charge where applicable.",
} as const;

export type Locale = (typeof brand.locales)[number];
export type Currency = (typeof brand.currencies)[number];

export const localeLabels: Record<Locale, string> = {
  en: "English",
  es: "Español",
  fr: "Français",
  de: "Deutsch",
  ja: "日本語",
  zh: "中文",
};

export const currencySymbols: Record<Currency, string> = {
  USD: "$",
  EUR: "€",
  GBP: "£",
};

export function convertFromUsd(amountUsd: number, currency: Currency): number {
  return Math.round(amountUsd * brand.fx[currency] * 100) / 100;
}

export function formatMoney(amountUsd: number, currency: Currency, locale: Locale = "en"): string {
  const value = convertFromUsd(amountUsd, currency);
  const intlLocale =
    locale === "zh" ? "zh-CN" : locale === "ja" ? "ja-JP" : locale === "en" ? "en-US" : locale;
  return new Intl.NumberFormat(intlLocale, {
    style: "currency",
    currency,
    minimumFractionDigits: value % 1 === 0 ? 0 : 2,
  }).format(value);
}

export const seoUseCases = [
  "url",
  "wifi",
  "vcard",
  "pdf",
  "restaurant-menu",
  "google-reviews",
  "whatsapp",
  "instagram",
  "email",
  "sms",
  "event",
  "coupon",
] as const;

export type SeoUseCase = (typeof seoUseCases)[number];

export const qrTypes = [
  { id: "url", kind: "dynamic", label: "URL" },
  { id: "wifi", kind: "static", label: "Wi-Fi" },
  { id: "vcard", kind: "dynamic", label: "vCard" },
  { id: "text", kind: "static", label: "Plain Text" },
  { id: "email", kind: "static", label: "Email" },
  { id: "sms", kind: "static", label: "SMS" },
  { id: "phone", kind: "static", label: "Phone" },
  { id: "event", kind: "dynamic", label: "Calendar Event" },
  { id: "crypto", kind: "static", label: "Crypto / Bitcoin" },
  { id: "pdf", kind: "dynamic", label: "PDF" },
  { id: "restaurant-menu", kind: "dynamic", label: "Restaurant Menu" },
  { id: "google-reviews", kind: "dynamic", label: "Google Reviews" },
  { id: "whatsapp", kind: "static", label: "WhatsApp" },
  { id: "instagram", kind: "dynamic", label: "Instagram" },
  { id: "youtube", kind: "dynamic", label: "YouTube" },
  { id: "location", kind: "static", label: "Location" },
  { id: "coupon", kind: "dynamic", label: "Coupon" },
  { id: "feedback", kind: "dynamic", label: "Feedback" },
  { id: "gallery", kind: "dynamic", label: "Image Gallery" },
  { id: "smart-link", kind: "dynamic", label: "Smart Link Bio" },
] as const;

export type QrTypeId = (typeof qrTypes)[number]["id"];

export const barcodeFormats = [
  "CODE128",
  "EAN13",
  "EAN8",
  "UPC",
  "CODE39",
  "ITF14",
  "MSI",
  "pharmacode",
  "codabar",
  "CODE128B",
  "ISBN",
  "GS1_128",
  "DATAMATRIX",
  "PDF417",
] as const;

export type BarcodeFormat = (typeof barcodeFormats)[number];

export const barcodeFormatLabels: Record<BarcodeFormat, string> = {
  CODE128: "CODE128",
  EAN13: "EAN13",
  EAN8: "EAN8",
  UPC: "UPC",
  CODE39: "CODE39",
  ITF14: "ITF14",
  MSI: "MSI",
  pharmacode: "Pharmacode",
  codabar: "Codabar",
  CODE128B: "CODE128B",
  ISBN: "ISBN",
  GS1_128: "GS1-128",
  DATAMATRIX: "Data Matrix",
  PDF417: "PDF417",
};

export const aiStyles = [
  { id: "cyberpunk", label: "Citrus Pop" },
  { id: "botanical", label: "Botanical Ink" },
  { id: "gold", label: "Honey Gold" },
  { id: "watercolor", label: "Watercolor Studio" },
  { id: "bauhaus", label: "Architectural Bauhaus" },
  { id: "sunset", label: "Sunset Gradient" },
] as const;

export type AiStyleId = (typeof aiStyles)[number]["id"];

export const timezones = [
  "UTC",
  "America/New_York",
  "America/Los_Angeles",
  "America/Sao_Paulo",
  "Europe/London",
  "Europe/Paris",
  "Europe/Berlin",
  "Asia/Dubai",
  "Asia/Kolkata",
  "Asia/Shanghai",
  "Asia/Tokyo",
  "Australia/Sydney",
] as const;
