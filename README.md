# Qraft

Studio-grade custom QR codes, AI artistic QR art, dynamic smart links, barcodes, and scan analytics.

Branding lives in `src/config/brand.ts`. Canonical URLs come from `NEXT_PUBLIC_SITE_URL` via `src/lib/site-url.ts`.

## Run

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Demo workspace: `demo@qraft.app` / `qraft-demo`, or use **Open demo workspace**.

Without `DATABASE_URL`, Qraft uses SQLite (`data/qraft.sqlite`, or `/tmp/qraft.sqlite` on Vercel). Set `DATABASE_URL` to a Neon/Postgres connection string in production.

Demo/keyless upgrades work only outside production (`NODE_ENV !== "production"` and `VERCEL !== "1"`). Production checkout requires Stripe.

## Test

```bash
npm test
npm run build
```

`npm test` runs against SQLite and does not need a live Postgres instance. The Postgres adapter SQL/schema layer is unit-tested separately.

## Environment

| Variable | Required in production | Purpose |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | yes | Canonical origin, no trailing slash |
| `DATABASE_URL` | yes | Neon/Postgres connection string |
| `STRIPE_SECRET_KEY` | yes | Stripe API |
| `STRIPE_WEBHOOK_SECRET` | yes | `POST /api/stripe/webhook` signatures |
| `STRIPE_PRICE_PRO_MONTHLY` | yes | Pro $9.99/mo price ID |
| `STRIPE_PRICE_PRO_YEARLY` | yes | Pro $79/yr price ID |
| `STRIPE_PRICE_BUSINESS_MONTHLY` | yes | Business $24.99/mo price ID |
| `STRIPE_PRICE_BUSINESS_YEARLY` | yes | Business $199/yr price ID |
| `CRON_SECRET` | yes | Protects `POST /api/cron/trial-reminders` |
| `NEXT_PUBLIC_GA4_ID` | recommended | GA4 browser + Measurement Protocol |
| `GA4_API_SECRET` | recommended | Server-side `purchase_completed` |
| `NEXT_PUBLIC_POSTHOG_KEY` | recommended | PostHog browser SDK |
| `POSTHOG_API_KEY` | optional | PostHog server capture |
| `RESEND_API_KEY` | recommended | Trial reminder email delivery |
| `EMAIL_FROM` | optional | From header for Resend |
| `QRAFT_DB_PATH` | no | SQLite path override |
| `QRAFT_IP_SALT` | recommended | Scan IP hashing |
| `IMAGE_GEN_API_URL` / `IMAGE_GEN_API_KEY` | no | Optional AI image generation |

See `.env.example` for a copy-paste template.

## Pricing

- Free: $0
- Pro: $9.99/month or $79/year
- Business: $24.99/month or $199/year

## Programmatic SEO packs

Ops can replace:

- `src/data/pseo/qr-pages.json` → `/qr-code-generator/[slug]`
- `src/data/pseo/barcode-pages.json` → `/barcode-generator/[format]`

The JSON contract is documented in `src/data/pseo/README.md`. Invalid packs fail Zod validation in `src/data/pseo/schema.ts`.

## SEO endpoints

- `/sitemap.xml` — sitemap index
- `/sitemaps/core.xml`, `/sitemaps/pseo-qr.xml`, `/sitemaps/pseo-barcode.xml`
- `/robots.txt` — disallows `/app/`, `/api/`, `/r/`
- `/llms.txt`, `/llms-full.txt`
- `/r/[slug]` — 302 with `X-Robots-Tag: noindex, nofollow`

## Billing webhooks

`POST /api/stripe/webhook` verifies `stripe-signature`, stores `event.id` in `stripe_webhook_events`, and handles checkout completion, invoice renewal, subscription updates/cancels, refunds, and disputes.

## Trial reminders

`POST /api/cron/trial-reminders` with `Authorization: Bearer $CRON_SECRET` sends day 3/5/6/7 emails and advances `trial_reminder_stage` idempotently.
