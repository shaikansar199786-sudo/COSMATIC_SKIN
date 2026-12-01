import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin, logAdminActivity } from "@/lib/admin/guard";
import { db } from "@/lib/db";
import { syncInfluencerOrderOnStatusChange } from "@/lib/influencers/attribution";
import { OrderStatus, PaymentStatus } from "@/generated/client";

export async function GET(
  req: Request,
  { params }: { params: { id: string } }
) {
  const guard = await requireAdmin(req, { allowedRoles: ["ADMIN", "STAFF"] });
  if (!guard.authorized) return guard.response;

  try {
    const order = await db.order.findUnique({
      where: { id: params.id },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            gender: true,
            dob: true,
            skinType: true,
            createdAt: true,
          },
        },
        address: true,
        payment: true,
        shipment: true,
        coupon: true,
        items: {
          include: {
            variant: {
              include: {
                product: {
                  include: {
                    images: { take: 1 },
                  },
                },
              },
            },
          },
        },
        timeline: {
          orderBy: { at: "desc" },
        },
        statusLogs: {
          orderBy: { createdAt: "desc" },
        },
      },
    });

    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    return NextResponse.json({ order });
  } catch (error) {
    console.error("Order detail GET error:", error);
    return NextResponse.json({ error: "Failed to fetch order detail." }, { status: 500 });
  }
}

// Update AWB, courier, tracking URL, or Admin Notes
export async function PATCH(
  req: Request,
  { params }: { params: { id: string } }
) {
  const guard = await requireAdmin(req, { allowedRoles: ["ADMIN", "STAFF"] });
  if (!guard.authorized) return guard.response;

  try {
    const body = await req.json();
    const parsed = z
      .object({
        awb: z.string().max(120).nullable().optional(),
        courier: z.string().max(120).nullable().optional(),
        trackingUrl: z.string().max(500).nullable().optional(),
        adminNotes: z.string().max(2000).nullable().optional(),
        isTest: z.boolean().optional(),
      })
      .safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid order update payload.", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { awb, courier, trackingUrl, adminNotes, isTest } = parsed.data;

    const updated = await db.order.update({
      where: { id: params.id },
      data: {
        ...(awb !== undefined && { awb }),
        ...(courier !== undefined && { courier }),
        ...(trackingUrl !== undefined && { trackingUrl }),
        ...(adminNotes !== undefined && { adminNotes }),
        ...(isTest !== undefined && { isTest }),
      },
    });

    // Also update shipment record if exists
    if (awb || courier) {
      await db.shipment.upsert({
        where: { orderId: params.id },
        create: {
          orderId: params.id,
          awb: awb || null,
          courier: courier || null,
        },
        update: {
          ...(awb && { awb }),
          ...(courier && { courier }),
        },
      });
    }

    await logAdminActivity({
      adminId: guard.user.id,
      action: isTest !== undefined ? "TOGGLE_TEST_ORDER" : "UPDATE_ORDER_SHIPPING_OR_NOTES",
      targetType: "ORDER",
      targetId: params.id,
      details: { awb, courier, trackingUrl, adminNotes, isTest },
    });

    return NextResponse.json({ success: true, order: updated });
  } catch (error) {
    console.error("Order patch error:", error);
    return NextResponse.json({ error: "Failed to update order details." }, { status: 500 });
  }
}

// Action operations: Cancel (restore stock), Mark COD Paid, Refund
export async function POST(
  req: Request,
  { params }: { params: { id: string } }
) {
  const guard = await requireAdmin(req, { allowedRoles: ["ADMIN", "STAFF"] });
  if (!guard.authorized) return guard.response;

  try {
    const body = await req.json();
    const { action, reason } = body;

    const order = await db.order.findUnique({
      where: { id: params.id },
      include: {
        items: true,
        payment: true,
      },
    });

    if (!order) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    if (action === "CANCEL") {
      if (order.status === "CANCELLED") {
        return NextResponse.json({ error: "Order is already cancelled." }, { status: 400 });
      }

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
              reason: `Admin cancellation of order #${order.orderNumber}`,
              orderId: order.id,
            },
          });
        }

        // 2. Update order status
        await tx.order.update({
          where: { id: order.id },
          data: { status: OrderStatus.CANCELLED },
        });

        // 3. Record timeline & status log
        await tx.orderTimeline.create({
          data: {
            orderId: order.id,
            status: OrderStatus.CANCELLED,
            note: reason || "Order cancelled by admin. Stock restored to inventory.",
            by: guard.user.name || "ADMIN",
          },
        });

        await tx.orderStatusLog.create({
          data: {
            orderId: order.id,
            from: order.status,
            to: OrderStatus.CANCELLED,
            changedBy: guard.user.name || guard.user.email || "ADMIN",
            note: reason || "Order cancelled by admin",
          },
        });
      });

      await syncInfluencerOrderOnStatusChange({
        orderId: order.id,
        newStatus: OrderStatus.CANCELLED,
      });

      await logAdminActivity({
        adminId: guard.user.id,
        action: "CANCEL_ORDER",
        targetType: "ORDER",
        targetId: order.id,
        details: { reason },
      });

      return NextResponse.json({ success: true, message: "Order cancelled and stock restored." });
    }

    if (action === "MARK_COD_PAID") {
      if (!order.payment) {
        return NextResponse.json({ error: "Payment record not found." }, { status: 404 });
      }

      await db.$transaction(async (tx) => {
        await tx.payment.update({
          where: { id: order.payment!.id },
          data: { status: PaymentStatus.COMPLETED },
        });

        await tx.orderTimeline.create({
          data: {
            orderId: order.id,
            status: order.status,
            note: "Cash on Delivery payment marked as COLLECTED and VERIFIED.",
            by: guard.user.name || "ADMIN",
          },
        });
      });

      await logAdminActivity({
        adminId: guard.user.id,
        action: "MARK_COD_PAID",
        targetType: "PAYMENT",
        targetId: order.payment.id,
      });

      return NextResponse.json({ success: true, message: "COD payment marked as completed." });
    }

    if (action === "REFUND") {
      if (!order.payment) {
        return NextResponse.json({ error: "Payment record not found." }, { status: 404 });
      }

      await db.$transaction(async (tx) => {
        await tx.payment.update({
          where: { id: order.payment!.id },
          data: { status: PaymentStatus.REFUNDED },
        });

        await tx.orderTimeline.create({
          data: {
            orderId: order.id,
            status: order.status,
            note: reason || "Payment marked as REFUNDED by administrator.",
            by: guard.user.name || "ADMIN",
          },
        });
      });

      await logAdminActivity({
        adminId: guard.user.id,
        action: "REFUND_ORDER",
        targetType: "PAYMENT",
        targetId: order.payment.id,
        details: { reason },
      });

      return NextResponse.json({ success: true, message: "Order payment marked as refunded." });
    }

    return NextResponse.json({ error: "Invalid action requested." }, { status: 400 });
  } catch (error) {
    console.error("Order action error:", error);
    return NextResponse.json({ error: "Failed to process order action." }, { status: 500 });
  }
}

