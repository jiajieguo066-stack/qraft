import { hexToRgb } from "./contrast";
import { createMatrix, isFinder, type EccLevel } from "./matrix";
import { pngDataUrl } from "./png";
import type { DotStyle, EyeStyle, QrStyle } from "./style";
import { defaultStyle } from "./style";

export type RenderResult = {
  svg: string;
  pngDataUrl: string;
  width: number;
  height: number;
  pixels: Uint8ClampedArray;
  payload: string;
};

type DrawCtx = {
  pixels: Uint8ClampedArray;
  width: number;
  height: number;
};

export function renderQr(payload: string, styleInput: Partial<QrStyle> = {}, sizePx = 1024): RenderResult {
  const style = { ...defaultStyle, ...styleInput };
  const matrix = createMatrix(payload, style.ecc as EccLevel);
  const quiet = Math.max(style.quietZone, 4);
  const modules = matrix.size + quiet * 2;
  const framePad = style.frame ? Math.round(sizePx * 0.08) : 0;
  const captionH = style.frame && style.caption ? Math.round(sizePx * 0.1) : 0;
  const width = sizePx;
  const height = sizePx + captionH;
  const pixels = new Uint8ClampedArray(width * height * 4);
  const bg = style.transparent ? { r: 0, g: 0, b: 0, a: 0 } : { ...hexToRgb(style.bg), a: 255 };
  fill(pixels, width, height, bg);

  const qrSize = sizePx - framePad * 2;
  const cell = qrSize / modules;
  const originX = framePad;
  const originY = framePad;

  if (style.imageDataUrl) {
    paintArtisticWash(pixels, width, height, style, originX, originY, qrSize);
  } else if (style.aiStyle) {
    paintAiBackground(pixels, width, height, style, originX, originY, qrSize);
  }

  if (style.frame) {
    strokeRect(pixels, width, height, 10, 10, width - 20, sizePx - 20, hexToRgb(style.fg), 6);
  }

  const fg = hexToRgb(style.fg);
  const fg2 = style.gradientTo ? hexToRgb(style.gradientTo) : fg;

  for (let y = 0; y < matrix.size; y++) {
    for (let x = 0; x < matrix.size; x++) {
      if (!matrix.modules[y][x]) continue;
      if (isFinder(x, y, matrix.size)) continue;
      const px = originX + (x + quiet) * cell;
      const py = originY + (y + quiet) * cell;
      const t = (x + y) / (matrix.size * 2);
      const color = mix(fg, fg2, t);
      drawDot({ pixels, width, height }, px, py, cell, style.dots, color, style);
    }
  }

  drawEye({ pixels, width, height }, originX + quiet * cell, originY + quiet * cell, cell, style.eyes, fg, style);
  drawEye({ pixels, width, height }, originX + (quiet + matrix.size - 7) * cell, originY + quiet * cell, cell, style.eyes, fg, style);
  drawEye({ pixels, width, height }, originX + quiet * cell, originY + (quiet + matrix.size - 7) * cell, cell, style.eyes, fg, style);

  if (style.logoDataUrl) {
    const logo = Math.round(qrSize * 0.18);
    const lx = Math.round(originX + qrSize / 2 - logo / 2);
    const ly = Math.round(originY + qrSize / 2 - logo / 2);
    fillRoundRect(pixels, width, height, lx - 8, ly - 8, logo + 16, logo + 16, 16, style.transparent ? { r: 255, g: 255, b: 255 } : hexToRgb(style.bg));
    fillRoundRect(pixels, width, height, lx, ly, logo, logo, 12, hexToRgb(style.fg));
    fillRoundRect(pixels, width, height, lx + logo * 0.28, ly + logo * 0.28, logo * 0.44, logo * 0.44, 8, { r: 255, g: 255, b: 255 });
  }

  if (style.frame && style.caption) {
    drawCaption(pixels, width, height, style.caption, hexToRgb(style.fg), sizePx);
  }

  const svg = renderSvg(payload, style, sizePx);
  return {
    svg,
    pngDataUrl: pngDataUrl(width, height, pixels),
    width,
    height,
    pixels,
    payload,
  };
}

