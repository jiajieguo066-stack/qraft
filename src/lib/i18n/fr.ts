import type { Dictionary } from "./types";

export const fr: Dictionary = {
  nav: { studio: "Studio", pricing: "Tarifs", scanner: "Scanner", templates: "Modèles", login: "Connexion", openApp: "Ouvrir l'espace", demo: "Essayer l'espace démo" },
  hero: {
    eyebrow: "Studio QR tout-en-un",
    title: "Concevez des QR codes que l'on a vraiment envie de scanner.",
    subtitle: "Créez, stylisez, vérifiez et téléchargez PNG et SVG sans filigrane en quelques secondes. Sans compte.",
    ctaPrimary: "Commencer",
    ctaSecondary: "Voir les tarifs",
    watermarkFree: "Sans filigrane · Téléchargement immédiat · Vérifié",
  },
  modes: { custom: "QR personnalisé", ai: "Art QR IA", image: "QR image" },
  studio: {
    destination: "Destination", generate: "Mettre à jour", downloadPng: "PNG", downloadSvg: "SVG", downloadWebp: "WebP", downloadPdf: "PDF",
    scanCheck: "Contrôle", scannable: "Lisible", notScannable: "Contraste insuffisant", contrast: "Contraste", quietZone: "Zone de silence",
    prompt: "Prompt artistique", style: "Style", generateArt: "Générer le QR artistique", uploadImage: "Image de fond", opacity: "Opacité", scale: "Échelle",
    dots: "Motif des modules", eyes: "Yeux d'angle", fg: "Premier plan", bg: "Arrière-plan", transparent: "Fond transparent", logo: "Logo central",
    frame: "Cadre", caption: "Légende", ecc: "Correction d'erreur", type: "Type de QR",
  },
  gallery: { title: "Modèles d'art QR", subtitle: "Cliquez un modèle pour le charger dans le studio." },
  beforeAfter: { title: "Du générique au soigné", before: "Avant", after: "Après", body: "Un carré noir disparaît sur une affiche. Un code aux couleurs de marque, avec logo et appel clair, obtient le scan." },
  trust: {
    title: "Conçu pour la confiance",
    items: [
      { title: "Contrôles anti-hameçonnage", body: "Les destinations sont filtrées avant la mise en ligne d'un code dynamique." },
      { title: "Analytique anonymisée", body: "Les scans enregistrent la classe d'appareil, pas l'identité. Aucune IP brute n'est stockée." },
      { title: "Les codes statiques n'expirent pas", body: "Wi-Fi, vCard et autres codes directs restent lisibles sans abonnement." },
      { title: "Réglages RGPD", body: "Cookies, export des données et suppression de l'espace sont disponibles dans les paramètres." },
    ],
  },
  pricing: {
    title: "Des offres simples pour chaque studio", subtitle: "Commencez gratuitement. L'essai de 7 jours démarre uniquement à la création du premier QR dynamique ou Smart Link.",
    free: "Gratuit", trial: "Essai 7 jours", premium: "Premium", pro: "Pro", business: "Business", monthly: "Mensuel", yearly: "Annuel", api: "Packs de crédits API",
    currency: "Devise", taxId: "N° TVA", vat: "Paiement prêt pour Stripe Tax", checkout: "Continuer vers le paiement", demoUpgrade: "Mise à niveau démo",
  },
  footer: { privacy: "Confidentialité", terms: "Conditions", rights: "Tous droits réservés." },
  cookies: { title: "Préférences cookies", body: "Nous utilisons des cookies essentiels pour la connexion et la langue. L'analytique optionnelle reste désactivée tant que vous n'acceptez pas.", accept: "Tout accepter", essential: "Essentiels uniquement" },
  app: { dashboard: "Tableau de bord", codes: "QR codes", links: "Smart Links", barcodes: "Codes-barres", analytics: "Analytique", api: "API", billing: "Facturation", settings: "Paramètres", workspaces: "Espaces", logout: "Déconnexion" },
  seo: { generator: "Générateur de QR code", faq: "Questions fréquentes" },
  common: { save: "Enregistrer", cancel: "Annuler", create: "Créer", loading: "Chargement…", language: "Langue" },
};
