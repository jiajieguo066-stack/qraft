# Qraft programmatic SEO JSON packs

Ops can drop in updated JSON with **zero code changes**. The app loads, validates, and renders these files at build/runtime.

## Files

| File | Route pattern | Seed count |
|---|---|---|
| `src/data/pseo/qr-pages.json` | `/qr-code-generator/[slug]` | 30 English pages |
| `src/data/pseo/barcode-pages.json` | `/barcode-generator/[format]` | 10 English pages |

Localized marketing routes reuse the same English slug under `/{locale}/...`.

## Pack contract

```json
{
  "version": 1,
  "locale": "en",
  "pages": [ /* page objects */ ]
}
```

Each page object:

| Field | Type | Notes |
|---|---|---|
| `slug` | string | lowercase hyphenated; becomes the URL segment |
| `locale` | string | seed packs use `en` |
| `page_type` | `qr_use_case` \| `barcode_format` | |
| `primary_keyword` | string | |
| `secondary_keywords` | string[] | at least 1 |
| `title` | string | unique `<title>` |
| `meta_description` | string | 40–180 chars |
| `h1` | string | server-rendered H1 |
| `intro_answer` | string | 40–60 word GEO answer |
| `unique_sections` | `{ heading, body }[]` | at least 2 |
| `faq` | `{ q, a }[]` | at least 3, visible on the page |
| `related_slugs` | string[] | internal links |
| `quality_status` | `draft` \| `review` \| `indexable` \| `noindex` | only `indexable` enters the sitemap |
| `translation_status` | object | optional per-locale review state |
| `updated_at` | `YYYY-MM-DD` | used as sitemap `lastmod` |
| `generator.qr_type` | string \| null | QR pages; maps to studio type |
| `generator.barcode_format` | string \| null | barcode pages; `CODE128`, `EAN13`, `UPC`, `gs1-128`, `datamatrix`, `pdf417`, ... |
| `generator.default_fields` | object | optional studio defaults; barcode pages may include `bwip_bcid` |

Legacy aliases `/qr-code-generator/restaurant-menu` and `/qr-code-generator/google-reviews` 301 to `/menu` and `/google-review`.

Validation lives in `src/data/pseo/schema.ts` (Zod). Invalid packs fail the build/runtime parse instead of rendering a thin page.

## Publishing rules

- Keep slugs unique inside a pack.
- Set `quality_status` to `indexable` only after the page has unique copy, a working tool, and 3+ FAQs.
- `noindex` / `draft` pages stay reachable for review but are omitted from sharded sitemaps.
- After replacing a pack, redeploy (or revalidate) so `/sitemaps/pseo-qr.xml` and `/sitemaps/pseo-barcode.xml` pick up the new `lastmod`.
