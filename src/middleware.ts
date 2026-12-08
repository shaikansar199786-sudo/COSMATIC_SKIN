import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Customer Session Settings
const AUTH_SECRET = process.env.AUTH_SECRET || "ozelis-luxury-secret-key-2026";
const SESSION_COOKIE_NAME = "ozelis_session";
const SESSION_MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000;

// Admin Session Settings
const ADMIN_AUTH_SECRET =
  process.env.ADMIN_AUTH_SECRET || "ozelis-luxury-admin-secret-2026-super-secure";
const ADMIN_SESSION_COOKIE_NAME = "ozelis_admin_session";
const ADMIN_SESSION_MAX_AGE_MS = 8 * 60 * 60 * 1000; // 8 hours

// Edge-compatible HMAC-SHA256 signature verification for Customer
async function verifySessionEdge(token: string): Promise<any | null> {
  try {
    const parts = token.split(".");
    if (parts.length !== 2) return null;

    const [dataB64Url, signatureB64Url] = parts;
    if (!dataB64Url || !signatureB64Url) return null;

    const enc = new TextEncoder();
    const key = await crypto.subtle.importKey(
      "raw",
      enc.encode(AUTH_SECRET),
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["verify"]
    );

    const sigBase64 = signatureB64Url.replace(/-/g, "+").replace(/_/g, "/");
    const padSig = sigBase64.length % 4 ? "=".repeat(4 - (sigBase64.length % 4)) : "";
    const sigBinary = atob(sigBase64 + padSig);
    const sigBytes = new Uint8Array(sigBinary.length);
    for (let i = 0; i < sigBinary.length; i++) {
      sigBytes[i] = sigBinary.charCodeAt(i);
    }

    const isValid = await crypto.subtle.verify(
      "HMAC",
      key,
      sigBytes,
      enc.encode(dataB64Url)
    );

    if (!isValid) return null;

    const dataBase64 = dataB64Url.replace(/-/g, "+").replace(/_/g, "/");
    const padData = dataBase64.length % 4 ? "=".repeat(4 - (dataBase64.length % 4)) : "";
    const jsonStr = atob(dataBase64 + padData);
    const payload = JSON.parse(jsonStr);

    if (Date.now() - payload.createdAt > SESSION_MAX_AGE_MS) {
      return null;
    }

    return payload;
  } catch (err) {
    return null;
  }
}

// Edge-compatible HMAC-SHA256 signature verification for Admin
async function verifyAdminSessionEdge(token: string): Promise<any | null> {
  try {
    const parts = token.split(".");
    if (parts.length !== 2) return null;

    const [dataB64Url, signatureB64Url] = parts;
    if (!dataB64Url || !signatureB64Url) return null;

    const enc = new TextEncoder();
    const key = await crypto.subtle.importKey(
      "raw",
      enc.encode(ADMIN_AUTH_SECRET),
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["verify"]
    );

    const sigBase64 = signatureB64Url.replace(/-/g, "+").replace(/_/g, "/");
    const padSig = sigBase64.length % 4 ? "=".repeat(4 - (sigBase64.length % 4)) : "";
    const sigBinary = atob(sigBase64 + padSig);
    const sigBytes = new Uint8Array(sigBinary.length);
    for (let i = 0; i < sigBinary.length; i++) {
      sigBytes[i] = sigBinary.charCodeAt(i);
    }

    const isValid = await crypto.subtle.verify(
      "HMAC",
      key,
      sigBytes,
      enc.encode(dataB64Url)
    );

    if (!isValid) return null;

    const dataBase64 = dataB64Url.replace(/-/g, "+").replace(/_/g, "/");
    const padData = dataBase64.length % 4 ? "=".repeat(4 - (dataBase64.length % 4)) : "";
    const jsonStr = atob(dataBase64 + padData);
    const payload = JSON.parse(jsonStr);

    if (Date.now() - payload.createdAt > ADMIN_SESSION_MAX_AGE_MS) {
      return null;
    }

    return payload;
  } catch (err) {
    return null;
  }
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // 1. Protect Cron Routes (/api/cron/*)
  if (pathname.startsWith("/api/cron/")) {
    const authHeader = request.headers.get("authorization");
    const cronSecret = process.env.CRON_SECRET || "ozelis_cron_secret_2026";
    const expected = `Bearer ${cronSecret}`;

    if (authHeader !== expected) {
      return NextResponse.json(
        { error: "Unauthorized: Invalid or missing CRON_SECRET" },
        { status: 401 }
      );
    }
    return NextResponse.next();
  }

  // 2. Protect Admin routes (/admin and /api/admin/*)
  if (pathname.startsWith("/admin") || pathname.startsWith("/api/admin")) {
    // Allow public access to admin login page and admin auth API routes
    if (pathname === "/admin/login" || pathname.startsWith("/api/admin/auth/")) {
      return NextResponse.next();
    }

    const adminToken = request.cookies.get(ADMIN_SESSION_COOKIE_NAME)?.value;
    const adminPayload = adminToken ? await verifyAdminSessionEdge(adminToken) : null;

    if (!adminPayload || !adminPayload.adminId) {
      if (pathname.startsWith("/api/admin")) {
        return NextResponse.json(
          { error: "Unauthorized: Admin session required" },
          { status: 401 }
        );
      }

      const redirectUrl = new URL("/admin/login", request.url);
      redirectUrl.searchParams.set("returnUrl", pathname);
      return NextResponse.redirect(redirectUrl);
    }

    // Role-based access control: STAFF role can access Orders and assigned CMS Pages
    if (adminPayload.role === "STAFF") {
      const isOrdersPage = pathname === "/admin/orders" || pathname.startsWith("/admin/orders/");
      const isOrdersApi = pathname === "/api/admin/orders" || pathname.startsWith("/api/admin/orders/");
      const isCmsPage =
        pathname === "/admin/pages" ||
        (pathname.startsWith("/admin/pages/") &&
          !pathname.startsWith("/admin/pages/site-settings") &&
          !pathname.startsWith("/admin/pages/permissions"));
      const isCmsApi =
        pathname === "/api/admin/cms/pages" ||
        pathname.startsWith("/api/admin/cms/pages/") ||
        pathname === "/api/admin/upload" ||
        pathname === "/api/admin/media";

      if (!isOrdersPage && !isOrdersApi && !isCmsPage && !isCmsApi) {
        if (pathname.startsWith("/api/admin")) {
          return NextResponse.json(
            { error: "Forbidden: Staff accounts can access orders only." },
            { status: 403 }
          );
        }
        // Redirect staff to /admin/orders
        return NextResponse.redirect(new URL("/admin/orders", request.url));
      }
    }

    return NextResponse.next();
  }

  // 3. Protect Customer routes (/checkout, /account, /wishlist)
  const isProtectedCustomerRoute =
    pathname.startsWith("/checkout") ||
    pathname.startsWith("/account") ||
    pathname.startsWith("/wishlist");

  if (isProtectedCustomerRoute) {
    const customerToken = request.cookies.get(SESSION_COOKIE_NAME)?.value;
    const customerPayload = customerToken ? await verifySessionEdge(customerToken) : null;

    if (!customerPayload?.userId) {
      const redirectUrl = new URL("/", request.url);
      redirectUrl.searchParams.set("login", "1");
      redirectUrl.searchParams.set("returnUrl", pathname);
      return NextResponse.redirect(redirectUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/checkout/:path*",
    "/account/:path*",
    "/wishlist/:path*",
    "/admin",
    "/admin/:path*",
    "/api/admin/:path*",
    "/api/cron/:path*",
  ],
};
