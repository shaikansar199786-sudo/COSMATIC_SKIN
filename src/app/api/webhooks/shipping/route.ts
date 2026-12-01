import { NextResponse } from "next/server";
import { db, OrderStatus } from "@/lib/db";
import {
  sendOrderShippedNotification,
  sendOutForDeliveryNotification,
  sendDeliveredNotification,
} from "@/lib/notifications";
import { syncInfluencerOrderOnStatusChange } from "@/lib/influencers/attribution";

function mapWebhookToOrderStatus(statusId?: number, statusText?: string): OrderStatus | null {
  const clean = (statusText || "").trim().toUpperCase();
  if (statusId === 7 || clean === "DELIVERED") return OrderStatus.DELIVERED;
  if (statusId === 17 || clean === "OUT FOR DELIVERY" || clean === "OUT_FOR_DELIVERY") {
    return OrderStatus.OUT_FOR_DELIVERY;
  }
  if (
    [9, 10, 14, 40, 41, 46].includes(statusId || 0) ||
    clean.includes("RTO")
  ) {
    return OrderStatus.RTO;
  }
  if ([8, 45].includes(statusId || 0) || clean === "CANCELLED" || clean === "CANCELED") {
    return OrderStatus.CANCELLED;
  }
  if (
    [6, 18, 42, 51].includes(statusId || 0) ||
    clean === "PICKED UP" ||
    clean === "PICKED_UP" ||
    clean === "IN TRANSIT" ||
    clean === "IN_TRANSIT" ||
    clean === "SHIPPED"
  ) {
    return OrderStatus.SHIPPED;
  }
  return null;
}

export async function POST(request: Request) {
  try {
    const expectedToken = process.env.SHIPROCKET_WEBHOOK_TOKEN;
    if (expectedToken) {
      const provided =
        request.headers.get("x-api-key") ||
        request.headers.get("anx-api-key") ||
        "";
      if (provided && provided !== expectedToken) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }
    }

    const body = await request.json();
    const awb = body.awb ? String(body.awb) : undefined;
    const orderNumberOrId = body.order_id ? String(body.order_id) : undefined;
    const srOrderId = body.sr_order_id ? String(body.sr_order_id) : undefined;
    const statusText = String(body.current_status || body.shipment_status || body.status || "");
    const statusId = Number(body.shipment_status_id || body.current_status_id || 0);
    const courierName = body.courier_name ? String(body.courier_name) : undefined;

    if (!awb && !orderNumberOrId && !srOrderId) {
      return NextResponse.json({ received: true, ignored: "No AWB or order reference" });
    }

    const shipment = await db.shipment.findFirst({
      where: {
        OR: [
          ...(awb ? [{ awb }] : []),
          ...(srOrderId ? [{ shiprocketOrderId: srOrderId }] : []),
          ...(orderNumberOrId ? [{ order: { orderNumber: orderNumberOrId } }] : []),
        ],
      },
      include: {
        order: true,
      },
    });

    if (!shipment) {
      return NextResponse.json({ received: true, matched: false });
    }

    const mappedStatus = mapWebhookToOrderStatus(statusId, statusText);
    const trackingLabel = statusText || shipment.trackingStatus || "UPDATED";

    await db.shipment.update({
      where: { id: shipment.id },
      data: {
        trackingStatus: trackingLabel,
        ...(awb && !shipment.awb ? { awb } : {}),
        ...(courierName && !shipment.courier ? { courier: courierName } : {}),
      },
    });

    if (mappedStatus && mappedStatus !== shipment.order.status) {
      const prevStatus = shipment.order.status;
      await db.order.update({
        where: { id: shipment.orderId },
        data: { status: mappedStatus },
      });
      await db.orderStatusLog.create({
        data: {
          orderId: shipment.orderId,
          from: prevStatus,
          to: mappedStatus,
          changedBy: "SHIPROCKET_WEBHOOK",
          note: `Courier event: ${trackingLabel}`,
        },
      });
      await db.orderTimeline.create({
        data: {
          orderId: shipment.orderId,
          status: mappedStatus,
          note: `Shiprocket update: ${trackingLabel}`,
          by: "SHIPROCKET",
        },
      });

      await syncInfluencerOrderOnStatusChange({
        orderId: shipment.orderId,
        newStatus: mappedStatus,
      });

      if (mappedStatus === OrderStatus.SHIPPED) {
        await sendOrderShippedNotification(
          shipment.orderId,
          awb || shipment.awb || "",
          courierName || shipment.courier || "Shiprocket"
        ).catch(() => {});
      } else if (mappedStatus === OrderStatus.OUT_FOR_DELIVERY) {
        await sendOutForDeliveryNotification(shipment.orderId).catch(() => {});
      } else if (mappedStatus === OrderStatus.DELIVERED) {
        await sendDeliveredNotification(shipment.orderId).catch(() => {});
      }
    }

    // Shiprocket expects HTTP 200
    return NextResponse.json({ received: true, orderId: shipment.orderId });
  } catch (error: any) {
    console.error("[Shipping Webhook] Error:", error);
    return NextResponse.json({ received: true, error: error.message });
  }
}
