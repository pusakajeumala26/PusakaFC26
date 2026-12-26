import { cookies } from "next/headers";
import crypto from "crypto";
import {
  ADMIN_SESSION_COOKIE,
  ADMIN_SESSION_MAX_AGE,
  SUPER_ADMIN_PASSWORD_ENV,
  SUPER_ADMIN_SESSION_COOKIE,
  SUPER_ADMIN_SESSION_MAX_AGE,
  PUBLIC_SUPER_ADMIN_SESSION_COOKIE,
  ADMIN_PASSWORD_ENV,
} from "@/lib/constants";
import { db } from "@/lib/db";

// Session token = base64(payload).signature(HMAC-SHA256)
// payload: { exp: number }

function getSecret(): string {
  const secret = process.env.ADMIN_SESSION_SECRET || process.env.NEXTAUTH_SECRET;
  // Fail closed: a built-in fallback would let anyone forge a session.
  if (!secret) throw new Error("ADMIN_SESSION_SECRET is not configured.");
  return secret;
}

function sign(data: string): string {
  return crypto.createHmac("sha256", getSecret()).update(data).digest("hex");
}

export function createSessionToken(): string {
  return createToken(ADMIN_SESSION_MAX_AGE);
}

function createToken(maxAge: number): string {
  const exp = Date.now() + maxAge * 1000;
  const payload = Buffer.from(JSON.stringify({ exp })).toString("base64url");
  const sig = sign(payload);
  return `${payload}.${sig}`;
}

export function verifySessionToken(token: string | undefined): boolean {
  if (!token) return false;
  const parts = token.split(".");
  if (parts.length !== 2) return false;
  if (!process.env.ADMIN_SESSION_SECRET && !process.env.NEXTAUTH_SECRET) return false;
  const [payload, sig] = parts;
  const expected = sign(payload);
  // Timing-safe comparison
  if (
    sig.length !== expected.length ||
    !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))
  ) {
    return false;
  }
  try {
    const decoded = JSON.parse(Buffer.from(payload, "base64url").toString());
    if (typeof decoded.exp !== "number") return false;
    return decoded.exp > Date.now();
  } catch {
    return false;
  }
}

export async function setSessionCookie(token: string) {
  const store = await cookies();
  store.set(ADMIN_SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: ADMIN_SESSION_MAX_AGE,
  });
}

export function createSuperAdminSessionToken(): string {
  return createToken(SUPER_ADMIN_SESSION_MAX_AGE);
}

export async function setSuperAdminSessionCookie(token: string) {
  const store = await cookies();
  store.set(SUPER_ADMIN_SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SUPER_ADMIN_SESSION_MAX_AGE,
  });
}

export async function setPublicSuperAdminSessionCookie(token: string) {
  const store = await cookies();
  store.set(PUBLIC_SUPER_ADMIN_SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SUPER_ADMIN_SESSION_MAX_AGE,
  });
}

export async function clearSuperAdminSessionCookie() {
  const store = await cookies();
  store.delete(SUPER_ADMIN_SESSION_COOKIE);
}

export async function clearPublicSuperAdminSessionCookie() {
  const store = await cookies();
  store.delete(PUBLIC_SUPER_ADMIN_SESSION_COOKIE);
}

export async function clearSessionCookie() {
  const store = await cookies();
  store.delete(ADMIN_SESSION_COOKIE);
}

export async function getSessionToken(): Promise<string | undefined> {
  const store = await cookies();
  return store.get(ADMIN_SESSION_COOKIE)?.value;
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const token = await getSessionToken();
  return verifySessionToken(token);
}

export async function isSuperAdminAuthenticated(): Promise<boolean> {
  if (!(await isAdminAuthenticated())) return false;
  return isSuperAdminCookieValid();
}

/** Super Admin verification used by the public registration Super Admin Mode. */
export async function isPublicSuperAdminAuthenticated(): Promise<boolean> {
  const store = await cookies();
  return verifySessionToken(store.get(PUBLIC_SUPER_ADMIN_SESSION_COOKIE)?.value);
}

async function isSuperAdminCookieValid(): Promise<boolean> {
  const store = await cookies();
  return verifySessionToken(store.get(SUPER_ADMIN_SESSION_COOKIE)?.value);
}

function normalizeEnvironmentSecret(value: string): string {
  const normalized = value.trim();
  if (
    normalized.length >= 2 &&
    ((normalized.startsWith('"') && normalized.endsWith('"')) ||
      (normalized.startsWith("'") && normalized.endsWith("'")))
  ) {
    return normalized.slice(1, -1);
  }
  return normalized;
}

export function getAdminPassword(): string {
  const configured = process.env[ADMIN_PASSWORD_ENV];
  return configured ? normalizeEnvironmentSecret(configured) : "";
}

export function getSuperAdminPassword(): string {
  return normalizeEnvironmentSecret(process.env[SUPER_ADMIN_PASSWORD_ENV] || "");
}

export function secretsMatch(input: string, expected: string): boolean {
  const inputBuffer = Buffer.from(input);
  const expectedBuffer = Buffer.from(expected);
  if (!expectedBuffer.length || inputBuffer.length !== expectedBuffer.length) {
    return false;
  }
  return crypto.timingSafeEqual(inputBuffer, expectedBuffer);
}

// ---- IP extraction ----
export function getClientIP(req: Request): string {
  const headers = req.headers;
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0].trim();
  }
  return headers.get("x-real-ip") || "unknown";
}
