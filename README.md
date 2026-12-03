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
