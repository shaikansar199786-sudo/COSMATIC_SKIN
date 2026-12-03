import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { db } from "@/lib/db";
import { verifySessionToken } from "@/lib/auth/session";
import { getPublishedSiteSettings } from "@/lib/cms/queries";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const token = cookies().get("ozelis_session")?.value;
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const payload = verifySessionToken(token);
    if (!payload?.userId) {
      return NextResponse.json({ error: "Invalid session" }, { status: 401 });
    }

    const [user, transactions, siteSettings] = await Promise.all([
      db.user.findUnique({
        where: { id: payload.userId },
        select: { walletBalance: true },
      }),
      db.walletTransaction.findMany({
        where: { userId: payload.userId },
        orderBy: { createdAt: "desc" },
        take: 100,
      }),
      getPublishedSiteSettings().catch(() => null),
    ]);

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    return NextResponse.json(
      {
        walletBalance: Number(user.walletBalance || 0),
        transactions,
        walletTermsText:
          (siteSettings as any)?.walletTermsText ||
          "Store credit is valid for future OZELIS orders only and cannot be withdrawn to bank/UPI.",
        walletCreditExpiryDays:
          (siteSettings as any)?.walletCreditExpiryDays ?? null,
      },
      { headers: { "Cache-Control": "private, no-store" } }
    );
  } catch (error) {
    console.error("[Wallet GET] Error:", error);
    return NextResponse.json(
      { error: "Failed to load wallet" },
      { status: 500 }
    );
  }
}

