import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { db } from "@/lib/db";
import { verifySessionToken } from "@/lib/auth/session";

// GET /api/cart - Load cart for logged-in user
export async function GET() {
  try {
    const token = cookies().get("ozelis_session")?.value;
    if (!token) {
      return NextResponse.json({ guest: true, items: [] });
    }

    const payload = verifySessionToken(token);
    if (!payload?.userId) {
      return NextResponse.json({ guest: true, items: [] });
    }

    const [userExists, cart] = await Promise.all([
      db.user.findUnique({
        where: { id: payload.userId },
        select: { id: true },
      }),
      db.cart.findUnique({
        where: { userId: payload.userId },
        select: { itemsJson: true },
      }),
    ]);

    if (!userExists) {
      try {
        cookies().set("ozelis_session", "", { maxAge: 0, path: "/" });
      } catch (e) {}
      return NextResponse.json({ items: [] });
    }

    let items: any[] = [];
    if (cart?.itemsJson) {
      try {
        items = typeof cart.itemsJson === "string" ? JSON.parse(cart.itemsJson) : cart.itemsJson;
      } catch (e) {
        items = [];
      }
    }

    return NextResponse.json({ items: Array.isArray(items) ? items : [] });
  } catch (error: any) {
    console.error("[Cart GET] Error:", error);
    return NextResponse.json({ items: [] });
  }
}

// PUT /api/cart - Save / Sync cart for logged-in user
export async function PUT(request: Request) {
  try {
    const token = cookies().get("ozelis_session")?.value;
    if (!token) {
      // Guest users use localStorage, so return 200 without error in client console
      return NextResponse.json({ success: true, guest: true, items: [] });
    }

    const payload = verifySessionToken(token);
    if (!payload?.userId) {
      return NextResponse.json({ success: true, guest: true, items: [] });
    }

    // Verify user exists to prevent foreign key violation on Cart_userId_fkey
    const userExists = await db.user.findUnique({
      where: { id: payload.userId },
      select: { id: true },
    });

    if (!userExists) {
      try {
        cookies().set("ozelis_session", "", { maxAge: 0, path: "/" });
      } catch (e) {}
      return NextResponse.json({ success: true, guest: true, items: [] });
    }

    let items: any = [];
    try {
      const body = await request.json();
      items = body?.items;
    } catch (e) {
      items = [];
    }

    const validItems = Array.isArray(items) ? items : [];
    const itemsJsonStr = JSON.stringify(validItems);

    await db.cart.upsert({
      where: { userId: payload.userId },
      update: {
        itemsJson: itemsJsonStr,
        updatedAt: new Date(),
      },
      create: {
        userId: payload.userId,
        itemsJson: itemsJsonStr,
      },
    });

    return NextResponse.json({ success: true, items: validItems });
  } catch (error: any) {
    console.error("[Cart PUT] Error:", error);
    return NextResponse.json({ success: false, guest: true, items: [] });
  }
}

// POST alias to support sync
export async function POST(request: Request) {
  return PUT(request);
}
