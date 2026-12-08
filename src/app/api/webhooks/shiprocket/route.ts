import { NextResponse } from "next/server";
import crypto from "crypto";

export async function POST(request: Request) {
  const expectedToken = process.env.SHIPROCKET_WEBHOOK_TOKEN;
  if (process.env.NODE_ENV === "production" && !expectedToken) {
    return NextResponse.json({ error: "Webhook token not configured" }, { status: 500 });
  }

  if (expectedToken) {
    const provided =
      request.headers.get("x-api-key") ||
      request.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ||
      "";
    const a = Buffer.from(provided, "utf8");
    const b = Buffer.from(expectedToken, "utf8");
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      return NextResponse.json({ error: "Unauthorized webhook" }, { status: 401 });
    }
  }

  try {
    const payload = await request.json();
    console.log("Shiprocket webhook received:", payload?.order_id || payload?.awb || "ok");
    return NextResponse.json({ received: true });
  } catch {
    return NextResponse.json({ error: "Invalid webhook payload" }, { status: 400 });
  }
}