export function renderSvg(payload: string, styleInput: Partial<QrStyle> = {}, sizePx = 1024): string {
  const style = { ...defaultStyle, ...styleInput };
  const matrix = createMatrix(payload, style.ecc as EccLevel);
  const quiet = Math.max(style.quietZone, 4);
  const modules = matrix.size + quiet * 2;
  const framePad = style.frame ? Math.round(sizePx * 0.08) : 0;
  const captionH = style.frame && style.caption ? Math.round(sizePx * 0.1) : 0;
  const width = sizePx;
  const height = sizePx + captionH;
  const qrSize = sizePx - framePad * 2;
  const cell = qrSize / modules;
  const originX = framePad;
  const originY = framePad;
  const parts: string[] = [];
  parts.push(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">`);
  if (!style.transparent) {
    parts.push(`<rect width="${width}" height="${height}" fill="${style.bg}"/>`);
  }
  if (style.aiStyle) {
    parts.push(aiSvgBackdrop(style, width, height));
  }
  if (style.frame) {
    parts.push(`<rect x="10" y="10" width="${width - 20}" height="${sizePx - 20}" fill="none" stroke="${style.fg}" stroke-width="6" rx="28"/>`);
  }
  const gradId = "g";
  if (style.gradientTo) {
    parts.push(`<defs><linearGradient id="${gradId}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${style.fg}"/><stop offset="1" stop-color="${style.gradientTo}"/></linearGradient></defs>`);
  }
  const fill = style.gradientTo ? `url(#${gradId})` : style.fg;
  for (let y = 0; y < matrix.size; y++) {
    for (let x = 0; x < matrix.size; x++) {
      if (!matrix.modules[y][x] || isFinder(x, y, matrix.size)) continue;
      const px = originX + (x + quiet) * cell;
      const py = originY + (y + quiet) * cell;
      parts.push(svgDot(px, py, cell, style.dots, fill));
    }
  }
  parts.push(svgEye(originX + quiet * cell, originY + quiet * cell, cell, style.eyes, style.fg, style.bg, style.transparent));
  parts.push(svgEye(originX + (quiet + matrix.size - 7) * cell, originY + quiet * cell, cell, style.eyes, style.fg, style.bg, style.transparent));
  parts.push(svgEye(originX + quiet * cell, originY + (quiet + matrix.size - 7) * cell, cell, style.eyes, style.fg, style.bg, style.transparent));
  if (style.logoDataUrl) {
    const logo = qrSize * 0.18;
    const lx = originX + qrSize / 2 - logo / 2;
    const ly = originY + qrSize / 2 - logo / 2;
    parts.push(`<rect x="${lx - 8}" y="${ly - 8}" width="${logo + 16}" height="${logo + 16}" rx="16" fill="${style.transparent ? "#ffffff" : style.bg}"/>`);
    parts.push(`<image href="${style.logoDataUrl}" x="${lx}" y="${ly}" width="${logo}" height="${logo}" />`);
  }
  if (style.frame && style.caption) {
    parts.push(`<text x="${width / 2}" y="${sizePx + captionH * 0.62}" text-anchor="middle" font-family="ui-sans-serif, system-ui" font-size="${Math.round(captionH * 0.38)}" font-weight="700" letter-spacing="4" fill="${style.fg}">${escapeXml(style.caption)}</text>`);
  }
  parts.push("</svg>");
  return parts.join("");
}

function drawDot(ctx: DrawCtx, x: number, y: number, cell: number, dots: DotStyle, color: { r: number; g: number; b: number }, style: QrStyle) {
  const pad = cell * 0.04;
  const s = cell - pad * 2;
  if (style.aiStyle || style.imageDataUrl) {
    fillRect(ctx.pixels, ctx.width, ctx.height, x, y, cell + 0.4, cell + 0.4, color);
    return;
  }
  switch (dots) {
    case "dots":
      fillCircle(ctx.pixels, ctx.width, ctx.height, x + cell / 2, y + cell / 2, cell * 0.48, color);
      break;
    case "rounded":
      fillRoundRect(ctx.pixels, ctx.width, ctx.height, x + pad, y + pad, s, s, s * 0.35, color);
      break;
    case "classy":
      fillRoundRect(ctx.pixels, ctx.width, ctx.height, x + pad, y + pad, s, s, s * 0.15, color);
      break;
    case "diamond":
      fillRect(ctx.pixels, ctx.width, ctx.height, x, y, cell + 0.3, cell + 0.3, color);
      break;
    default:
      fillRect(ctx.pixels, ctx.width, ctx.height, x, y, cell + 0.35, cell + 0.35, color);
  }
}

function drawEye(
  ctx: DrawCtx,
  x: number,
  y: number,
  cell: number,
  eyes: EyeStyle,
  color: { r: number; g: number; b: number },
  style: QrStyle,
) {
  const outer = cell * 7;
  const bg = style.transparent ? { r: 255, g: 255, b: 255 } : hexToRgb(style.bg);
  if (eyes === "circle") {
    fillCircle(ctx.pixels, ctx.width, ctx.height, x + outer / 2, y + outer / 2, outer / 2, color);
    fillCircle(ctx.pixels, ctx.width, ctx.height, x + outer / 2, y + outer / 2, cell * 2.5, bg);
    fillCircle(ctx.pixels, ctx.width, ctx.height, x + outer / 2, y + outer / 2, cell * 1.5, color);
    return;
  }
  const radius = eyes === "square" ? 0 : eyes === "leaf" ? cell * 2.2 : cell * 1.4;
  fillRoundRect(ctx.pixels, ctx.width, ctx.height, x, y, outer, outer, radius, color);
  fillRoundRect(ctx.pixels, ctx.width, ctx.height, x + cell, y + cell, cell * 5, cell * 5, Math.max(0, radius - cell), bg);
  fillRoundRect(ctx.pixels, ctx.width, ctx.height, x + cell * 2, y + cell * 2, cell * 3, cell * 3, Math.max(0, radius - cell * 1.4), color);
}

function svgDot(x: number, y: number, cell: number, dots: DotStyle, fill: string) {
  const pad = cell * 0.04;
  const s = cell - pad * 2;
  if (dots === "dots") return `<circle cx="${x + cell / 2}" cy="${y + cell / 2}" r="${cell * 0.48}" fill="${fill}"/>`;
  if (dots === "diamond") {
    const cx = x + cell / 2;
    const cy = y + cell / 2;
    const r = cell * 0.72;
    return `<rect x="${x}" y="${y}" width="${cell}" height="${cell}" fill="${fill}" opacity="0.92"/><polygon points="${cx},${cy - r} ${cx + r},${cy} ${cx},${cy + r} ${cx - r},${cy}" fill="${fill}"/>`;
  }
  const rx = dots === "rounded" ? s * 0.35 : dots === "classy" ? s * 0.15 : 0;
  return `<rect x="${x + pad}" y="${y + pad}" width="${s}" height="${s}" rx="${rx}" fill="${fill}"/>`;
}

function svgEye(x: number, y: number, cell: number, eyes: EyeStyle, fg: string, bg: string, transparent: boolean) {
  const outer = cell * 7;
  const hole = transparent ? "#ffffff" : bg;
  if (eyes === "circle") {
    return `<circle cx="${x + outer / 2}" cy="${y + outer / 2}" r="${outer / 2}" fill="${fg}"/><circle cx="${x + outer / 2}" cy="${y + outer / 2}" r="${cell * 2.5}" fill="${hole}"/><circle cx="${x + outer / 2}" cy="${y + outer / 2}" r="${cell * 1.5}" fill="${fg}"/>`;
  }
  const rx = eyes === "square" ? 0 : eyes === "leaf" ? cell * 2.2 : cell * 1.4;
  return `<rect x="${x}" y="${y}" width="${outer}" height="${outer}" rx="${rx}" fill="${fg}"/><rect x="${x + cell}" y="${y + cell}" width="${cell * 5}" height="${cell * 5}" rx="${Math.max(0, rx - cell)}" fill="${hole}"/><rect x="${x + cell * 2}" y="${y + cell * 2}" width="${cell * 3}" height="${cell * 3}" rx="${Math.max(0, rx - cell)}" fill="${fg}"/>`;
}

function paintAiBackground(
  pixels: Uint8ClampedArray,
  width: number,
  height: number,
  style: QrStyle,
  ox: number,
  oy: number,
  qrSize: number,
) {
  const bg = hexToRgb(style.bg);
  const fg = hexToRgb(style.fg);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const nx = x / width;
      const ny = y / height;
      let c = bg;
      switch (style.aiStyle) {
        case "cyberpunk":
          c = mix({ r: 255, g: 244, b: 214 }, { r: 255, g: 176, b: 122 }, (Math.sin(nx * 10) + 1) / 2);
          if (Math.abs(Math.sin((nx + ny) * 18)) > 0.9) c = { r: 255, g: 90, b: 54 };
          break;
        case "botanical":
          c = mix(bg, { r: 31, g: 58, b: 46 }, 0.08 + 0.12 * Math.sin(nx * 18) * Math.cos(ny * 14));
          break;
        case "gold":
          c = mix({ r: 255, g: 248, b: 231 }, { r: 232, g: 184, b: 74 }, 0.18 + 0.2 * ny);
          break;
        case "watercolor":
          c = mix(bg, { r: 244, g: 114, b: 82 }, 0.12 * Math.max(0, Math.sin(nx * 8 + ny * 5)));
          c = mix(c, { r: 79, g: 70, b: 229 }, 0.1 * Math.max(0, Math.cos(nx * 6 - ny * 7)));
          break;
        case "bauhaus":
          c = bg;
          if (nx < 0.22 && ny < 0.22) c = { r: 220, g: 38, b: 38 };
          if (nx > 0.78 && ny > 0.7) c = { r: 37, g: 99, b: 235 };
          if (Math.hypot(nx - 0.8, ny - 0.2) < 0.12) c = { r: 250, g: 204, b: 21 };
          break;
        case "sunset":
          c = mix({ r: 255, g: 237, b: 213 }, { r: 251, g: 113, b: 133 }, ny);
          c = mix(c, { r: 67, g: 56, b: 202 }, Math.max(0, ny - 0.65) * 1.4);
          break;
        default:
          c = mix(bg, fg, 0.04);
      }
      const i = (y * width + x) * 4;
      pixels[i] = c.r;
      pixels[i + 1] = c.g;
      pixels[i + 2] = c.b;
      pixels[i + 3] = 255;
    }
  }
  // Keep a high-contrast plate behind the QR so the code stays scannable.
  const plate = hexToRgb(style.bg);
  fillRoundRect(pixels, width, height, ox - 8, oy - 8, qrSize + 16, qrSize + 16, 24, plate);
}

