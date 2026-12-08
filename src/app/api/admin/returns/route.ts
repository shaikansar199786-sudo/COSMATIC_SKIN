import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireAdmin, logAdminActivity } from "@/lib/admin/guard";
import { OrderStatus, PaymentStatus } from "@/generated/client2";
import { getPrimaryPayment } from "@/lib/payments/helpers";
import { syncInfluencerOrderOnStatusChange } from "@/lib/influencers/attribution";

export async function GET(req: Request) {
  const guard = await requireAdmin(req, { allowedRoles: ["ADMIN", "STAFF"] });
  if (!guard.authorized) return guard.response;

  try {
    const orders = await db.order.findMany({
      where: {
        isTest: false,
        OR: [
          { status: { in: ["RTO", "RETURNED", "CANCELLED"] } },
          { payments: { some: { status: "REFUNDED" } } },
        ],
      },
      include: {
        user: { select: { name: true, phone: true, email: true } },
        payments: true,
        shipment: true,
      },
      orderBy: { updatedAt: "desc" },
      take: 100,
    });

    return NextResponse.json({
      success: true,
      orders: orders.map((o) => ({
        ...o,
        payment: getPrimaryPayment(o.payments),
      })),
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Failed to fetch returns & RTO orders" },
      { status: 500 }
    );
  }
}

const ReturnActionSchema = z.object({
  orderId: z.string().min(1),
  action: z.enum(["MARK_RETURNED", "MARK_RTO", "MARK_REFUNDED"]),
  note: z.string().max(400).optional(),
});

export async function PATCH(req: Request) {
  const guard = await requireAdmin(req, { allowedRoles: ["ADMIN", "STAFF"] });
  if (!guard.authorized) return guard.response;

  try {
    const body = await req.json();
    const parsed = ReturnActionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: "Invalid return action payload", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    if (parsed.data.action === "MARK_REFUNDED" && guard.user.role !== "ADMIN") {
      return NextResponse.json(
        { success: false, error: "Forbidden: Only ADMIN can mark orders refunded." },
        { status: 403 }
      );
    }

    const { orderId, action, note } = parsed.data;
    const order = await db.order.findUnique({
      where: { id: orderId },
      include: { payments: true },
    });

    if (!order) {
      return NextResponse.json({ success: false, error: "Order not found" }, { status: 404 });
    }

    const nextStatus =
      action === "MARK_RETURNED"
        ? OrderStatus.RETURNED
        : action === "MARK_RTO"
        ? OrderStatus.RTO
        : order.status;

    await db.$transaction(async (tx) => {
      if (action === "MARK_RETURNED" || action === "MARK_RTO") {
        await tx.order.update({
          where: { id: orderId },
          data: { status: nextStatus },
        });
        await tx.orderStatusLog.create({
          data: {
            orderId,
            from: order.status,
            to: nextStatus,
            changedBy: guard.user.name || guard.user.email || "ADMIN",
            note: note || `Marked as ${nextStatus}`,
          },
        });
        await tx.orderTimeline.create({
          data: {
            orderId,
            status: nextStatus,
            note: note || `Marked as ${nextStatus} by admin`,
            by: guard.user.name || "ADMIN",
          },
        });
      }

      const primaryPayment = getPrimaryPayment(order.payments);
      if (action === "MARK_REFUNDED" && primaryPayment) {
        await tx.payment.update({
          where: { id: primaryPayment.id },
          data: { status: PaymentStatus.REFUNDED },
        });
        await tx.orderTimeline.create({
          data: {
            orderId,
            status: order.status,
            note: note || "Refund marked as completed by admin",
            by: guard.user.name || "ADMIN",
          },
        });
      }
    });

    await logAdminActivity({
      adminId: guard.user.id,
      action,
      targetType: "ORDER",
      targetId: orderId,
      details: { note },
    });

    if (action === "MARK_RETURNED" || action === "MARK_RTO") {
      await syncInfluencerOrderOnStatusChange({
        orderId,
        newStatus: nextStatus,
      });
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Failed to update return status" },
      { status: 500 }
    );
  }
}

