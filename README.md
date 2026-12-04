# BewerbFlow — DIN 5008 Auto-Bewerbung Studio & Outreach SaaS

A standalone Next.js App Router platform inspired by bold-modern editorial UI (`#efede8` warm paper, obsidian `#0d0d10` pills, `#bfd58f` sage verification badges, and GSAP choreography) designed to pair cleanly with the **AutoAzubi Extractor** Chrome extension.

## Key Features
- **Bold-Modern Landing & Design System (`/`, `/design-system`)**: GSAP-choreographed showcase featuring live DIN 5008 sample portfolio tabs and 10-page PDF audit diffing.
- **Certificate OCR Vault (`/vault`)**: Drag-and-drop certificate PDFs, portrait photos, and field work photos (`Arbeitsproben`). Uses cloud Vision (`GEMINI_API_KEY`) or local `pdftotext` / `pdftoppm` + `tesseract` OCR with timeline gap detection.
- **DIN 5008 Document Studio (`/studio`)**: Parses AutoAzubi `.xlsx`/`.csv`/`.json` 11-column exports, generates truth-grounded German Motivationsschreiben + Lebensläufe with DACH grammar checks, and compiles real `< 4.5 MB` multi-page merged PDFs via `pdf-lib`.
- **Batch Tailoring, Safe Drip Outreach & Kanban CRM (`/tracker`)**: Generates tailored PDFs across selected company batches, schedules sends during German business hours (`Mon–Fri 07:30–17:30 Europe/Berlin`) with `3–8 min` jitter & daily caps via SMTP/Gmail OAuth MIME dispatch, and tracks responses with 10-day follow-up alerts.
- **PostgreSQL & EU Object Storage Ready (`src/db/schema.sql`)**: Ships with zero-config local persistence under `.bewerbflow-data/` and clean configuration for EU Postgres / S3 / OpenAI / Gemini / SMTP via `.env.example`.

## Quick Start
```bash
npm install
npm test
npm run lint
npm run build
npm run dev
```

## Deploy on Vercel

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2F0xsnowZ%2FBewerbFlow)

1. Push/import [`0xsnowZ/BewerbFlow`](https://github.com/0xsnowZ/BewerbFlow) on Vercel (`Framework Preset: Next.js`).
2. Storage adapts automatically: on read-only serverless runtimes (`VERCEL=1`), runtime vault state and generated PDFs automatically fall back to `/tmp/bewerbflow-data` so demo & studio workflows work immediately with zero `EROFS` errors.
3. Optional Environment Variables in **Project Settings -> Environment Variables**:
   - `GEMINI_API_KEY` or `OPENAI_API_KEY` — enables cloud multimodal OCR (`PDF` + image certificates) & AI cover-letter drafting on Vercel where local `pdftotext`/`tesseract` binaries aren't present.
   - `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` — enables live staggered Safe Drip dispatch instead of MIME preview mode.
   - `NEXT_PUBLIC_SITE_URL` — canonical public domain (`https://your-app.vercel.app`) for OpenGraph cards (`/opengraph-image`).
   - `DATABASE_URL` & S3 credentials (from `.env.example`) — for multi-tenant persistent storage beyond ephemeral warm containers.
4. Health check endpoint after deploy: `GET /api/health` (returns `storageMode`, active AI/SMTP providers, and environment).
