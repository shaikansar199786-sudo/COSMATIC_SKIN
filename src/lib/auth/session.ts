import { cookies } from "next/headers";
import crypto from "crypto";
import { db } from "@/lib/db";

export const SESSION_COOKIE_NAME = "ozelis_session";
export const SESSION_MAX_AGE = 30 * 24 * 60 * 60; // 30 days in seconds
export const AUTH_SECRET = process.env.AUTH_SECRET || "ozelis-luxury-secret-key-2026";

function getCrypto(): any {
  return typeof (crypto as any)?.createHmac === "function"
    ? crypto
    : (crypto as any)?.default || require("crypto");
}

export interface SessionPayload {
  userId: string;
  phone: string;
  role?: string;
  createdAt: number;
}

export function createSessionToken(payload: SessionPayload): string {
  const data = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const signature = getCrypto()
    .createHmac("sha256", AUTH_SECRET)
    .update(data)
    .digest("base64url");
  return `${data}.${signature}`;
}

export function verifySessionToken(token: string): SessionPayload | null {
  try {
    const [data, signature] = token.split(".");
    if (!data || !signature) return null;

    const expectedSignature = getCrypto()
      .createHmac("sha256", AUTH_SECRET)
      .update(data)
      .digest("base64url");

    if (signature !== expectedSignature) return null;

    const payload: SessionPayload = JSON.parse(
      Buffer.from(data, "base64url").toString("utf8")
    );

    // 30 days expiration check
    const now = Date.now();
    if (now - payload.createdAt > SESSION_MAX_AGE * 1000) {
      return null;
    }

    return payload;
  } catch (e) {
    return null;
  }
}

export async function setSessionCookie(payload: SessionPayload) {
  const token = createSessionToken(payload);
  const cookieStore = cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });
  return token;
}

export async function clearSessionCookie() {
  const cookieStore = cookies();
  cookieStore.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}

export async function getCurrentUser() {
  try {
    const cookieStore = cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;

    if (!token) return null;

    const payload = verifySessionToken(token);
    if (!payload?.userId) return null;

    const user = await db.user.findUnique({
      where: { id: payload.userId },
      include: {
        addresses: {
          orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }],
        },
      },
    });

    return user;
  } catch (e) {
    return null;
  }
}
