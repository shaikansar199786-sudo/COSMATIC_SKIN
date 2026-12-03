import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { db } from "@/lib/db";
import { verifySessionToken } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

const EMPTY_BOOTSTRAP = {
  authenticated: false,
  user: null,
  isInfluencer: false,
  unreadNotificationCount: 0,
  wishlistIds: [] as string[],
};

const NO_STORE_HEADERS = { "Cache-Control": "private, no-store" };

/**
 * Lightweight single bootstrap endpoint for logged-in storefront users.
 * Returns only non-sensitive user basics (id, firstName, name) and UI flags.
 */
export async function GET() {
  try {
    const token = cookies().get("ozelis_session")?.value;
    if (!token) {
      return NextResponse.json(EMPTY_BOOTSTRAP, { headers: NO_STORE_HEADERS });
    }

    const payload = verifySessionToken(token);
    if (!payload?.userId) {
      return NextResponse.json(EMPTY_BOOTSTRAP, { headers: NO_STORE_HEADERS });
    }

    const [user, influencer, unreadNotificationCount, wishlistRows] =
      await Promise.all([
        db.user.findUnique({
          where: { id: payload.userId },
          select: { id: true, name: true },
        }),
        db.influencer.findUnique({
          where: { userId: payload.userId },
          select: { id: true, isActive: true },
        }),
        db.notification.count({
          where: { userId: payload.userId, readAt: null },
        }),
        db.wishlist.findMany({
          where: {
            userId: payload.userId,
            product: { isActive: true, isSoftDeleted: false },
          },
          select: { productId: true },
        }),
      ]);

    if (!user) {
      try {
        cookies().set("ozelis_session", "", { maxAge: 0, path: "/" });
      } catch {}
      return NextResponse.json(EMPTY_BOOTSTRAP, { headers: NO_STORE_HEADERS });
    }

    const trimmedName = (user.name || "").trim();
    const firstName = trimmedName ? trimmedName.split(/\s+/)[0] : "Guest";

    return NextResponse.json(
      {
        authenticated: true,
        user: {
          id: user.id,
          firstName,
          name: user.name,
        },
        isInfluencer: Boolean(influencer && influencer.isActive),
        unreadNotificationCount,
        wishlistIds: wishlistRows.map((row) => row.productId),
      },
      { headers: NO_STORE_HEADERS }
    );
  } catch (error) {
    console.error("[Bootstrap GET] Error:", error);
    return NextResponse.json(EMPTY_BOOTSTRAP, { headers: NO_STORE_HEADERS });
  }
}
