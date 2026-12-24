import type { Dictionary } from "./types";

export const es: Dictionary = {
  nav: { studio: "Estudio", pricing: "Precios", scanner: "Escáner", templates: "Plantillas", login: "Entrar", openApp: "Abrir espacio", demo: "Probar espacio demo" },
  hero: {
    eyebrow: "Estudio QR todo en uno",
    title: "Diseña códigos QR que la gente realmente quiere escanear.",
    subtitle: "Crea, estiliza, verifica y descarga PNG y SVG sin marca de agua en segundos. Sin cuenta.",
    ctaPrimary: "Empezar a crear",
    ctaSecondary: "Ver precios",
    watermarkFree: "Sin marca de agua · Descarga instantánea · Verificado",
  },
  modes: { custom: "QR personalizado", ai: "Arte QR con IA", image: "QR con imagen" },
  studio: {
    destination: "Destino", generate: "Actualizar vista", downloadPng: "PNG", downloadSvg: "SVG", downloadWebp: "WebP", downloadPdf: "PDF",
    scanCheck: "Verificación", scannable: "Escaneable", notScannable: "Falta contraste", contrast: "Contraste", quietZone: "Zona de silencio",
    prompt: "Prompt artístico", style: "Estilo", generateArt: "Generar QR artístico", uploadImage: "Imagen de fondo", opacity: "Opacidad", scale: "Escala",
    dots: "Patrón de puntos", eyes: "Ojos de esquina", fg: "Primer plano", bg: "Fondo", transparent: "Fondo transparente", logo: "Logo central",
    frame: "Marco", caption: "Leyenda", ecc: "Corrección de errores", type: "Tipo de QR",
  },
  gallery: { title: "Plantillas de arte QR", subtitle: "Haz clic en una plantilla para cargarla en el estudio." },
  beforeAfter: { title: "De genérico a artesanal", before: "Antes", after: "Después", body: "Un cuadrado negro se pierde en un póster. Un código con color de marca, logo y una llamada clara gana el escaneo." },
  trust: {
    title: "Hecho para generar confianza",
    items: [
      { title: "Controles anti-phishing", body: "Los destinos se revisan antes de publicar un código dinámico." },
      { title: "Analítica anónima", body: "Los eventos guardan clase de dispositivo, no identidad. Nunca almacenamos IPs en bruto." },
      { title: "Los códigos estáticos no caducan", body: "Wi-Fi, vCard y otros códigos directos siguen funcionando sin suscripción." },
      { title: "Valores GDPR", body: "Preferencias de cookies, exportación de datos y eliminación del espacio están en Ajustes." },
    ],
  },
  pricing: {
    title: "Planes claros para cada estudio", subtitle: "Empieza gratis. La prueba de 7 días comienza solo al crear tu primer QR dinámico o Smart Link.",
    free: "Gratis", trial: "Prueba de 7 días", premium: "Premium", pro: "Pro", business: "Business", monthly: "Mensual", yearly: "Anual", api: "Paquetes de créditos API",
    currency: "Moneda", taxId: "NIF / IVA", vat: "Checkout preparado para Stripe Tax", checkout: "Continuar al pago", demoUpgrade: "Mejora demo",
  },
  footer: { privacy: "Privacidad", terms: "Términos", rights: "Todos los derechos reservados." },
  cookies: { title: "Preferencias de cookies", body: "Usamos cookies esenciales para el inicio de sesión y el idioma. Las analíticas opcionales permanecen desactivadas hasta que aceptes.", accept: "Aceptar todo", essential: "Solo esenciales" },
  app: { dashboard: "Panel", codes: "Códigos QR", links: "Smart Links", barcodes: "Códigos de barras", analytics: "Analítica", api: "API", billing: "Facturación", settings: "Ajustes", workspaces: "Espacios", logout: "Salir" },
  seo: { generator: "Generador de códigos QR", faq: "Preguntas frecuentes" },
  common: { save: "Guardar", cancel: "Cancelar", create: "Crear", loading: "Cargando…", language: "Idioma" },
};
