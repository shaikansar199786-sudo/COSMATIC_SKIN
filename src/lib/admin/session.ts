import { cookies } from "next/headers";
import crypto from "crypto";
import { db } from "@/lib/db";

export const ADMIN_SESSION_COOKIE_NAME = "ozelis_admin_session";
export const ADMIN_SESSION_MAX_AGE = 8 * 60 * 60; // 8 hours in seconds
export const ADMIN_AUTH_SECRET =
  process.env.ADMIN_SESSION_SECRET ||
  process.env.ADMIN_AUTH_SECRET ||
  (process.env.NODE_ENV === "production"
    ? ""
    : "ozelis-luxury-admin-secret-2026-super-secure");

function getAdminSecret(): string {
  if (!ADMIN_AUTH_SECRET) {
    throw new Error("ADMIN_SESSION_SECRET must be set in production.");
  }
  return ADMIN_AUTH_SECRET;
}

function getCrypto(): any {
  return typeof (crypto as any)?.createHmac === "function"
    ? crypto
    : (crypto as any)?.default || require("crypto");
}

export interface AdminSessionPayload {
  adminId: string;
  email: string;
  name: string;
  role: "ADMIN" | "STAFF";
  createdAt: number;
}

export function createAdminSessionToken(payload: AdminSessionPayload): string {
  const data = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const signature = getCrypto()
    .createHmac("sha256", getAdminSecret())
    .update(data)
    .digest("base64url");
  return `${data}.${signature}`;
}

export function verifyAdminSessionToken(token: string): AdminSessionPayload | null {
  try {
    const [data, signature] = token.split(".");
    if (!data || !signature) return null;

    const expectedSignature = getCrypto()
      .createHmac("sha256", getAdminSecret())
      .update(data)
      .digest("base64url");

    const sigBuf = Buffer.from(signature, "utf8");
    const expBuf = Buffer.from(expectedSignature, "utf8");
    if (sigBuf.length !== expBuf.length || !getCrypto().timingSafeEqual(sigBuf, expBuf)) {
      return null;
    }

    const payload: AdminSessionPayload = JSON.parse(
      Buffer.from(data, "base64url").toString("utf8")
    );

    // 8-hour expiration check
    const now = Date.now();
    if (now - payload.createdAt > ADMIN_SESSION_MAX_AGE * 1000) {
      return null;
    }

    return payload;
  } catch (e) {
    return null;
  }
}

export async function setAdminSessionCookie(payload: AdminSessionPayload) {
  const token = createAdminSessionToken(payload);
  const cookieStore = cookies();
  cookieStore.set(ADMIN_SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: ADMIN_SESSION_MAX_AGE,
  });
  return token;
}

export async function clearAdminSessionCookie() {
  const cookieStore = cookies();
  cookieStore.set(ADMIN_SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: 0,
  });
}

export async function getCurrentAdmin() {
  try {
    const cookieStore = cookies();
    const token = cookieStore.get(ADMIN_SESSION_COOKIE_NAME)?.value;
    if (!token) return null;

    const payload = verifyAdminSessionToken(token);
    if (!payload?.adminId) return null;

    const admin = await db.adminUser.findUnique({
      where: { id: payload.adminId },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        isActive: true,
        lastLoginAt: true,
        createdAt: true,
      },
    });

    if (!admin || !admin.isActive) return null;
    return admin;
  } catch (err) {
    return null;
  }
}

// -------------------------------------------------------------
// In-Memory Rate Limiter: 5 attempts per 15 minutes per IP
// -------------------------------------------------------------
interface AttemptRecord {
  count: number;
  firstAttemptAt: number;
}

const loginAttempts = new Map<string, AttemptRecord>();
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const MAX_ATTEMPTS = 5;

export function checkAdminRateLimit(ip: string): {
  allowed: boolean;
  remainingAttempts: number;
  lockoutMinutesRemaining?: number;
} {
  const now = Date.now();
  const record = loginAttempts.get(ip);

  if (!record) {
    return { allowed: true, remainingAttempts: MAX_ATTEMPTS };
  }

  // If window has passed, reset
  if (now - record.firstAttemptAt > RATE_LIMIT_WINDOW_MS) {
    loginAttempts.delete(ip);
    return { allowed: true, remainingAttempts: MAX_ATTEMPTS };
  }

  if (record.count >= MAX_ATTEMPTS) {
    const msRemaining = RATE_LIMIT_WINDOW_MS - (now - record.firstAttemptAt);
    const minutesRemaining = Math.max(1, Math.ceil(msRemaining / (60 * 1000)));
    return {
      allowed: false,
      remainingAttempts: 0,
      lockoutMinutesRemaining: minutesRemaining,
    };
  }

  return {
    allowed: true,
    remainingAttempts: MAX_ATTEMPTS - record.count,
  };
}

export function recordFailedAdminAttempt(ip: string) {
  const now = Date.now();
  const record = loginAttempts.get(ip);

  if (!record || now - record.firstAttemptAt > RATE_LIMIT_WINDOW_MS) {
    loginAttempts.set(ip, { count: 1, firstAttemptAt: now });
  } else {
    record.count += 1;
  }
}

export function resetAdminRateLimit(ip: string) {
  loginAttempts.delete(ip);
}