function paintArtisticWash(
  pixels: Uint8ClampedArray,
  width: number,
  height: number,
  style: QrStyle,
  ox: number,
  oy: number,
  qrSize: number,
) {
  const opacity = style.imageOpacity ?? 0.28;
  const contrast = style.imageContrast ?? 1.15;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const n = ((x * 13 + y * 7) % 97) / 97;
      const i = (y * width + x) * 4;
      const shade = Math.round(180 + n * 50 * contrast);
      pixels[i] = Math.round(pixels[i] * (1 - opacity) + shade * opacity);
      pixels[i + 1] = Math.round(pixels[i + 1] * (1 - opacity) + (shade - 10) * opacity);
      pixels[i + 2] = Math.round(pixels[i + 2] * (1 - opacity) + (shade - 20) * opacity);
    }
  }
  fillRoundRect(pixels, width, height, ox - 6, oy - 6, qrSize + 12, qrSize + 12, 20, hexToRgb(style.bg));
}

function aiSvgBackdrop(style: QrStyle, width: number, height: number) {
  if (style.aiStyle === "sunset") {
    return `<defs><linearGradient id="ai" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFEDD5"/><stop offset="0.55" stop-color="#FB7185"/><stop offset="1" stop-color="#4338CA"/></linearGradient></defs><rect width="${width}" height="${height}" fill="url(#ai)"/>`;
  }
  if (style.aiStyle === "cyberpunk") {
    return `<rect width="${width}" height="${height}" fill="#FFF4D6"/><circle cx="${width * 0.2}" cy="${height * 0.2}" r="${width * 0.18}" fill="#FF5A36" opacity="0.22"/><circle cx="${width * 0.8}" cy="${height * 0.7}" r="${width * 0.22}" fill="#F5C542" opacity="0.35"/>`;
  }
  if (style.aiStyle === "bauhaus") {
    return `<rect width="${width}" height="${height}" fill="${style.bg}"/><rect width="${width * 0.22}" height="${height * 0.22}" fill="#DC2626"/><circle cx="${width * 0.8}" cy="${height * 0.2}" r="${width * 0.12}" fill="#FACC15"/><rect x="${width * 0.78}" y="${height * 0.7}" width="${width * 0.22}" height="${height * 0.3}" fill="#2563EB"/>`;
  }
  return `<rect width="${width}" height="${height}" fill="${style.bg}"/>`;
}

