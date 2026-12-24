import { z } from "zod";

export const pseoFaqSchema = z.object({
  q: z.string().min(8),
  a: z.string().min(20),
});

export const pseoSectionSchema = z.object({
  heading: z.string().min(4),
  body: z.string().min(40),
});

export const pseoPageSchema = z.object({
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  locale: z.string().default("en"),
  page_type: z.enum(["qr_use_case", "barcode_format"]),
  primary_keyword: z.string().min(3),
  secondary_keywords: z.array(z.string()).min(1),
  title: z.string().min(10),
  meta_description: z.string().min(40).max(180),
  h1: z.string().min(8),
  intro_answer: z.string().min(80),
  unique_sections: z.array(pseoSectionSchema).min(2),
  faq: z.array(pseoFaqSchema).min(3),
  related_slugs: z.array(z.string()).min(1),
  quality_status: z.enum(["draft", "review", "indexable", "noindex"]),
  translation_status: z.record(z.string(), z.string()).optional(),
  updated_at: z.string().min(8),
  generator: z.object({
    qr_type: z.string().nullable().optional(),
    barcode_format: z.string().nullable().optional(),
    default_fields: z.record(z.string(), z.string()).optional(),
  }),
});

export const pseoPackSchema = z.object({
  version: z.number().int().positive(),
  locale: z.string(),
  pages: z.array(pseoPageSchema).min(1),
});

export type PseoPage = z.infer<typeof pseoPageSchema>;
export type PseoPack = z.infer<typeof pseoPackSchema>;
