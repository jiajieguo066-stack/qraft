import type { Dictionary } from "./types";

export const de: Dictionary = {
  nav: { studio: "Studio", pricing: "Preise", scanner: "Scanner", templates: "Vorlagen", login: "Anmelden", openApp: "Workspace öffnen", demo: "Demo-Workspace testen" },
  hero: {
    eyebrow: "All-in-one QR-Studio",
    title: "Gestalten Sie QR-Codes, die Menschen wirklich scannen möchten.",
    subtitle: "Erstellen, gestalten, prüfen und laden Sie PNG und SVG ohne Wasserzeichen in Sekunden herunter. Ohne Konto.",
    ctaPrimary: "Jetzt gestalten",
    ctaSecondary: "Preise ansehen",
    watermarkFree: "Ohne Wasserzeichen · Sofort-Download · Scan-geprüft",
  },
  modes: { custom: "Custom QR", ai: "KI QR-Kunst", image: "Bild-QR" },
  studio: {
    destination: "Ziel", generate: "Vorschau aktualisieren", downloadPng: "PNG", downloadSvg: "SVG", downloadWebp: "WebP", downloadPdf: "PDF",
    scanCheck: "Scan-Prüfung", scannable: "Scanbar", notScannable: "Kontrast fehlt", contrast: "Kontrast", quietZone: "Ruhezone",
    prompt: "Kunst-Prompt", style: "Stil", generateArt: "Kunst-QR erzeugen", uploadImage: "Hintergrundbild", opacity: "Deckkraft", scale: "Skalierung",
    dots: "Punktmuster", eyes: "Ecken-Augen", fg: "Vordergrund", bg: "Hintergrund", transparent: "Transparenter Hintergrund", logo: "Mittiges Logo",
    frame: "Rahmen", caption: "Beschriftung", ecc: "Fehlerkorrektur", type: "QR-Typ",
  },
  gallery: { title: "KI-Kunst-QR-Vorlagen", subtitle: "Klicken Sie eine Vorlage, um sie ins Studio zu laden." },
  beforeAfter: { title: "Von generisch zu gestaltet", before: "Vorher", after: "Nachher", body: "Ein schwarzes Quadrat geht auf einem Plakat unter. Ein Code mit Markenfarbe, Logo und klarer Aufforderung wird gescannt." },
  trust: {
    title: "Für Vertrauen gebaut",
    items: [
      { title: "Anti-Phishing-Prüfung", body: "Ziele werden geprüft, bevor ein dynamischer Code live geht." },
      { title: "Anonymisierte Analytik", body: "Scans speichern Geräteklasse, keine Identität. Rohe IP-Adressen werden nie gespeichert." },
      { title: "Statische Codes laufen nie ab", body: "WLAN, vCard und andere direkt kodierte Codes funktionieren ohne Abo." },
      { title: "DSGVO-Standards", body: "Cookie-Einstellungen, Datenexport und Workspace-Löschung liegen in den Einstellungen." },
    ],
  },
  pricing: {
    title: "Klare Pläne für jedes Studio", subtitle: "Kostenlos starten. Die 7-Tage-Testphase beginnt erst mit dem ersten dynamischen QR-Code oder Smart Link.",
    free: "Kostenlos", trial: "7-Tage-Test", premium: "Premium", pro: "Pro", business: "Business", monthly: "Monatlich", yearly: "Jährlich", api: "API-Credit-Pakete",
    currency: "Währung", taxId: "USt-IdNr.", vat: "Checkout mit Stripe-Tax-Metadaten", checkout: "Weiter zur Kasse", demoUpgrade: "Demo-Upgrade",
  },
  footer: { privacy: "Datenschutz", terms: "AGB", rights: "Alle Rechte vorbehalten." },
  cookies: { title: "Cookie-Einstellungen", body: "Wir nutzen essenzielle Cookies für Anmeldung und Sprache. Optionale Analytik bleibt aus, bis Sie zustimmen.", accept: "Alle akzeptieren", essential: "Nur essenziell" },
  app: { dashboard: "Übersicht", codes: "QR-Codes", links: "Smart Links", barcodes: "Barcodes", analytics: "Analytik", api: "API", billing: "Abrechnung", settings: "Einstellungen", workspaces: "Workspaces", logout: "Abmelden" },
  seo: { generator: "QR-Code-Generator", faq: "Häufige Fragen" },
  common: { save: "Speichern", cancel: "Abbrechen", create: "Erstellen", loading: "Laden…", language: "Sprache" },
};
