import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { sendAbandonedCartReminder } from "@/lib/notifications";
import { requireAdmin } from "@/lib/admin/guard";

export async function GET(request: Request) {
  const guard = await requireAdmin(request);
  if (!guard.authorized) return guard.response;

  try {
    const carts = await db.cart.findMany({
      where: {
        recoveredAt: null,
      },
      include: {
        user: true,
      },
      orderBy: { updatedAt: "desc" },
    });

    const abandonedList = carts.map((c) => {
      let items: any[] = [];
      if (c.itemsJson) {
        try {
          items = typeof c.itemsJson === "string" ? JSON.parse(c.itemsJson) : c.itemsJson;
        } catch (e) {
          items = [];
        }
      }

      const totalValue = items.reduce(
        (sum: number, i: any) => sum + (Number(i.price) || 0) * (Number(i.quantity) || 1),
        0
      );

      return {
        cartId: c.id,
        customerName: c.user?.name || "Customer",
        phone: c.user?.phone || "",
        email: c.user?.email?.startsWith("guest_") ? "" : c.user?.email || "",
        itemCount: items.length,
        items: items.map((i: any) => i.name || "Product"),
        totalValue,
        updatedAt: c.updatedAt,
        oneHourReminderSent: Boolean(c.reminder1SentAt),
        twentyFourHourReminderSent: Boolean(c.reminder24SentAt),
        recovered: Boolean(c.recoveredAt),
      };
    });

    return NextResponse.json({ abandonedCarts: abandonedList });
  } catch (error) {
    console.error("Abandoned carts error:", error);
    return NextResponse.json({ error: "Failed to fetch abandoned carts" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const guard = await requireAdmin(request);
  if (!guard.authorized) return guard.response;

  try {
    const { cartId, phone } = await request.json();

    if (cartId) {
      await sendAbandonedCartReminder(cartId, 1);
      await db.cart.update({
        where: { id: cartId },
        data: { reminder1SentAt: new Date() },
      }).catch(() => {});
    }

    return NextResponse.json({
      success: true,
      message: `Recovery reminder dispatched to ${phone || "customer"}`,
    });
  } catch (error) {
    return NextResponse.json({ error: "Failed to send reminder" }, { status: 500 });
  }
}
