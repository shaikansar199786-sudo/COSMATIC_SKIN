import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import {
  sendOrderShippedNotification,
  sendOutForDeliveryNotification,
  sendDeliveredNotification,
} from "@/lib/notifications";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { awb, status, location } = body;

    if (!awb || !status) {
      return NextResponse.json({ error: "awb and status are required" }, { status: 400 });
    }

    // Find shipment by AWB or orderNumber
    let shipment = await db.shipment.findFirst({
      where: {
        OR: [
          { awb },
          { order: { orderNumber: awb } },
        ],
      },
      include: {
        order: {
          include: { user: true, address: true },
        },
      },
    });

    if (!shipment) {
      const order = await db.order.findFirst({
        where: {
          OR: [{ orderNumber: awb }, { id: awb }],
        },
        include: { user: true, address: true },
      });

      if (order) {
        const autoAwb = `MOCK${Date.now().toString().slice(-6)}`;
        shipment = await db.shipment.create({
          data: {
            orderId: order.id,
            awb: autoAwb,
            courier: "Mock Express",
            trackingStatus: "PLACED",
          },
          include: {
            order: { include: { user: true, address: true } },
          },
        });
      }
    }

    if (!shipment) {
      return NextResponse.json({ error: "Shipment not found for AWB/Order: " + awb }, { status: 404 });
    }

    const orderId = shipment.orderId;
    const prevOrderStatus = shipment.order.status;
    const cleanStatus = status.toUpperCase();

    // Map shipping status to OrderStatus / ShipmentStatus
    if (cleanStatus === "PICKED_UP" || cleanStatus === "IN_TRANSIT") {
      await db.order.update({
        where: { id: orderId },
        data: { status: "SHIPPED" },
      });
      await db.orderStatusLog.create({
        data: {
          orderId,
          from: prevOrderStatus,
          to: "SHIPPED",
          changedBy: "SHIPPING_WEBHOOK",
          note: `Webhook event: ${cleanStatus}`,
        },
      });
      await db.shipment.update({
        where: { id: shipment.id },
        data: { trackingStatus: cleanStatus },
      });
      if (cleanStatus === "PICKED_UP") {
        await sendOrderShippedNotification(orderId, shipment.awb || "MOCK123456", shipment.courier || "Mock Express");
      }
    } else if (cleanStatus === "OUT_FOR_DELIVERY") {
      await db.order.update({
        where: { id: orderId },
        data: { status: "OUT_FOR_DELIVERY" },
      });
      await db.orderStatusLog.create({
        data: {
          orderId,
          from: prevOrderStatus,
          to: "OUT_FOR_DELIVERY",
          changedBy: "SHIPPING_WEBHOOK",
          note: "Webhook event: OUT_FOR_DELIVERY",
        },
      });
      await db.shipment.update({
        where: { id: shipment.id },
        data: { trackingStatus: "OUT_FOR_DELIVERY" },
      });
      await sendOutForDeliveryNotification(orderId);
    } else if (cleanStatus === "DELIVERED") {
      await db.order.update({
        where: { id: orderId },
        data: { status: "DELIVERED" },
      });
      await db.orderStatusLog.create({
        data: {
          orderId,
          from: prevOrderStatus,
          to: "DELIVERED",
          changedBy: "SHIPPING_WEBHOOK",
          note: "Webhook event: DELIVERED",
        },
      });
      await db.shipment.update({
        where: { id: shipment.id },
        data: { trackingStatus: "DELIVERED" },
      });
      await sendDeliveredNotification(orderId);
    } else if (cleanStatus === "RTO" || cleanStatus === "CANCELLED") {
      const targetStatus = cleanStatus === "RTO" ? "RTO" : "CANCELLED";
      await db.order.update({
        where: { id: orderId },
        data: { status: targetStatus },
      });
      await db.orderStatusLog.create({
        data: {
          orderId,
          from: prevOrderStatus,
          to: targetStatus,
          changedBy: "SHIPPING_WEBHOOK",
          note: `Webhook event: ${cleanStatus}`,
        },
      });
      await db.shipment.update({
        where: { id: shipment.id },
        data: { trackingStatus: cleanStatus },
      });
    }

    return NextResponse.json({
      success: true,
      awb,
      status: cleanStatus,
      orderNumber: shipment.order.orderNumber,
    });
  } catch (error: any) {
    console.error("[Shipping Webhook] Error:", error);
    return NextResponse.json({ error: error.message || "Webhook update failed" }, { status: 500 });
  }
}
