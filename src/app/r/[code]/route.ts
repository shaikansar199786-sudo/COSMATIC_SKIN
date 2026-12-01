import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import crypto from "crypto";

export async function GET(
  request: NextRequest,
  { params }: { params: { code: string } }
) {
  const code = params.code?.toUpperCase();
  const to = request.nextUrl.searchParams.get("to") || "/";

  // Check if affiliate exists
  const affiliate = await db.affiliate.findUnique({
    where: { code },
  });

  if (affiliate && affiliate.isActive) {
    try {
      // Create IP hash for privacy
      const ip = request.headers.get("x-forwarded-for") || "127.0.0.1";
      const ipHash = crypto.createHash("sha256").update(ip).digest("hex").slice(0, 16);
      const userAgent = request.headers.get("user-agent")?.slice(0, 100) || "browser";

      // Log click
      await db.affiliateClick.create({
        data: {
          affiliateId: affiliate.id,
          ipHash,
          userAgent,
        },
      });
    } catch (e) {
      console.error("Failed to log affiliate click", e);
    }
  }

  const redirectUrl = new URL(to, request.url);
  const response = NextResponse.redirect(redirectUrl);

  // Set 30-day httpOnly affiliate tracking cookie
  if (affiliate && affiliate.isActive) {
    response.cookies.set("aff", code, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      maxAge: 30 * 24 * 60 * 60, // 30 days
      path: "/",
      sameSite: "lax",
    });
  }

  return response;
}

