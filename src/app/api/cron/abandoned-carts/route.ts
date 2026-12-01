import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { sendAbandonedCartReminder } from "@/lib/notifications";

export async function GET(request: Request) {
  try {
    const authHeader = request.headers.get("authorization");
    const cronSecret = process.env.CRON_SECRET || "ozelis_cron_secret_2026";

    // Verify Bearer Token
    if (authHeader !== `Bearer ${cronSecret}`) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const now = new Date();
    const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000);
    const twentyFourHoursAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);

    // 1. Reminder 1: Idle for > 1 hour and < 24 hours without reminder1
    const cartsForReminder1 = await db.cart.findMany({
      where: {
        reminder1SentAt: null,
        recoveredAt: null,
        updatedAt: {
          lte: oneHourAgo,
          gt: twentyFourHoursAgo,
        },
      },
      include: { user: true },
    });

    let reminder1Count = 0;
    for (const cart of cartsForReminder1) {
      let items: any[] = [];
      if (cart.itemsJson) {
        try {
          items = typeof cart.itemsJson === "string" ? JSON.parse(cart.itemsJson) : cart.itemsJson;
        } catch (e) {
          items = [];
        }
      }

      if (items.length > 0) {
        await sendAbandonedCartReminder(cart.id, 1);
        await db.cart.update({
          where: { id: cart.id },
          data: { reminder1SentAt: new Date() },
        });
        reminder1Count++;
      }
    }

    // 2. Reminder 2: Idle for > 24 hours with reminder1 sent but without reminder2
    const cartsForReminder2 = await db.cart.findMany({
      where: {
        reminder1SentAt: { not: null },
        reminder24SentAt: null,
        recoveredAt: null,
        updatedAt: { lte: twentyFourHoursAgo },
      },
      include: { user: true },
    });

    let reminder2Count = 0;
    for (const cart of cartsForReminder2) {
      let items: any[] = [];
      if (cart.itemsJson) {
        try {
          items = typeof cart.itemsJson === "string" ? JSON.parse(cart.itemsJson) : cart.itemsJson;
        } catch (e) {
          items = [];
        }
      }

      if (items.length > 0) {
        await sendAbandonedCartReminder(cart.id, 2);
        await db.cart.update({
          where: { id: cart.id },
          data: { reminder24SentAt: new Date() },
        });
        reminder2Count++;
      }
    }

    return NextResponse.json({
      success: true,
      processed: reminder1Count + reminder2Count,
      reminder1Count,
      reminder2Count,
      timestamp: now.toISOString(),
    });
  } catch (error: any) {
    console.error("[Abandoned Carts Cron] Error:", error);
    return NextResponse.json({ error: error.message || "Cron execution failed" }, { status: 500 });
  }
}
