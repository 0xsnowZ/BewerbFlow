import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");

test("BewerbFlow - bold-modern design tokens are defined in globals.css", () => {
  const css = fs.readFileSync(path.join(rootDir, "src/app/globals.css"), "utf8");
  for (const token of ["--bg: #efede8", "--bg-2: #e5e2da", "--ink: #0d0d10", "--green: #bfd58f", "--line: #dad6c9"]) {
    assert.ok(css.includes(token), `Missing design token: ${token}`);
  }
  assert.ok(css.includes("prefers-reduced-motion: reduce"), "Must support reduced motion");
  assert.ok(css.includes("@media print"), "Must define A4 print rules");
  assert.ok(css.includes('[dir="rtl"] body'), "Must configure RTL Cairo typography");
  assert.ok(css.includes("var(--font-cairo)"), "Must reference Cairo font variable");
  assert.ok(css.includes("direction: ltr;"), "Must lock German DIN 5008 .a4-sheet strictly LTR");
});

test("BewerbFlow - Phase 1 routes and components exist cleanly", () => {
  const required = [
    "src/app/page.tsx",
    "src/app/studio/page.tsx",
    "src/app/design-system/page.tsx",
    "src/components/landing/LandingView.tsx",
    "src/components/landing/Navbar.tsx",
    "src/components/studio/Din5008PreviewSheet.tsx",
    "src/components/studio/StudioView.tsx",
    "src/components/ui/MotionChoreographer.tsx",
    "src/components/ui/LanguageProvider.tsx",
    "src/lib/i18n/translations.ts",
    "src/lib/sample-portfolio.ts",
  ];
  for (const rel of required) {
    assert.ok(fs.existsSync(path.join(rootDir, rel)), `Missing file: ${rel}`);
  }
  const layoutSrc = fs.readFileSync(path.join(rootDir, "src/app/layout.tsx"), "utf8");
  assert.ok(layoutSrc.includes("--font-cairo"), "Root layout must configure Cairo Arabic font");
  assert.ok(layoutSrc.includes("LanguageProvider"), "Root layout must wrap LanguageProvider");
});

test("BewerbFlow - sample portfolio data and DIN 5008 audit fixes match Youssef Boudada audit", () => {
  const dataSrc = fs.readFileSync(path.join(rootDir, "src/lib/sample-portfolio.ts"), "utf8");
  assert.ok(dataSrc.includes("Youssef Boudada"));
  assert.ok(dataSrc.includes("Sehr geehrte Frau Bergmann,"));
  assert.ok(dataSrc.includes("ISTA Inezgane"));
  assert.ok(dataSrc.includes("237 / 300"));
  assert.ok(dataSrc.includes("Handwerkliches Geschick"));
});

test("BewerbFlow - bespoke brand logo, favicon, OpenGraph card & vector assets exist", () => {
  const brandFiles = [
    "src/app/icon.svg",
    "src/app/apple-icon.tsx",
    "src/app/opengraph-image.tsx",
    "src/components/ui/BrandLogo.tsx",
    "public/brand/bewerbflow-mark.svg",
    "public/brand/bewerbflow-wordmark.svg",
    "vercel.json",
    "src/app/api/health/route.ts",
  ];
  for (const rel of brandFiles) {
    assert.ok(fs.existsSync(path.join(rootDir, rel)), `Missing brand asset: ${rel}`);
  }
  const markSvg = fs.readFileSync(path.join(rootDir, "public/brand/bewerbflow-mark.svg"), "utf8");
  assert.ok(markSvg.includes("<svg"), "Mark SVG must have <svg> root");
  assert.ok(markSvg.includes("#0d0d10"), "Mark SVG must use obsidian brand ink");
  assert.ok(markSvg.includes("#bfd58f"), "Mark SVG must use sage approval seal");
  const wordmarkSvg = fs.readFileSync(path.join(rootDir, "public/brand/bewerbflow-wordmark.svg"), "utf8");
  assert.ok(wordmarkSvg.includes("Bewerb"), "Wordmark SVG must include Bewerb");
  assert.ok(wordmarkSvg.includes("Flow"), "Wordmark SVG must include Flow");
});
