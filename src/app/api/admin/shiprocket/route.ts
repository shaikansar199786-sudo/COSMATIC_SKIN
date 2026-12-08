import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db, OrderStatus } from "@/lib/db";
import { requireAdmin, logAdminActivity } from "@/lib/admin/guard";
import { getDateRange } from "@/lib/admin/dateRange";
import { shippingProvider } from "@/lib/providers/shipping";
import { ShiprocketShippingProvider } from "@/lib/providers/shipping/shiprocket";
import { sendOrderShippedNotification } from "@/lib/notifications";
import { syncInfluencerOrderOnStatusChange } from "@/lib/influencers/attribution";

function mapShiprocketStatusToOrderStatus(statusId?: number, statusLabel?: string): OrderStatus | null {
  if (statusId === 7 || statusLabel?.toUpperCase() === "DELIVERED") return OrderStatus.DELIVERED;
  if (statusId === 17 || statusLabel?.toUpperCase() === "OUT FOR DELIVERY") {
    return OrderStatus.OUT_FOR_DELIVERY;
  }
  if (
    [9, 10, 14, 40, 41, 46].includes(statusId || 0) ||
    statusLabel?.toUpperCase().includes("RTO")
  ) {
    return OrderStatus.RTO;
  }
  if ([8, 45].includes(statusId || 0) || statusLabel?.toUpperCase().includes("CANCEL")) {
    return OrderStatus.CANCELLED;
  }
  if (
    [1, 2, 3, 4, 5, 6, 18, 38, 42, 51, 52].includes(statusId || 0) ||
    ["SHIPPED", "IN TRANSIT", "PICKED UP"].includes(statusLabel?.toUpperCase() || "")
  ) {
    return OrderStatus.SHIPPED;
  }
  return null;
}

export async function GET(req: Request) {
  const guard = await requireAdmin(req, { allowedRoles: ["ADMIN", "STAFF"] });
  if (!guard.authorized) return guard.response;

  try {
    const todayRange = getDateRange("today");

    const [orders, deliveredTodayCount] = await Promise.all([
      db.order.findMany({
        where: { isTest: false },
        select: {
          id: true,
          orderNumber: true,
          status: true,
          awb: true,
          courier: true,
          trackingUrl: true,
          total: true,
          paymentMode: true,
          createdAt: true,
          user: { select: { name: true } },
          address: {
            select: {
              fullName: true,
              city: true,
              state: true,
              postalCode: true,
            },
          },
          shipment: {
            select: {
              shipmentId: true,
              trackingStatus: true,
            },
          },
        },
        orderBy: { createdAt: "desc" },
        take: 150,
      }),
      db.order.count({
        where: {
          isTest: false,
          status: "DELIVERED",
          updatedAt: { gte: todayRange.start, lte: todayRange.end },
        },
      }),
    ]);

    const readyToShip = orders.filter(
      (o) =>
        ["PLACED", "CONFIRMED", "PACKED"].includes(o.status) &&
        (!o.awb || o.awb.trim() === "")
    );
    const activeShipments = orders.filter(
      (o) =>
        ["SHIPPED", "OUT_FOR_DELIVERY"].includes(o.status) ||
        (Boolean(o.awb) && !["DELIVERED", "CANCELLED", "RTO", "RETURNED"].includes(o.status))
    );
    const completedShipments = orders.filter((o) =>
      ["DELIVERED", "RTO", "RETURNED"].includes(o.status)
    );
    const rtoCount = orders.filter((o) => ["RTO", "RETURNED"].includes(o.status)).length;

    return NextResponse.json({
      success: true,
      providerMode: shippingProvider.isMock ? "Mock" : "Shiprocket",
      kpis: {
        readyToShipCount: readyToShip.length,
        activeCount: activeShipments.length,
        deliveredTodayCount,
        rtoCount,
      },
      readyToShip,
      activeShipments,
      completedShipments,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Failed to fetch Shiprocket orders" },
      { status: 500 }
    );
  }
}

const ActionSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("CREATE_SHIPMENT"),
    orderId: z.string().min(1),
  }),
  z.object({
    action: z.literal("SYNC_TRACKING"),
    orderId: z.string().optional(),
  }),
  z.object({
    action: z.literal("GENERATE_LABEL"),
    shipmentId: z.string().min(1),
  }),
]);

