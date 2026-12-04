import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

export const SESSION_COOKIE_NAME = "bf_session";
export const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

export interface SessionTokenPayload {
  uid: string;
  email: string;
  name: string;
  plan: "starter" | "pro" | "coach";
  provider: "credentials" | "google" | "demo";
  iat: number;
  exp: number;
}

const globalForSecret = globalThis as typeof globalThis & {
  __bfAuthSecret?: string;
};

function getDataSecretPath(): string {
  const explicit = process.env.BEWERBFLOW_DATA_DIR?.trim();
  const root = explicit
    ? path.resolve(explicit)
    : process.env.VERCEL || process.env.VERCEL_ENV || process.env.AWS_LAMBDA_FUNCTION_NAME
    ? path.join(os.tmpdir(), "bewerbflow-data")
    : path.resolve(process.cwd(), ".bewerbflow-data");
  return path.join(root, ".auth-secret");
}

export function getAuthSecret(): string {
  const envSecret = process.env.AUTH_SECRET?.trim();
  if (envSecret && envSecret.length >= 16) {
    return envSecret;
  }
  if (globalForSecret.__bfAuthSecret) {
    return globalForSecret.__bfAuthSecret;
  }

  // On Vercel / AWS serverless runtimes (Node lambdas + Next.js Edge/Proxy),
  // random files in ephemeral /tmp cannot be shared reliably across isolates.
  // Derive a consistent deployment-level key when AUTH_SECRET is not set.
  const isServerless = Boolean(
    process.env.VERCEL || process.env.VERCEL_ENV || process.env.AWS_LAMBDA_FUNCTION_NAME
  );
  if (isServerless) {
    const seed =
      process.env.VERCEL_PROJECT_PRODUCTION_URL ||
      process.env.VERCEL_GIT_REPO_ID ||
      process.env.NEXT_PUBLIC_SITE_URL ||
      "bewerbflow-serverless";
    globalForSecret.__bfAuthSecret = crypto
      .createHash("sha256")
      .update(`${seed}::bf-hmac-key-v1`)
      .digest("hex");
    return globalForSecret.__bfAuthSecret;
  }

  try {
    const secretFile = getDataSecretPath();
    if (fs.existsSync(/*turbopackIgnore: true*/ secretFile)) {
      const existing = fs.readFileSync(/*turbopackIgnore: true*/ secretFile, "utf8").trim();
      if (existing.length >= 32) {
        globalForSecret.__bfAuthSecret = existing;
        return existing;
      }
    }
    fs.mkdirSync(path.dirname(secretFile), { recursive: true });
    const generated = crypto.randomBytes(32).toString("hex");
    fs.writeFileSync(/*turbopackIgnore: true*/ secretFile, generated, { mode: 0o600 });
    globalForSecret.__bfAuthSecret = generated;
    return generated;
  } catch {
    globalForSecret.__bfAuthSecret = crypto
      .createHash("sha256")
      .update("bewerbflow-local-fallback-key-v1")
      .digest("hex");
    return globalForSecret.__bfAuthSecret;
  }
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `scrypt$${salt}$${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  if (!storedHash || !storedHash.startsWith("scrypt$")) return false;
  const parts = storedHash.split("$");
  if (parts.length !== 3) return false;
  const [, salt, hexHash] = parts;
  if (!salt || !hexHash) return false;
  try {
    const expected = Buffer.from(hexHash, "hex");
    const actual = crypto.scryptSync(password, salt, 64);
    if (expected.length !== actual.length) return false;
    return crypto.timingSafeEqual(expected, actual);
  } catch {
    return false;
  }
}

function toBase64Url(input: string | Buffer): string {
  return Buffer.from(input)
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

function fromBase64Url(input: string): Buffer {
  const normalized = input.replace(/-/g, "+").replace(/_/g, "/");
  const pad = normalized.length % 4;
  return Buffer.from(pad ? normalized + "=".repeat(4 - pad) : normalized, "base64");
}

function signData(encodedPayload: string, secret: string): string {
  return toBase64Url(crypto.createHmac("sha256", secret).update(encodedPayload).digest());
}

export function signSessionToken(
  user: Omit<SessionTokenPayload, "iat" | "exp">,
  ttlSeconds = SESSION_TTL_SECONDS
): string {
  const now = Math.floor(Date.now() / 1000);
  const payload: SessionTokenPayload = {
    ...user,
    iat: now,
    exp: now + ttlSeconds,
  };
  const encoded = toBase64Url(JSON.stringify(payload));
  const sig = signData(encoded, getAuthSecret());
  return `${encoded}.${sig}`;
}

export function verifySessionToken(token?: string | null): SessionTokenPayload | null {
  if (!token || typeof token !== "string") return null;
  const dotIdx = token.indexOf(".");
  if (dotIdx <= 0) return null;
  const encoded = token.slice(0, dotIdx);
  const sig = token.slice(dotIdx + 1);
  if (!encoded || !sig) return null;

  try {
    const expectedSig = signData(encoded, getAuthSecret());
    const sigBuf = Buffer.from(sig);
    const expBuf = Buffer.from(expectedSig);
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      return null;
    }
    const decoded = JSON.parse(fromBase64Url(encoded).toString("utf8")) as SessionTokenPayload;
    const now = Math.floor(Date.now() / 1000);
    if (!decoded?.uid || !decoded?.email || typeof decoded.exp !== "number" || decoded.exp <= now) {
      return null;
    }
    return decoded;
  } catch {
    return null;
  }
}

export function sanitizeRedirectPath(raw?: string | null, fallback = "/studio"): string {
  if (!raw || typeof raw !== "string") return fallback;
  const trimmed = raw.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//") || trimmed.startsWith("/\\")) {
    return fallback;
  }
  if (/^[a-zA-Z][a-zA-Z\d+\-.]*:/.test(trimmed)) {
    return fallback;
  }
  return trimmed;
}
