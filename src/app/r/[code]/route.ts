import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { db } from "@/lib/db";
import { getInfluencerCodeStatus } from "@/lib/influencers";

function renderInactivePage(title: string, message: string, homeUrl: string) {
  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>${title} | OZELIS</title>
  <style>
    body { font-family: Inter, -apple-system, sans-serif; background: #F7F5F3; color: #0F2A1D; display: flex; align-items: center; justify-content: center; min-height: 100vh; margin: 0; padding: 16px; }
    .card { background: #fff; border: 1px solid #E5EAE7; border-radius: 16px; padding: 32px; max-width: 420px; text-align: center; box-shadow: 0 4px 20px rgba(15,42,29,0.06); }
    h1 { font-size: 20px; margin: 0 0 8px; }
    p { font-size: 14px; color: #4A5550; margin: 0 0 20px; line-height: 1.5; }
    a { display: inline-block; background: #0F2A1D; color: #fff; text-decoration: none; padding: 12px 24px; border-radius: 10px; font-size: 13px; font-weight: 600; }
  </style>
</head>
<body>
  <div class="card">
    <h1>${title}</h1>
    <p>${message}</p>
    <a href="${homeUrl}">Continue to OZELIS</a>
  </div>
</body>
</html>`;
  return new NextResponse(html, {
    status: 200,
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
}

export async function GET(
  request: NextRequest,
  { params }: { params: { code: string } }
) {
  const raw = params.code?.trim() || "";
  const slug = raw.toLowerCase();
  const code = raw.toUpperCase();
  const to = request.nextUrl.searchParams.get("to") || "/";
  const safeTo = to.startsWith("/") ? to : "/";
  const homeUrl = new URL("/", request.url).toString();

  const infCode = await db.influencerCode.findFirst({
    where: {
      OR: [{ slug }, { code }],
    },
    include: { influencer: true },
  });

  if (!infCode || !infCode.influencer.isActive) {
    return renderInactivePage(
      "Code unavailable",
      "This referral link is not active.",
      homeUrl
    );
  }

  const status = getInfluencerCodeStatus(infCode);
  if (status === "NOT_STARTED") {
    return renderInactivePage(
      "Not active yet",
      "This code is not active yet. Please check back once the campaign starts.",
      homeUrl
    );
  }
  if (status === "EXPIRED") {
    return renderInactivePage(
      "Code expired",
      "This code has expired and is no longer accepting referrals.",
      homeUrl
    );
  }
  if (status === "PAUSED") {
    return renderInactivePage(
      "Code paused",
      "This code is currently paused.",
      homeUrl
    );
  }

  try {
    const ip = request.headers.get("x-forwarded-for") || "127.0.0.1";
    const ipHash = crypto.createHash("sha256").update(ip).digest("hex").slice(0, 16);
    const userAgent = request.headers.get("user-agent")?.slice(0, 100) || "browser";

    // Deduplicate repeated clicks from same ipHash within 30 minutes
    const thirtyMinsAgo = new Date(Date.now() - 30 * 60 * 1000);
    const recentClick = await db.influencerClick.findFirst({
      where: {
        influencerCodeId: infCode.id,
        ipHash,
        createdAt: { gte: thirtyMinsAgo },
      },
      select: { id: true },
    });

    if (!recentClick) {
      await db.influencerClick.create({
        data: {
          influencerId: infCode.influencerId,
          influencerCodeId: infCode.id,
          ipHash,
          userAgent,
        },
      });
    }
  } catch (e) {
    console.error("Failed to log influencer click", e);
  }

  const redirectUrl = new URL(safeTo, request.url);
  const response = NextResponse.redirect(redirectUrl);

  // Single 30-day httpOnly tracking cookie
  response.cookies.set("aff", infCode.code, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    maxAge: 30 * 24 * 60 * 60,
    path: "/",
    sameSite: "lax",
  });

  return response;
}
