import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");

test("BewerbFlow Phase 2 - DB schema, storage, OCR, writer, importer, PDF & API files exist", () => {
  const required = [
    "src/db/schema.sql",
    "src/lib/schemas.ts",
    "src/lib/storage/repository.ts",
    "src/lib/ocr/extractor.ts",
    "src/lib/ai/writer.ts",
    "src/lib/pdf/compiler.ts",
    "src/lib/leads/importer.ts",
    "src/app/api/vault/route.ts",
    "src/app/api/vault/upload/route.ts",
    "src/app/api/vault/documents/[id]/route.ts",
    "src/app/api/leads/import/route.ts",
    "src/app/api/generate-draft/route.ts",
    "src/app/api/pdf/compile/route.ts",
    "src/app/vault/page.tsx",
    "src/components/vault/VaultView.tsx",
  ];
  for (const rel of required) {
    assert.ok(fs.existsSync(path.join(rootDir, rel)), `Missing Phase 2 artifact: ${rel}`);
  }
});

test("BewerbFlow Phase 2 - Postgres schema covers multi-tenant GDPR vault and application tables", () => {
  const sql = fs.readFileSync(path.join(rootDir, "src/db/schema.sql"), "utf8");
  for (const table of ["users", "candidate_profiles", "vault_documents", "leads", "applications"]) {
    assert.ok(sql.includes(`CREATE TABLE IF NOT EXISTS ${table}`), `Missing table ${table}`);
  }
});
