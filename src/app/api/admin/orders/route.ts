import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin, logAdminActivity } from "@/lib/admin/guard";
import { getDateRange } from "@/lib/admin/dateRange";
import { db } from "@/lib/db";
import { syncInfluencerOrderOnStatusChange } from "@/lib/influencers/attribution";
import { OrderStatus, PaymentStatus, PaymentMode } from "@/generated/client2";
import { getPrimaryPayment } from "@/lib/payments/helpers";
import {
  sendOrderShippedNotification,
  sendOutForDeliveryNotification,
  sendDeliveredNotification,
} from "@/lib/notifications";

export async function GET(req: Request) {
  const guard = await requireAdmin(req, { allowedRoles: ["ADMIN", "STAFF"] });
  if (!guard.authorized) return guard.response;

  try {
    const url = new URL(req.url);
    const preset = url.searchParams.get("preset") || "today";
    const startDate = url.searchParams.get("startDate");
    const endDate = url.searchParams.get("endDate");
    const status = url.searchParams.get("status");
    const paymentMode = url.searchParams.get("paymentMode");
    const paymentStatus = url.searchParams.get("paymentStatus");
    const pincode = url.searchParams.get("pincode");
    const q = url.searchParams.get("q")?.trim();

    const range = getDateRange(preset, startDate, endDate);

    const where: any = {
      createdAt: {
        gte: range.start,
        lte: range.end,
      },
    };

    if (status && status !== "ALL") {
      where.status = status as OrderStatus;
    }

    if (paymentMode && paymentMode !== "ALL") {
      where.paymentMode = paymentMode as PaymentMode;
    }

    if (paymentStatus && paymentStatus !== "ALL") {
      where.payments = {
        some: {
          status: paymentStatus as PaymentStatus,
        },
      };
    }

    if (pincode) {
      where.address = {
        postalCode: { contains: pincode },
      };
    }

    if (q) {
      where.OR = [
        { orderNumber: { contains: q, mode: "insensitive" } },
        { awb: { contains: q, mode: "insensitive" } },
        {
          user: {
            OR: [
              { name: { contains: q, mode: "insensitive" } },
              { email: { contains: q, mode: "insensitive" } },
              { phone: { contains: q } },
            ],
          },
        },
      ];
    }

    const orders = await db.order.findMany({
      where,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
          },
        },
        address: true,
        payments: true,
        shipment: true,
        items: {
          include: {
            variant: {
              include: {
                product: true,
              },
            },
          },
        },
        timeline: {
          orderBy: { at: "desc" },
          take: 3,
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({
      orders: orders.map((o) => ({
        ...o,
        payment: getPrimaryPayment(o.payments),
      })),
    });
  } catch (error) {
    console.error("Admin orders GET error:", error);
    return NextResponse.json({ error: "Failed to fetch orders" }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  const guard = await requireAdmin(req, { allowedRoles: ["ADMIN", "STAFF"] });
  if (!guard.authorized) return guard.response;

  try {
    const body = await req.json();
    const parsed = z
      .object({
        orderId: z.string().min(1),
        status: z.nativeEnum(OrderStatus),
        note: z.string().max(500).optional(),
      })
      .safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Valid orderId and status are required.", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { orderId, status, note } = parsed.data;

    const order = await db.order.findUnique({
      where: { id: orderId },
      include: {
        user: true,
        address: true,
        payments: true,
        items: {
          include: { variant: true },
        },
      },
    });

    if (!order) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    // Update order status and create timeline + status log records
    const updated = await db.$transaction(async (tx) => {
      const ord = await tx.order.update({
        where: { id: orderId },
        data: { status },
      });

      await tx.orderTimeline.create({
        data: {
          orderId,
          status,
          note: note || `Status updated to ${status} by admin`,
          by: guard.user.name || "ADMIN",
        },
      });

      await tx.orderStatusLog.create({
        data: {
          orderId,
          from: order.status,
          to: status,
          changedBy: guard.user.name || guard.user.email || "ADMIN",
          note: note || null,
        },
      });

      return ord;
    });

    await syncInfluencerOrderOnStatusChange({
      orderId,
      newStatus: status,
    });

    // Revalidate paths for immediate customer reflection
    try {
      revalidatePath("/account");
      revalidatePath("/account/orders");
      revalidatePath(`/account/orders/${orderId}`);
      revalidatePath("/orders/track");
    } catch (e) {}

    // Send notifications based on new status
    try {
      const customer = {
        name: order.user?.name || order.address?.fullName || "Valued Customer",
        phone: order.user?.phone || order.address?.phone || "",
        email: order.user?.email || "",
      };

      if (status === "SHIPPED") {
        await sendOrderShippedNotification(
          order.id,
          order.awb || "TRK-" + order.orderNumber,
          order.courier || "BlueDart"
        );
      } else if (status === "OUT_FOR_DELIVERY") {
        await sendOutForDeliveryNotification(order.id);
      } else if (status === "DELIVERED") {
        await sendDeliveredNotification(order.id);
      }
    } catch (notifErr) {
      console.error("Status update notification error:", notifErr);
    }

    await logAdminActivity({
      adminId: guard.user.id,
      action: "UPDATE_ORDER_STATUS",
      targetType: "ORDER",
      targetId: orderId,
      details: { newStatus: status, previousStatus: order.status, note },
    });

    return NextResponse.json({ success: true, order: updated });
  } catch (error) {
    console.error("Admin order status patch error:", error);
    return NextResponse.json({ error: "Failed to update order status." }, { status: 500 });
  }
}

// Bulk Status Update
export async function POST(req: Request) {
  const guard = await requireAdmin(req, { allowedRoles: ["ADMIN", "STAFF"] });
  if (!guard.authorized) return guard.response;

  try {
    const body = await req.json();
    const parsed = z
      .object({
        orderIds: z.array(z.string().min(1)).min(1),
        status: z.nativeEnum(OrderStatus),
        note: z.string().max(500).optional(),
      })
      .safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "orderIds array and valid new status are required.", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { orderIds, status, note } = parsed.data;

    const existingOrders = await db.order.findMany({
      where: { id: { in: orderIds } },
      select: { id: true, status: true },
    });

    await db.$transaction(async (tx) => {
      await tx.order.updateMany({
        where: { id: { in: orderIds } },
        data: { status },
      });

      for (const ord of existingOrders) {
        await tx.orderTimeline.create({
          data: {
            orderId: ord.id,
            status,
            note: note || `Bulk status update to ${status}`,
            by: guard.user.name || "ADMIN",
          },
        });

        await tx.orderStatusLog.create({
          data: {
            orderId: ord.id,
            from: ord.status,
            to: status,
            changedBy: guard.user.name || guard.user.email || "ADMIN",
            note: note || "Bulk status update",
          },
        });
      }
    });

    await logAdminActivity({
      adminId: guard.user.id,
      action: "BULK_UPDATE_ORDER_STATUS",
      targetType: "ORDER",
      details: { orderIdsCount: orderIds.length, newStatus: status },
    });

    return NextResponse.json({
      success: true,
      updatedCount: orderIds.length,
      status,
    });
  } catch (error) {
    console.error("Bulk status update error:", error);
    return NextResponse.json(
      { error: "Failed to perform bulk status update." },
      { status: 500 }
    );
  }
}
