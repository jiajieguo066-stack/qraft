import type { Locale } from "@/config/brand";

export type Dictionary = {
  nav: {
    studio: string;
    pricing: string;
    scanner: string;
    templates: string;
    login: string;
    openApp: string;
    demo: string;
  };
  hero: {
    eyebrow: string;
    title: string;
    subtitle: string;
    ctaPrimary: string;
    ctaSecondary: string;
    watermarkFree: string;
  };
  modes: {
    custom: string;
    ai: string;
    image: string;
  };
  studio: {
    destination: string;
    generate: string;
    downloadPng: string;
    downloadSvg: string;
    downloadWebp: string;
    downloadPdf: string;
    scanCheck: string;
    scannable: string;
    notScannable: string;
    contrast: string;
    quietZone: string;
    prompt: string;
    style: string;
    generateArt: string;
    uploadImage: string;
    opacity: string;
    scale: string;
    dots: string;
    eyes: string;
    fg: string;
    bg: string;
    transparent: string;
    logo: string;
    frame: string;
    caption: string;
    ecc: string;
    type: string;
  };
  gallery: {
    title: string;
    subtitle: string;
  };
  beforeAfter: {
    title: string;
    before: string;
    after: string;
    body: string;
  };
  trust: {
    title: string;
    items: { title: string; body: string }[];
  };
  pricing: {
    title: string;
    subtitle: string;
    free: string;
    trial: string;
    premium: string;
    pro: string;
    business: string;
    monthly: string;
    yearly: string;
    api: string;
    currency: string;
    taxId: string;
    vat: string;
    checkout: string;
    demoUpgrade: string;
  };
  footer: {
    privacy: string;
    terms: string;
    rights: string;
  };
  cookies: {
    title: string;
    body: string;
    accept: string;
    essential: string;
  };
  app: {
    dashboard: string;
    codes: string;
    links: string;
    barcodes: string;
    analytics: string;
    api: string;
    billing: string;
    settings: string;
    workspaces: string;
    logout: string;
  };
  seo: {
    generator: string;
    faq: string;
  };
  common: {
    save: string;
    cancel: string;
    create: string;
    loading: string;
    language: string;
  };
};

export type Dictionaries = Record<Locale, Dictionary>;
