import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { OrderStatus, PaymentStatus } from "@/generated/client2";
import { syncInfluencerOrderOnStatusChange } from "@/lib/influencers/attribution";

export const dynamic = "force-dynamic";

function isCronAuthorized(request: Request): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  const auth = request.headers.get("authorization") || "";
  const headerSecret = request.headers.get("x-cron-secret") || "";
  return auth === `Bearer ${secret}` || headerSecret === secret;
}

/**
 * Cleans up abandoned PREPAID orders whose payments remain PENDING/FAILED after 1 hour.
 */
export async function POST(request: Request) {
  if (!isCronAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const cutoff = new Date(Date.now() - 60 * 60 * 1000);
    const candidates = await db.order.findMany({
      where: {
        paymentMode: "PREPAID",
        status: OrderStatus.PLACED,
        createdAt: { lt: cutoff },
        payments: {
          none: { status: { in: [PaymentStatus.COMPLETED, PaymentStatus.REFUNDED] } },
        },
      },
      select: { id: true, orderNumber: true, couponId: true },
      take: 100,
    });

    let cancelledCount = 0;

    for (const ord of candidates) {
      await db.$transaction(async (tx) => {
        const updated = await tx.order.updateMany({
          where: { id: ord.id, status: OrderStatus.PLACED },
          data: {
            status: OrderStatus.CANCELLED,
            cancelledAt: new Date(),
            cancelReason: "Abandoned checkout (payment not completed within 1 hour)",
            cancelledBy: "SYSTEM_CRON",
          },
        });
        if (updated.count === 0) return;

        await tx.payment.updateMany({
          where: { orderId: ord.id, status: PaymentStatus.PENDING },
          data: { status: PaymentStatus.FAILED },
        });

        if (ord.couponId) {
          await tx.coupon.updateMany({
            where: { id: ord.couponId, usedCount: { gt: 0 } },
            data: { usedCount: { decrement: 1 } },
          });
        }

        await tx.orderTimeline.create({
          data: {
            orderId: ord.id,
            status: OrderStatus.CANCELLED,
            note: "Order expired after 1 hour with incomplete payment.",
            by: "SYSTEM",
          },
        });
      });

      await syncInfluencerOrderOnStatusChange({
        orderId: ord.id,
        newStatus: OrderStatus.CANCELLED,
      });
      cancelledCount++;
    }

    return NextResponse.json({
      success: true,
      checked: candidates.length,
      cancelled: cancelledCount,
    });
  } catch (error) {
    console.error("[Cron Abandoned Orders] Error:", error);
    return NextResponse.json(
      { error: "Failed to clean up abandoned orders" },
      { status: 500 }
    );
  }
}

export async function GET(request: Request) {
  return POST(request);
}

