import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { hashPassword, verifyPassword } from "@/lib/auth/crypto";
import {
  buildDefaultVaultState,
  buildStarterVaultState,
  resolveDataRoot,
  vaultStateExists,
  writeVaultState,
} from "@/lib/storage/repository";

export interface StoredUserRecord {
  id: string;
  email: string;
  name: string;
  passwordHash?: string;
  authProvider: "credentials" | "google" | "demo";
  googleSub?: string;
  emailVerified: boolean;
  plan: "starter" | "pro" | "coach";
  createdAt: string;
  lastLoginAt: string;
}

export type PublicUser = Pick<
  StoredUserRecord,
  "id" | "email" | "name" | "authProvider" | "emailVerified" | "plan"
>;

export const DEMO_USER_ID = "demo-youssef";
export const DEMO_USER_EMAIL = "demo@bewerbflow.app";

function getUsersIndexPath(): string {
  const root = resolveDataRoot();
  fs.mkdirSync(root, { recursive: true });
  return path.join(root, "users-index.json");
}

function readUsersIndex(): StoredUserRecord[] {
  const file = getUsersIndexPath();
  if (!fs.existsSync(/*turbopackIgnore: true*/ file)) {
    return [];
  }
  try {
    const parsed = JSON.parse(fs.readFileSync(/*turbopackIgnore: true*/ file, "utf8"));
    return Array.isArray(parsed) ? (parsed as StoredUserRecord[]) : [];
  } catch {
    return [];
  }
}

function writeUsersIndex(users: StoredUserRecord[]): void {
  const file = getUsersIndexPath();
  fs.writeFileSync(/*turbopackIgnore: true*/ file, JSON.stringify(users, null, 2), "utf8");
}

export function toPublicUser(u: StoredUserRecord): PublicUser {
  return {
    id: u.id,
    email: u.email,
    name: u.name,
    authProvider: u.authProvider,
    emailVerified: u.emailVerified,
    plan: u.plan,
  };
}

export function findUserById(userId: string): PublicUser | null {
  const users = readUsersIndex();
  const found = users.find((u) => u.id === userId);
  return found ? toPublicUser(found) : null;
}

export function createUserWithPassword({
  name,
  email,
  password,
}: {
  name: string;
  email: string;
  password: string;
}): PublicUser {
  const normalizedEmail = email.trim().toLowerCase();
  const cleanName = name.trim();
  const users = readUsersIndex();

  if (users.some((u) => u.email === normalizedEmail)) {
    throw new Error("EMAIL_EXISTS");
  }

  const now = new Date().toISOString();
  const record: StoredUserRecord = {
    id: `usr-${crypto.randomUUID().slice(0, 12)}`,
    email: normalizedEmail,
    name: cleanName,
    passwordHash: hashPassword(password),
    authProvider: "credentials",
    emailVerified: false,
    plan: "starter",
    createdAt: now,
    lastLoginAt: now,
  };

  users.push(record);
  writeUsersIndex(users);
  writeVaultState(
    buildStarterVaultState({ fullName: cleanName, email: normalizedEmail }),
    record.id
  );
  return toPublicUser(record);
}

export function authenticateUserWithPassword({
  email,
  password,
}: {
  email: string;
  password: string;
}): PublicUser | null {
  const normalizedEmail = email.trim().toLowerCase();
  const users = readUsersIndex();
  const idx = users.findIndex((u) => u.email === normalizedEmail);
  if (idx === -1) return null;

  const user = users[idx];
  if (!user.passwordHash || !verifyPassword(password, user.passwordHash)) {
    return null;
  }

  users[idx] = { ...user, lastLoginAt: new Date().toISOString() };
  writeUsersIndex(users);
  if (!vaultStateExists(user.id)) {
    writeVaultState(buildStarterVaultState({ fullName: user.name, email: user.email }), user.id);
  }
  return toPublicUser(users[idx]);
}

export function findOrCreateDemoUser(): PublicUser {
  const users = readUsersIndex();
  const existingIdx = users.findIndex((u) => u.id === DEMO_USER_ID);
  const now = new Date().toISOString();

  if (existingIdx !== -1) {
    users[existingIdx] = { ...users[existingIdx], lastLoginAt: now };
    writeUsersIndex(users);
    if (!vaultStateExists(DEMO_USER_ID)) {
      writeVaultState(buildDefaultVaultState(), DEMO_USER_ID);
    }
    return toPublicUser(users[existingIdx]);
  }

  const demoRecord: StoredUserRecord = {
    id: DEMO_USER_ID,
    email: DEMO_USER_EMAIL,
    name: "Youssef Boudada (Demo)",
    authProvider: "demo",
    emailVerified: true,
    plan: "pro",
    createdAt: now,
    lastLoginAt: now,
  };
  users.push(demoRecord);
  writeUsersIndex(users);
  writeVaultState(buildDefaultVaultState(), DEMO_USER_ID);
  return toPublicUser(demoRecord);
}

export function findOrCreateGoogleUser({
  email,
  name,
  googleSub,
}: {
  email: string;
  name: string;
  googleSub: string;
}): PublicUser {
  const normalizedEmail = email.trim().toLowerCase();
  const cleanName = name.trim() || normalizedEmail.split("@")[0];
  const users = readUsersIndex();
  const now = new Date().toISOString();

  const existingIdx = users.findIndex(
    (u) => u.googleSub === googleSub || u.email === normalizedEmail
  );

  if (existingIdx !== -1) {
    const updated: StoredUserRecord = {
      ...users[existingIdx],
      name: users[existingIdx].name || cleanName,
      googleSub,
      emailVerified: true,
      lastLoginAt: now,
    };
    users[existingIdx] = updated;
    writeUsersIndex(users);
    if (!vaultStateExists(updated.id)) {
      writeVaultState(
        buildStarterVaultState({ fullName: updated.name, email: updated.email }),
        updated.id
      );
    }
    return toPublicUser(updated);
  }

  const created: StoredUserRecord = {
    id: `usr-${crypto.randomUUID().slice(0, 12)}`,
    email: normalizedEmail,
    name: cleanName,
    authProvider: "google",
    googleSub,
    emailVerified: true,
    plan: "starter",
    createdAt: now,
    lastLoginAt: now,
  };
  users.push(created);
  writeUsersIndex(users);
  writeVaultState(
    buildStarterVaultState({ fullName: cleanName, email: normalizedEmail }),
    created.id
  );
  return toPublicUser(created);
}
