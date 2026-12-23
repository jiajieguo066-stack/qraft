import type { AiStyleId } from "@/config/brand";

export type DotStyle = "square" | "rounded" | "dots" | "classy" | "diamond";
export type EyeStyle = "square" | "rounded" | "circle" | "leaf";

export type QrStyle = {
  dots: DotStyle;
  eyes: EyeStyle;
  fg: string;
  bg: string;
  gradientTo?: string;
  transparent: boolean;
  logoDataUrl?: string;
  frame: boolean;
  caption: string;
  ecc: "L" | "M" | "Q" | "H";
  quietZone: number;
  aiStyle?: AiStyleId;
  aiPrompt?: string;
  imageDataUrl?: string;
  imageOpacity?: number;
  imageScale?: number;
  imageContrast?: number;
};

export const defaultStyle: QrStyle = {
  dots: "rounded",
  eyes: "rounded",
  fg: "#1D2433",
  bg: "#FFF8EF",
  transparent: false,
  frame: true,
  caption: "SCAN ME",
  ecc: "H",
  quietZone: 4,
  imageOpacity: 0.28,
  imageScale: 0.72,
  imageContrast: 1.15,
};

export const logoPresets = [
  { id: "qraft", label: "Qraft", svg: qraftMark("#FF5A36") },
  { id: "link", label: "Link", svg: circleMark("#1D4ED8") },
  { id: "wifi", label: "Wi-Fi", svg: circleMark("#0F766E") },
  { id: "star", label: "Star", svg: circleMark("#B45309") },
];

function qraftMark(color: string) {
  return svgData(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="${color}"/><path d="M20 20h16a12 12 0 0 1 0 24h-6v8h-6V20zm6 6v12h10a6 6 0 0 0 0-12H26z" fill="#fff"/></svg>`,
  );
}

function circleMark(color: string) {
  return svgData(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><circle cx="32" cy="32" r="30" fill="${color}"/><circle cx="32" cy="32" r="10" fill="#fff"/></svg>`,
  );
}

function svgData(svg: string) {
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const artTemplates: {
  id: string;
  title: string;
  style: AiStyleId;
  prompt: string;
  fg: string;
  bg: string;
  preview: string;
}[] = [
  { id: "citrus-pop", title: "Citrus Pop", style: "cyberpunk", prompt: "bright citrus market, coral and lemon paper shapes", fg: "#1D2433", bg: "#FFF4D6", preview: "linear-gradient(135deg,#FFE08A,#FF7A45 55%,#FF5A36)" },
  { id: "ink-fern", title: "Ink Fern", style: "botanical", prompt: "fine botanical ink fern study on warm paper", fg: "#1F3A2E", bg: "#F3EDE0", preview: "linear-gradient(135deg,#E7F6EF,#7BC4A4)" },
  { id: "honey-seal", title: "Honey Seal", style: "gold", prompt: "warm honey gold seal on cream paper", fg: "#7A4E12", bg: "#FFF6DE", preview: "linear-gradient(135deg,#FFF1C2,#E8B84A)" },
  { id: "wash-bloom", title: "Wash Bloom", style: "watercolor", prompt: "loose watercolor bloom in coral and sky blue", fg: "#1E293B", bg: "#F8F1E7", preview: "linear-gradient(135deg,#FFD0C2,#9EC5FF)" },
  { id: "bauhaus-grid", title: "Bauhaus Grid", style: "bauhaus", prompt: "primary geometry, bauhaus poster grid", fg: "#111111", bg: "#F4F0E6", preview: "linear-gradient(135deg,#F4F0E6 40%,#2563EB 40% 70%,#FACC15 70%)" },
  { id: "dusk-coast", title: "Dusk Coast", style: "sunset", prompt: "sunset gradient over a quiet coastline", fg: "#3B1D2A", bg: "#FFE8D6", preview: "linear-gradient(180deg,#FFE8D6,#FB7185 60%,#FDBA74)" },
];
