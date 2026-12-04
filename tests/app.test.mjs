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
    "src/app/about/page.tsx",
    "src/components/about/AboutView.tsx",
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
    "src/proxy.ts",
    "src/lib/auth/crypto.ts",
    "src/lib/auth/users.ts",
    "src/lib/auth/session.ts",
    "src/components/ui/AuthProvider.tsx",
    "src/components/auth/AuthCard.tsx",
    "src/app/login/page.tsx",
    "src/app/register/page.tsx",
    "src/app/api/auth/login/route.ts",
    "src/app/api/auth/register/route.ts",
    "src/app/api/auth/logout/route.ts",
    "src/app/api/auth/me/route.ts",
    "src/app/api/auth/google/route.ts",
    "src/app/api/auth/google/callback/route.ts",
    "src/components/ui/FloatingToast.tsx",
    "src/components/ui/MobileWorkspaceNav.tsx",
  ];
  for (const rel of brandFiles) {
    assert.ok(fs.existsSync(path.join(rootDir, rel)), `Missing brand asset: ${rel}`);
  }
  const motionSrc = fs.readFileSync(path.join(rootDir, "src/components/ui/MotionChoreographer.tsx"), "utf8");
  assert.ok(!motionSrc.includes("repeat: -1"), "MotionChoreographer must stay calm with no endless loops");
  assert.ok(!motionSrc.includes("requestAnimationFrame"), "MotionChoreographer must not run idle rAF tilt loops");
  assert.ok(motionSrc.includes("#inlineImg") && motionSrc.includes("#ideaPill"), "MotionChoreographer must animate hero pill hovers");
  assert.ok(motionSrc.includes("#paperStage"), "MotionChoreographer must animate backdrop sphere parallax");
  const cssSrc = fs.readFileSync(path.join(rootDir, "src/app/globals.css"), "utf8");
  assert.ok(cssSrc.includes(":focus-visible"), "globals.css must style focus-visible outlines");
  assert.ok(cssSrc.includes(".pb-mobile-dock"), "globals.css must reserve mobile bottom dock safe area");
  const schemaSql = fs.readFileSync(path.join(rootDir, "src/db/schema.sql"), "utf8");
  assert.ok(schemaSql.includes("password_hash"), "Users table must include password_hash");
  assert.ok(schemaSql.includes("auth_provider"), "Users table must include auth_provider");
  assert.ok(schemaSql.includes("user_sessions"), "Schema must include user_sessions");
  const markSvg = fs.readFileSync(path.join(rootDir, "public/brand/bewerbflow-mark.svg"), "utf8");
  assert.ok(markSvg.includes("<svg"), "Mark SVG must have <svg> root");
  assert.ok(markSvg.includes("#0d0d10"), "Mark SVG must use obsidian brand ink");
  assert.ok(markSvg.includes("#bfd58f"), "Mark SVG must use sage approval seal");
  const wordmarkSvg = fs.readFileSync(path.join(rootDir, "public/brand/bewerbflow-wordmark.svg"), "utf8");
  assert.ok(wordmarkSvg.includes("Bewerb"), "Wordmark SVG must include Bewerb");
  assert.ok(wordmarkSvg.includes("Flow"), "Wordmark SVG must include Flow");
});