export async function POST(req: Request) {
  const guard = await requireAdmin(req, { allowedRoles: ["ADMIN", "STAFF"] });
  if (!guard.authorized) return guard.response;

  try {
    const body = await req.json();
    const parsed = ActionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: "Invalid request payload", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const payload = parsed.data;

    if (payload.action === "CREATE_SHIPMENT") {
      const order = await db.order.findUnique({
        where: { id: payload.orderId },
        include: {
          user: { select: { name: true, phone: true, email: true } },
          address: true,
          items: {
            include: { variant: { include: { product: { select: { name: true } } } } },
          },
        },
      });

      if (!order) {
        return NextResponse.json({ success: false, error: "Order not found" }, { status: 404 });
      }
      if (!order.address) {
        return NextResponse.json(
          { success: false, error: "Order has no shipping address." },
          { status: 400 }
        );
      }

      const result = await shippingProvider.createShipment({
        orderId: order.id,
        orderNumber: order.orderNumber,
        customerName: order.address.fullName || order.user?.name || "Customer",
        customerPhone: order.address.phone || order.user?.phone || "9999999999",
        customerEmail: order.user?.email || "customer@ozelis.in",
        shippingAddress: {
          addressLine1: order.address.street,
          addressLine2: "",
          city: order.address.city,
          state: order.address.state,
          pincode: order.address.postalCode,
        },
        items: order.items.map((item) => ({
          name: item.variant?.product?.name || "OZELIS Formulation",
          sku: item.variant?.sku || "OZ-SKU",
          quantity: item.quantity,
          price: item.price,
        })),
        totalAmount: order.total,
        isCod: order.paymentMode === "COD",
      });

      if (!result.success) {
        return NextResponse.json(
          { success: false, error: result.error || "Shiprocket shipment creation failed" },
          { status: 400 }
        );
      }

      const nextStatus = result.awb ? OrderStatus.SHIPPED : OrderStatus.PACKED;
      const trackingStatus = result.awb ? "AWB_ASSIGNED" : "ORDER_CREATED";

      await db.$transaction(async (tx) => {
        await tx.order.update({
          where: { id: order.id },
          data: {
            awb: result.awb || null,
            courier: result.courier || null,
            trackingUrl: result.trackingUrl || null,
            status: nextStatus,
          },
        });

        await tx.shipment.upsert({
          where: { orderId: order.id },
          create: {
            orderId: order.id,
            awb: result.awb || null,
            courier: result.courier || null,
            shipmentId: result.shipmentId || null,
            shiprocketOrderId: result.shiprocketOrderId || null,
            trackingStatus,
          },
          update: {
            awb: result.awb || null,
            courier: result.courier || null,
            shipmentId: result.shipmentId || null,
            shiprocketOrderId: result.shiprocketOrderId || null,
            trackingStatus,
          },
        });

        await tx.orderTimeline.create({
          data: {
            orderId: order.id,
            status: nextStatus,
            note: result.awb
              ? `Shiprocket shipment created. Courier: ${result.courier}, AWB: ${result.awb}`
              : `Shiprocket order created (Shipment ID: ${result.shipmentId})`,
            by: guard.user.name || "ADMIN",
          },
        });

        await tx.orderStatusLog.create({
          data: {
            orderId: order.id,
            from: order.status,
            to: nextStatus,
            changedBy: guard.user.name || guard.user.email || "ADMIN",
            note: result.awb ? `Shiprocket AWB: ${result.awb}` : "Shiprocket order created",
          },
        });
      });

      if (result.awb) {
        await sendOrderShippedNotification(order.id, result.awb, result.courier).catch(() => {});
      }

      await logAdminActivity({
        adminId: guard.user.id,
        action: "CREATE_SHIPROCKET_SHIPMENT",
        targetType: "ORDER",
        targetId: order.id,
        details: {
          awb: result.awb,
          courier: result.courier,
          shipmentId: result.shipmentId,
        },
      });

      try {
        revalidatePath("/account/orders");
        revalidatePath(`/account/orders/${order.id}`);
      } catch {}

      return NextResponse.json({ success: true, shipment: result });
    }

    if (payload.action === "GENERATE_LABEL") {
      if (shippingProvider.isMock) {
        return NextResponse.json(
          { success: false, error: "Labels are only available when Shiprocket live credentials are active." },
          { status: 400 }
        );
      }
      const sr = new ShiprocketShippingProvider();
      const labelRes = await sr.generateLabel(payload.shipmentId);
      if (!labelRes.labelUrl) {
        return NextResponse.json(
          { success: false, error: labelRes.error || "Could not generate label" },
          { status: 400 }
        );
      }
      return NextResponse.json({ success: true, labelUrl: labelRes.labelUrl });
    }

    if (payload.action === "SYNC_TRACKING") {
      if (shippingProvider.isMock) {
        return NextResponse.json({
          success: true,
          syncedCount: 0,
          message: "Mock shipping mode is active; no live Shiprocket tracking to sync.",
        });
      }

      const sr = new ShiprocketShippingProvider();
      const targets = await db.shipment.findMany({
        where: {
          awb: { not: null },
          ...(payload.orderId ? { orderId: payload.orderId } : {}),
          order: {
            isTest: false,
            status: { in: ["PACKED", "SHIPPED", "OUT_FOR_DELIVERY"] },
          },
        },
        include: { order: true },
        take: 25,
      });

      let syncedCount = 0;
      for (const ship of targets) {
        if (!ship.awb) continue;
        try {
          const trackRes = await sr.trackShipment(ship.awb);
          const trackData = trackRes?.tracking_data;
          const trackRow = trackData?.shipment_track?.[0];
          const currentLabel = trackRow?.current_status || "";
          const srStatusId = Number(trackData?.shipment_status || 0);
          const mappedStatus = mapShiprocketStatusToOrderStatus(srStatusId, currentLabel);

          await db.shipment.update({
            where: { id: ship.id },
            data: { trackingStatus: currentLabel || ship.trackingStatus },
          });

          if (mappedStatus && mappedStatus !== ship.order.status) {
            await db.order.update({
              where: { id: ship.orderId },
              data: { status: mappedStatus },
            });
            await db.orderStatusLog.create({
              data: {
                orderId: ship.orderId,
                from: ship.order.status,
                to: mappedStatus,
                changedBy: "SHIPROCKET_SYNC",
                note: `Synced status: ${currentLabel || srStatusId}`,
              },
            });
            await syncInfluencerOrderOnStatusChange({
              orderId: ship.orderId,
              newStatus: mappedStatus,
            });
          }
          syncedCount++;
        } catch (err) {
          console.warn(`Failed to sync AWB ${ship.awb}:`, err);
        }
      }

      await logAdminActivity({
        adminId: guard.user.id,
        action: "SYNC_SHIPROCKET_TRACKING",
        targetType: "SHIPMENT",
        details: { syncedCount },
      });

      return NextResponse.json({ success: true, syncedCount });
    }

    return NextResponse.json({ success: false, error: "Unsupported action" }, { status: 400 });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Shiprocket operation failed" },
      { status: 500 }
    );
  }
}
