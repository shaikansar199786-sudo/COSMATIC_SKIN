import { db } from "@/lib/db";
import {
  calculateInfluencerCommission,
  getInfluencerCodeStatus,
} from "@/lib/influencers";

/**
 * Attributes an order to an InfluencerCode inside a Prisma transaction,
 * checking IST schedule, self-use, and usageLimit atomically.
 */
export async function attributeOrderToInfluencer(params: {
  tx: Parameters<Parameters<typeof db.$transaction>[0]>[0];
  orderId: string;
  userId: string;
  couponCode?: string | null;
  affCookieCode?: string | null;
  subtotal: number;
  totalDiscounts: number;
  orderTotal: number;
}) {
  const { tx, orderId, userId, couponCode, affCookieCode, subtotal, totalDiscounts, orderTotal } =
    params;

  const lookupCode = (couponCode || affCookieCode || "").trim().toUpperCase();
  if (!lookupCode) return null;

  const infCode = await tx.influencerCode.findFirst({
    where: { OR: [{ code: lookupCode }, { slug: lookupCode.toLowerCase() }] },
    include: { influencer: true },
  });

  if (!infCode || !infCode.influencer.isActive) return null;

  // Block self-use
  if (infCode.influencer.userId === userId) return null;

  // Verify active status in IST
  const now = new Date();
  if (getInfluencerCodeStatus(infCode, now) !== "ACTIVE") return null;

  // Enforce usageLimit inside transaction
  if (infCode.usageLimit && infCode.usedCount >= infCode.usageLimit) {
    throw new Error(`Code ${infCode.code} has reached its usage limit.`);
  }

  // Commission is calculated on amount after discounts, excluding delivery and COD fees
  const commissionBaseAmount = Math.max(0, subtotal - totalDiscounts);
  const commissionAmount = calculateInfluencerCommission({
    commissionType: infCode.commissionType,
    commissionValue: infCode.commissionValue,
    commissionBaseAmount,
  });

  await tx.influencerCode.update({
    where: { id: infCode.id },
    data: { usedCount: { increment: 1 } },
  });

  return tx.influencerOrder.create({
    data: {
      influencerId: infCode.influencerId,
      influencerCodeId: infCode.id,
      orderId,
      orderAmount: orderTotal,
      commissionBaseAmount,
      commissionAmount,
      status: "PENDING",
    },
  });
}

/**
 * Updates Order.deliveredAt and syncs InfluencerOrder status on delivery,
 * cancellation, RTO, or partial return.
 */
export async function syncInfluencerOrderOnStatusChange(params: {
  orderId: string;
  newStatus: string;
  returnedAmount?: number;
}) {
  const { orderId, newStatus, returnedAmount } = params;

  if (newStatus === "DELIVERED") {
    await db.order.updateMany({
      where: { id: orderId, deliveredAt: null },
      data: { deliveredAt: new Date() },
    });
  }

  const infOrder = await db.influencerOrder.findUnique({
    where: { orderId },
    include: { influencerCode: true },
  });
  if (!infOrder) return;

  if (newStatus === "CANCELLED" || newStatus === "RTO" || newStatus === "RETURNED") {
    if (infOrder.status !== "PAID") {
      await db.influencerOrder.update({
        where: { id: infOrder.id },
        data: { status: "CANCELLED", commissionAmount: 0 },
      });
    }
    return;
  }

  // Handle partial return deduction
  if (returnedAmount && returnedAmount > 0 && infOrder.status !== "PAID") {
    const newBase = Math.max(0, infOrder.commissionBaseAmount - returnedAmount);
    const newCommission = calculateInfluencerCommission({
      commissionType: infOrder.influencerCode.commissionType,
      commissionValue: infOrder.influencerCode.commissionValue,
      commissionBaseAmount: newBase,
    });
    await db.influencerOrder.update({
      where: { id: infOrder.id },
      data: {
        commissionBaseAmount: newBase,
        commissionAmount: newCommission,
      },
    });
  }
}