function drawCaption(pixels: Uint8ClampedArray, width: number, height: number, caption: string, color: { r: number; g: number; b: number }, sizePx: number) {
  const text = caption.toUpperCase().slice(0, 18);
  const barY = sizePx + 8;
  const glyphW = 10;
  const total = text.length * glyphW;
  let x = Math.round((width - total) / 2);
  for (const ch of text) {
    drawGlyph(pixels, width, height, ch, x, barY, color);
    x += glyphW;
  }
}

const GLYPHS: Record<string, number[]> = {
  A: [0x7c, 0x12, 0x11, 0x12, 0x7c],
  C: [0x3e, 0x41, 0x41, 0x41, 0x22],
  E: [0x7f, 0x49, 0x49, 0x49, 0x41],
  M: [0x7f, 0x02, 0x0c, 0x02, 0x7f],
  N: [0x7f, 0x04, 0x08, 0x10, 0x7f],
  S: [0x26, 0x49, 0x49, 0x49, 0x32],
  " ": [0, 0, 0, 0, 0],
};

function drawGlyph(pixels: Uint8ClampedArray, width: number, height: number, ch: string, x: number, y: number, color: { r: number; g: number; b: number }) {
  const cols = GLYPHS[ch] || GLYPHS.A;
  for (let cx = 0; cx < 5; cx++) {
    for (let cy = 0; cy < 7; cy++) {
      if (cols[cx] & (1 << cy)) fillRect(pixels, width, height, x + cx * 1.6, y + cy * 1.6, 1.5, 1.5, color);
    }
  }
}

