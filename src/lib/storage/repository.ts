import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";
import {
  ApplicationRecord,
  CandidateProfile,
  CandidateProfileSchema,
  DripConfig,
  DripConfigSchema,
  TargetLead,
  VaultDocument,
} from "@/lib/schemas";
import { SAMPLE_CANDIDATE, SAMPLE_LEADS } from "@/lib/sample-portfolio";

export interface VaultState {
  profile: CandidateProfile;
  documents: VaultDocument[];
  leads: TargetLead[];
  applications: ApplicationRecord[];
  dripConfig: DripConfig;
  updatedAt: string;
}

function isCwdWritable(): boolean {
  try {
    fs.accessSync(process.cwd(), fs.constants.W_OK);
    return true;
  } catch {
    return false;
  }
}

export function isServerlessRuntime(): boolean {
  return Boolean(
    process.env.VERCEL ||
      process.env.VERCEL_ENV ||
      process.env.AWS_LAMBDA_FUNCTION_NAME ||
      !isCwdWritable()
  );
}

/**
 * Resolves a writable data root across local dev (.bewerbflow-data) and
 * read-only serverless runtimes like Vercel (/tmp/bewerbflow-data).
 */
export function resolveDataRoot(): string {
  const explicit = process.env.BEWERBFLOW_DATA_DIR?.trim();
  if (explicit) return path.resolve(explicit);
  if (isServerlessRuntime()) {
    return path.join(os.tmpdir(), "bewerbflow-data");
  }
  return path.resolve(process.cwd(), ".bewerbflow-data");
}

export function sanitizeUserId(userId?: string): string {
  const cleaned = (userId || "default").replace(/[^a-zA-Z0-9_-]/g, "");
  return cleaned.length >= 4 && cleaned.length <= 64 ? cleaned : "default";
}

function getStoragePaths(userId?: string) {
  const root = resolveDataRoot();
  const safeUser = sanitizeUserId(userId);
  const scopeRoot = safeUser === "default" ? root : path.join(root, "users", safeUser);
  return {
    root: scopeRoot,
    uploadsDir: path.join(scopeRoot, "uploads"),
    bundlesDir: path.join(scopeRoot, "bundles"),
    stateFile: path.join(scopeRoot, "vault-state.json"),
  };
}

function ensureDirs(userId?: string) {
  const { uploadsDir, bundlesDir } = getStoragePaths(userId);
  fs.mkdirSync(uploadsDir, { recursive: true });
  fs.mkdirSync(bundlesDir, { recursive: true });
}

export function buildStarterVaultState(seed: { fullName: string; email: string }): VaultState {
  return {
    profile: CandidateProfileSchema.parse({
      fullName: seed.fullName.trim() || "New Applicant",
      birthDate: "",
      birthPlace: "",
      nationality: "",
      address: "Deutschland",
      email: seed.email.trim(),
      phone: "+49 ",
      drivingLicense: "",
      targetProfession: "Ausbildung (2027)",
      germanCert: "",
      vocationalDiploma: "",
      activeContinuation: "",
      internship: "",
      skills: [],
      languages: [{ name: "Deutsch", level: "B2" }],
    }),
    documents: [],
    leads: SAMPLE_LEADS.map((l) => ({
      ...l,
      phone: "",
    })),
    applications: [],
    dripConfig: DripConfigSchema.parse({}),
    updatedAt: new Date().toISOString(),
  };
}

export function buildDefaultVaultState(): VaultState {
  return {
    profile: CandidateProfileSchema.parse({
      fullName: SAMPLE_CANDIDATE.fullName,
      birthDate: SAMPLE_CANDIDATE.birthDate,
      birthPlace: SAMPLE_CANDIDATE.birthPlace,
      nationality: SAMPLE_CANDIDATE.nationality,
      address: SAMPLE_CANDIDATE.address,
      email: SAMPLE_CANDIDATE.email,
      phone: SAMPLE_CANDIDATE.phone,
      drivingLicense: SAMPLE_CANDIDATE.drivingLicense,
      targetProfession: SAMPLE_CANDIDATE.targetProfession,
      germanCert: SAMPLE_CANDIDATE.germanCert,
      vocationalDiploma: SAMPLE_CANDIDATE.vocationalDiploma,
      activeContinuation: SAMPLE_CANDIDATE.activeContinuation,
      internship: SAMPLE_CANDIDATE.internship,
      skills: SAMPLE_CANDIDATE.skills,
      languages: SAMPLE_CANDIDATE.languages,
    }),
    documents: [],
    leads: SAMPLE_LEADS.map((l) => ({
      ...l,
      phone: "",
    })),
    applications: [],
    dripConfig: DripConfigSchema.parse({}),
    updatedAt: new Date().toISOString(),
  };
}

export function detectAllowedMimeFromBytes(buf: Buffer): string | null {
  if (buf.length < 4) return null;
  // %PDF-
  if (buf[0] === 0x25 && buf[1] === 0x50 && buf[2] === 0x44 && buf[3] === 0x46) {
    return "application/pdf";
  }
  // PNG: 89 50 4E 47
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) {
    return "image/png";
  }
  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return "image/jpeg";
  }
  // WEBP: RIFF....WEBP
  if (
    buf.length >= 12 &&
    buf.toString("ascii", 0, 4) === "RIFF" &&
    buf.toString("ascii", 8, 12) === "WEBP"
  ) {
    return "image/webp";
  }
  return null;
}