test("BewerbFlow - landing page uses generic demo data and single unauthenticated navbar CTA", () => {
  const landingSrc = fs.readFileSync(path.join(rootDir, "src/components/landing/LandingView.tsx"), "utf8");
  assert.ok(!landingSrc.includes("Youssef"), "LandingView must not hardcode personal name");
  assert.ok(!landingSrc.includes("Boudada"), "LandingView must not hardcode personal surname");
  assert.ok(!landingSrc.includes('"YB"'), "LandingView avatars must use generic initials");
  assert.ok(!landingSrc.includes("figurine-art-violet"), "LandingView must not use distorted oval widget");
  assert.ok(!landingSrc.includes("sphere sp-"), "LandingView must not render overlapping spheres");
  assert.ok(landingSrc.includes("hero-fluted-pill"), "LandingView hero must render sculptural fluted pill");
  assert.ok(landingSrc.includes("hero-sage-pill"), "LandingView hero must render sage concentric orb pill");
  assert.ok(landingSrc.includes("showcase-orb orb-7"), "LandingView must render ambient moving spheres behind A4 sheet");
  assert.ok(!landingSrc.includes("mini-well"), "LandingView cards must use flat single-layer cards without nested gray wells");
  assert.ok(landingSrc.includes("LANDING_GENERIC_CANDIDATE"), "LandingView must pass generic showcase profile");
  assert.ok(landingSrc.includes("LANDING_GENERIC_AUDIT_FIXES"), "LandingView modal must use generic audit items");

  const i18nSrc = fs.readFileSync(path.join(rootDir, "src/lib/i18n/translations.ts"), "utf8");
  assert.ok(!i18nSrc.includes("Youssef"), "Public translations must use generic sample names");
  assert.ok(!i18nSrc.includes("يوسف"), "Arabic translations must use generic sample names");
  assert.ok(!/DIN.?5008/i.test(i18nSrc), "User-facing translations must avoid technical DIN 5008 jargon");

  const navbarSrc = fs.readFileSync(path.join(rootDir, "src/components/landing/Navbar.tsx"), "utf8");
  assert.ok(
    navbarSrc.includes("!isAuthPage ?"),
    "Navbar must render only one single primary CTA pill when signed out"
  );
  assert.ok(navbarSrc.includes('"/about"'), "Navbar must link to /about instead of design-system");
  assert.ok(!navbarSrc.includes("ChevronDown"), "Navbar must not render fake dropdown arrows on anchor links");
  assert.ok(!navbarSrc.includes("nav.tryStudio"), "Navbar must hide Try Studio button when signed in");
  const aboutSrc = fs.readFileSync(path.join(rootDir, "src/components/about/AboutView.tsx"), "utf8");
  assert.ok(aboutSrc.includes("t.about"), "AboutView must render localized about content");
  const legacyDsSrc = fs.readFileSync(path.join(rootDir, "src/app/design-system/page.tsx"), "utf8");
  assert.ok(legacyDsSrc.includes('redirect("/about")'), "Legacy /design-system route must redirect to /about");

  assert.ok(
    fs.existsSync(path.join(rootDir, "src/components/ui/WorkspaceSteps.tsx")),
    "WorkspaceSteps component must exist"
  );
  const authSrc = fs.readFileSync(path.join(rootDir, "src/components/auth/AuthCard.tsx"), "utf8");
  assert.ok(authSrc.includes("showPassword"), "AuthCard must support password visibility toggle");
  assert.ok(authSrc.includes("panelHighlights"), "AuthCard must include editorial split showcase panel");
  assert.ok(authSrc.includes("window.location.replace"), "AuthCard must use full navigation after login");
  const vaultSrc = fs.readFileSync(path.join(rootDir, "src/components/vault/VaultView.tsx"), "utf8");
  assert.ok(vaultSrc.includes("WorkspaceSteps"), "VaultView must include WorkspaceSteps pipeline nav");
  assert.ok(vaultSrc.includes("onDrop"), "VaultView must support drag-and-drop file upload");
  const studioSrc = fs.readFileSync(path.join(rootDir, "src/components/studio/StudioView.tsx"), "utf8");
  assert.ok(studioSrc.includes("LANDING_GENERIC_AUDIT_FIXES"), "StudioView must use generic audit items");
  assert.ok(studioSrc.includes("leadFilter"), "StudioView must support target lead filtering");
  const trackerSrc = fs.readFileSync(path.join(rootDir, "src/components/tracker/TrackerView.tsx"), "utf8");
  assert.ok(trackerSrc.includes("kpiTotal"), "TrackerView must display pipeline telemetry KPIs");
  assert.ok(trackerSrc.includes("searchQuery"), "TrackerView must support application search filter");
});