function fill(pixels: Uint8ClampedArray, width: number, height: number, c: { r: number; g: number; b: number; a: number }) {
  for (let i = 0; i < pixels.length; i += 4) {
    pixels[i] = c.r;
    pixels[i + 1] = c.g;
    pixels[i + 2] = c.b;
    pixels[i + 3] = c.a;
  }
}

function setPx(pixels: Uint8ClampedArray, width: number, height: number, x: number, y: number, c: { r: number; g: number; b: number }) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  if (ix < 0 || iy < 0 || ix >= width || iy >= height) return;
  const i = (iy * width + ix) * 4;
  pixels[i] = c.r;
  pixels[i + 1] = c.g;
  pixels[i + 2] = c.b;
  pixels[i + 3] = 255;
}

function fillRect(pixels: Uint8ClampedArray, width: number, height: number, x: number, y: number, w: number, h: number, c: { r: number; g: number; b: number }) {
  const x0 = Math.max(0, Math.floor(x));
  const y0 = Math.max(0, Math.floor(y));
  const x1 = Math.min(width, Math.ceil(x + w));
  const y1 = Math.min(height, Math.ceil(y + h));
  for (let yy = y0; yy < y1; yy++) for (let xx = x0; xx < x1; xx++) setPx(pixels, width, height, xx, yy, c);
}

function fillRoundRect(pixels: Uint8ClampedArray, width: number, height: number, x: number, y: number, w: number, h: number, r: number, c: { r: number; g: number; b: number }) {
  const rr = Math.max(0, Math.min(r, w / 2, h / 2));
  for (let yy = Math.floor(y); yy < y + h; yy++) {
    for (let xx = Math.floor(x); xx < x + w; xx++) {
      const dx = xx < x + rr ? x + rr - xx : xx > x + w - rr ? xx - (x + w - rr) : 0;
      const dy = yy < y + rr ? y + rr - yy : yy > y + h - rr ? yy - (y + h - rr) : 0;
      if (dx * dx + dy * dy <= rr * rr + 0.5) setPx(pixels, width, height, xx, yy, c);
    }
  }
}

function fillCircle(pixels: Uint8ClampedArray, width: number, height: number, cx: number, cy: number, r: number, c: { r: number; g: number; b: number }) {
  const r2 = r * r;
  for (let yy = Math.floor(cy - r); yy <= cy + r; yy++) {
    for (let xx = Math.floor(cx - r); xx <= cx + r; xx++) {
      const dx = xx - cx;
      const dy = yy - cy;
      if (dx * dx + dy * dy <= r2) setPx(pixels, width, height, xx, yy, c);
    }
  }
}

function fillDiamond(pixels: Uint8ClampedArray, width: number, height: number, cx: number, cy: number, r: number, c: { r: number; g: number; b: number }) {
  for (let yy = Math.floor(cy - r); yy <= cy + r; yy++) {
    for (let xx = Math.floor(cx - r); xx <= cx + r; xx++) {
      if (Math.abs(xx - cx) + Math.abs(yy - cy) <= r) setPx(pixels, width, height, xx, yy, c);
    }
  }
}

function strokeRect(pixels: Uint8ClampedArray, width: number, height: number, x: number, y: number, w: number, h: number, c: { r: number; g: number; b: number }, t: number) {
  fillRect(pixels, width, height, x, y, w, t, c);
  fillRect(pixels, width, height, x, y + h - t, w, t, c);
  fillRect(pixels, width, height, x, y, t, h, c);
  fillRect(pixels, width, height, x + w - t, y, t, h, c);
}

function mix(a: { r: number; g: number; b: number }, b: { r: number; g: number; b: number }, t: number) {
  const k = Math.max(0, Math.min(1, t));
  return {
    r: Math.round(a.r + (b.r - a.r) * k),
    g: Math.round(a.g + (b.g - a.g) * k),
    b: Math.round(a.b + (b.b - a.b) * k),
  };
}

function escapeXml(value: string) {
  return value.replace(/[<>&"]/g, (ch) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;" }[ch] || ch));
}