export function resolveSafeUploadPath(storageKey: string, userId?: string): string {
  const { uploadsDir } = getStoragePaths(userId);
  const safeName = path.basename(storageKey);
  const fullPath = path.resolve(uploadsDir, safeName);
  if (!fullPath.startsWith(uploadsDir + path.sep)) {
    throw new Error("Invalid storage key path");
  }
  return fullPath;
}

export function readVaultState(userId?: string): VaultState {
  ensureDirs(userId);
  const { stateFile } = getStoragePaths(userId);
  if (!fs.existsSync(/*turbopackIgnore: true*/ stateFile)) {
    const initial = buildDefaultVaultState();
    fs.writeFileSync(/*turbopackIgnore: true*/ stateFile, JSON.stringify(initial, null, 2), "utf8");
    return initial;
  }
  try {
    const raw = fs.readFileSync(/*turbopackIgnore: true*/ stateFile, "utf8");
    const parsed = JSON.parse(raw) as Partial<VaultState>;
    return {
      profile: CandidateProfileSchema.parse(parsed.profile),
      documents: Array.isArray(parsed.documents) ? parsed.documents : [],
      leads: Array.isArray(parsed.leads) ? parsed.leads : [],
      applications: Array.isArray(parsed.applications) ? parsed.applications : [],
      dripConfig: DripConfigSchema.parse(parsed.dripConfig || {}),
      updatedAt: parsed.updatedAt || new Date().toISOString(),
    };
  } catch {
    const fallback = buildDefaultVaultState();
    fs.writeFileSync(/*turbopackIgnore: true*/ stateFile, JSON.stringify(fallback, null, 2), "utf8");
    return fallback;
  }
}

export function writeVaultState(nextState: VaultState, userId?: string): VaultState {
  ensureDirs(userId);
  const { stateFile } = getStoragePaths(userId);
  const payload: VaultState = {
    ...nextState,
    updatedAt: new Date().toISOString(),
  };
  fs.writeFileSync(/*turbopackIgnore: true*/ stateFile, JSON.stringify(payload, null, 2), "utf8");
  return payload;
}

export function vaultStateExists(userId?: string): boolean {
  const { stateFile } = getStoragePaths(userId);
  return fs.existsSync(/*turbopackIgnore: true*/ stateFile);
}

export function storeUploadedFile(buffer: Buffer, mimeType: string, userId?: string): string {
  ensureDirs(userId);
  const extMap: Record<string, string> = {
    "application/pdf": ".pdf",
    "image/png": ".png",
    "image/jpeg": ".jpg",
    "image/webp": ".webp",
  };
  const ext = extMap[mimeType] || ".bin";
  const key = `${Date.now().toString(36)}-${crypto.randomUUID()}${ext}`;
  const dest = resolveSafeUploadPath(key, userId);
  fs.writeFileSync(/*turbopackIgnore: true*/ dest, buffer);
  return key;
}

export function readStoredFileBytes(storageKey: string, userId?: string): Buffer | null {
  const fullPath = resolveSafeUploadPath(storageKey, userId);
  if (!fs.existsSync(/*turbopackIgnore: true*/ fullPath)) return null;
  return fs.readFileSync(/*turbopackIgnore: true*/ fullPath);
}

export function deleteStoredFile(storageKey: string, userId?: string): boolean {
  const fullPath = resolveSafeUploadPath(storageKey, userId);
  if (fs.existsSync(/*turbopackIgnore: true*/ fullPath)) {
    fs.unlinkSync(/*turbopackIgnore: true*/ fullPath);
    return true;
  }
  return false;
}

export function resolveSafeBundlePath(bundleKey: string, userId?: string): string {
  const { bundlesDir } = getStoragePaths(userId);
  const safeName = path.basename(bundleKey);
  const fullPath = path.resolve(bundlesDir, safeName);
  if (!fullPath.startsWith(bundlesDir + path.sep)) {
    throw new Error("Invalid bundle key path");
  }
  return fullPath;
}

export function storeBundlePdfBytes(bytes: Uint8Array, prefix = "bundle", userId?: string): string {
  ensureDirs(userId);
  const key = `${prefix}-${Date.now().toString(36)}-${crypto.randomUUID().slice(0, 8)}.pdf`;
  const dest = resolveSafeBundlePath(key, userId);
  fs.writeFileSync(/*turbopackIgnore: true*/ dest, Buffer.from(bytes));
  return key;
}

export function readBundlePdfBytes(bundleKey: string, userId?: string): Buffer | null {
  if (!bundleKey) return null;
  const fullPath = resolveSafeBundlePath(bundleKey, userId);
  if (!fs.existsSync(/*turbopackIgnore: true*/ fullPath)) return null;
  return fs.readFileSync(/*turbopackIgnore: true*/ fullPath);
}

export function deleteBundlePdf(bundleKey: string, userId?: string): boolean {
  if (!bundleKey) return false;
  const fullPath = resolveSafeBundlePath(bundleKey, userId);
  if (fs.existsSync(/*turbopackIgnore: true*/ fullPath)) {
    fs.unlinkSync(/*turbopackIgnore: true*/ fullPath);
    return true;
  }
  return false;
}
