import fs from "node:fs";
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

const DATA_ROOT = path.resolve(process.cwd(), ".bewerbflow-data");
const UPLOADS_DIR = path.join(DATA_ROOT, "uploads");
const BUNDLES_DIR = path.join(DATA_ROOT, "bundles");
const STATE_FILE = path.join(DATA_ROOT, "vault-state.json");

function ensureDirs() {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  fs.mkdirSync(BUNDLES_DIR, { recursive: true });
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

export function resolveSafeUploadPath(storageKey: string): string {
  const safeName = path.basename(storageKey);
  const fullPath = path.resolve(UPLOADS_DIR, safeName);
  if (!fullPath.startsWith(UPLOADS_DIR + path.sep)) {
    throw new Error("Invalid storage key path");
  }
  return fullPath;
}

export function readVaultState(): VaultState {
  ensureDirs();
  if (!fs.existsSync(STATE_FILE)) {
    const initial = buildDefaultVaultState();
    fs.writeFileSync(STATE_FILE, JSON.stringify(initial, null, 2), "utf8");
    return initial;
  }
  try {
    const raw = fs.readFileSync(STATE_FILE, "utf8");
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
    fs.writeFileSync(STATE_FILE, JSON.stringify(fallback, null, 2), "utf8");
    return fallback;
  }
}

export function writeVaultState(nextState: VaultState): VaultState {
  ensureDirs();
  const payload: VaultState = {
    ...nextState,
    updatedAt: new Date().toISOString(),
  };
  fs.writeFileSync(STATE_FILE, JSON.stringify(payload, null, 2), "utf8");
  return payload;
}

export function storeUploadedFile(buffer: Buffer, mimeType: string): string {
  ensureDirs();
  const extMap: Record<string, string> = {
    "application/pdf": ".pdf",
    "image/png": ".png",
    "image/jpeg": ".jpg",
    "image/webp": ".webp",
  };
  const ext = extMap[mimeType] || ".bin";
  const key = `${Date.now().toString(36)}-${crypto.randomUUID()}${ext}`;
  const dest = resolveSafeUploadPath(key);
  fs.writeFileSync(dest, buffer);
  return key;
}

export function readStoredFileBytes(storageKey: string): Buffer | null {
  const fullPath = resolveSafeUploadPath(storageKey);
  if (!fs.existsSync(fullPath)) return null;
  return fs.readFileSync(fullPath);
}

export function deleteStoredFile(storageKey: string): boolean {
  const fullPath = resolveSafeUploadPath(storageKey);
  if (fs.existsSync(fullPath)) {
    fs.unlinkSync(fullPath);
    return true;
  }
  return false;
}

export function resolveSafeBundlePath(bundleKey: string): string {
  const safeName = path.basename(bundleKey);
  const fullPath = path.resolve(BUNDLES_DIR, safeName);
  if (!fullPath.startsWith(BUNDLES_DIR + path.sep)) {
    throw new Error("Invalid bundle key path");
  }
  return fullPath;
}

export function storeBundlePdfBytes(bytes: Uint8Array, prefix = "bundle"): string {
  ensureDirs();
  const key = `${prefix}-${Date.now().toString(36)}-${crypto.randomUUID().slice(0, 8)}.pdf`;
  const dest = resolveSafeBundlePath(key);
  fs.writeFileSync(dest, Buffer.from(bytes));
  return key;
}

export function readBundlePdfBytes(bundleKey: string): Buffer | null {
  if (!bundleKey) return null;
  const fullPath = resolveSafeBundlePath(bundleKey);
  if (!fs.existsSync(fullPath)) return null;
  return fs.readFileSync(fullPath);
}

export function deleteBundlePdf(bundleKey: string): boolean {
  if (!bundleKey) return false;
  const fullPath = resolveSafeBundlePath(bundleKey);
  if (fs.existsSync(fullPath)) {
    fs.unlinkSync(fullPath);
    return true;
  }
  return false;
}
