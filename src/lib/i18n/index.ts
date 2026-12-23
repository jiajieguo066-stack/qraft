import { brand, type Locale } from "@/config/brand";
import { de } from "./de";
import { en } from "./en";
import { es } from "./es";
import { fr } from "./fr";
import { ja } from "./ja";
import type { Dictionary } from "./types";
import { zh } from "./zh";

export const dictionaries: Record<Locale, Dictionary> = { en, es, fr, de, ja, zh };

export function isLocale(value: string | undefined | null): value is Locale {
  return !!value && (brand.locales as readonly string[]).includes(value);
}

export function getDictionary(locale: string | undefined | null): Dictionary {
  return dictionaries[isLocale(locale) ? locale : brand.localeDefault];
}

export function resolveLocale(value: string | undefined | null): Locale {
  return isLocale(value) ? value : brand.localeDefault;
}

export type { Dictionary };
