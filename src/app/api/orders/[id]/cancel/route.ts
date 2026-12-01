import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { verifySessionToken } from "@/lib/auth/session";
import { OrderStatus } from "@/generated/client";
import { sendOrderCancelledNotification } from "@/lib/notifications";
import { syncInfluencerOrderOnStatusChange } from "@/lib/influencers/attribution";

export async function POST(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const cookieStore = cookies();
    const token = cookieStore.get("ozelis_session")?.value;

    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const payload = verifySessionToken(token);
    if (!payload?.userId) {
      return NextResponse.json({ error: "Invalid session" }, { status: 401 });
    }

    const orderIdOrNumber = params.id;

    // Find order belonging to logged-in user only
    const order = await db.order.findFirst({
      where: {
        userId: payload.userId,
        OR: [
          { id: orderIdOrNumber },
          { orderNumber: orderIdOrNumber },
        ],
      },
      include: {
        items: true,
        payment: true,
        shipment: true,
      },
    });

    if (!order) {
      return NextResponse.json(
        { error: "Order not found or access denied." },
        { status: 404 }
      );
    }

    // Cancellation is allowed ONLY while status is PLACED or CONFIRMED
    if (order.status !== "PLACED" && order.status !== "CONFIRMED") {
      return NextResponse.json(
        {
          error: `Order cannot be cancelled in '${order.status}' status. Only Placed or Confirmed orders can be cancelled.`,
        },
        { status: 400 }
      );
    }

    let reason = "Order cancelled by customer";
    try {
      const body = await req.json();
      if (body?.reason) reason = body.reason.trim();
    } catch (e) {}

    // Atomic transaction: Restore stock, update status, create timeline
    await db.$transaction(async (tx) => {
      // 1. Restore stock
      for (const item of order.items) {
        await tx.productVariant.update({
          where: { id: item.variantId },
          data: { stock: { increment: item.quantity } },
        });

        await tx.stockMovement.create({
          data: {
            variantId: item.variantId,
            change: item.quantity,
            reason: `Customer cancellation of order #${order.orderNumber}`,
            orderId: order.id,
          },
        });
      }

      // 2. Update order status
      await tx.order.update({
        where: { id: order.id },
        data: { status: OrderStatus.CANCELLED },
      });

      // 3. Record timeline & status log entry
      await tx.orderTimeline.create({
        data: {
          orderId: order.id,
          status: OrderStatus.CANCELLED,
          note: `${reason}. Stock restored to inventory.`,
          by: "CUSTOMER",
        },
      });

      await tx.orderStatusLog.create({
        data: {
          orderId: order.id,
          from: order.status,
          to: OrderStatus.CANCELLED,
          changedBy: "CUSTOMER",
          note: reason,
        },
      });

      // 4. Update shipment status if exists
      if (order.shipment) {
        await tx.shipment.update({
          where: { id: order.shipment.id },
          data: { trackingStatus: "CANCELLED" },
        });
      }
    });

    await syncInfluencerOrderOnStatusChange({
      orderId: order.id,
      newStatus: OrderStatus.CANCELLED,
    });

    // Send customer notification
    try {
      await sendOrderCancelledNotification(order.id, reason);
    } catch (notifErr) {
      console.warn("Failed to send order cancellation notification:", notifErr);
    }

    // Revalidate paths for immediate live view
    revalidatePath("/account");
    revalidatePath("/account/orders");
    revalidatePath(`/account/orders/${order.id}`);
    revalidatePath(`/orders/track`);

    return NextResponse.json({
      success: true,
      message: "Order cancelled successfully. Stock has been restored.",
    });
  } catch (error) {
    console.error("Customer order cancellation error:", error);
    return NextResponse.json(
      { error: "Failed to cancel order. Please try again." },
      { status: 500 }
    );
  }
}

