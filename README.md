# Qraft

Studio-grade custom QR codes, AI artistic QR art, dynamic smart links, barcodes, and scan analytics.

Branding, pricing, and locales live in `src/config/brand.ts`.

## Run

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Demo workspace: `demo@qraft.app` / `qraft-demo`, or use **Open demo workspace**.

## Test

```bash
npm test
npm run build
```

## Environment

- `STRIPE_SECRET_KEY` — optional. Without it, checkout runs in demo upgrade / top-up mode.
- `IMAGE_GEN_API_URL` / `IMAGE_GEN_API_KEY` — optional AI image generation. Procedural artistic QR works without them.
- `NEXT_PUBLIC_SITE_URL` — canonical site URL for SEO.
- `QRAFT_DB_PATH` — SQLite path (defaults to `data/qraft.sqlite`).
