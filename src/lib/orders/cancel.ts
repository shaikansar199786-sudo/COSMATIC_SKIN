import { db } from "@/lib/db";
import { OrderStatus, PaymentStatus, type RefundDestination } from "@/generated/client2";
import { RazorpayPaymentProvider } from "@/lib/providers/payment/razorpay";
import { ShiprocketShippingProvider } from "@/lib/providers/shipping/shiprocket";
import { rupeesToPaise } from "@/lib/payments/currency";
import { creditWalletInTx } from "@/lib/wallet/ledger";
import { syncInfluencerOrderOnStatusChange } from "@/lib/influencers/attribution";
import { sendOrderCancelledNotification } from "@/lib/notifications";
import { createUserNotification } from "@/lib/notifications/inApp";

export interface CancelOrderInput {
  orderIdOrNumber: string;
  actorType: "CUSTOMER" | "ADMIN";
  actorId: string;
  actorLabel: string;
  userId?: string; // Required when actorType === "CUSTOMER"
  reason: string;
  destination?: RefundDestination; // Required for PREPAID orders
}

export interface CancelOrderResult {
  ok: boolean;
  statusCode: number;
  error?: string;
  message?: string;
  orderId?: string;
  orderNumber?: string;
  refund?: {
    id: string;
    destination: RefundDestination;
    amount: number;
    status: string;
    razorpayRefundId?: string | null;
  } | null;
}

export async function cancelOrderWithRefund(
  input: CancelOrderInput
): Promise<CancelOrderResult> {
  const order = await db.order.findFirst({
    where: {
      ...(input.actorType === "CUSTOMER" ? { userId: input.userId } : {}),
      OR: [
        { id: input.orderIdOrNumber },
        { orderNumber: input.orderIdOrNumber },
      ],
    },
    include: {
      items: true,
      payments: true,
      shipment: true,
      refunds: true,
      user: { select: { id: true, name: true, email: true } },
    },
  });

  if (!order) {
    return {
      ok: false,
      statusCode: 404,
      error: "Order not found or access denied.",
    };
  }

  if (order.status === OrderStatus.CANCELLED) {
    // Idempotent response if already cancelled
    const existingRefund = order.refunds[0] || null;
    return {
      ok: true,
      statusCode: 200,
      message: "Order is already cancelled.",
      orderId: order.id,
      orderNumber: order.orderNumber,
      refund: existingRefund
        ? {
            id: existingRefund.id,
            destination: existingRefund.destination,
            amount: existingRefund.amount,
            status: existingRefund.status,
            razorpayRefundId: existingRefund.razorpayRefundId,
          }
        : null,
    };
  }

  const hasAwb = Boolean(order.awb || order.shipment?.awb);
  const allowedStatuses: OrderStatus[] = [
    OrderStatus.PLACED,
    OrderStatus.CONFIRMED,
    OrderStatus.PACKED,
  ];

  if (!allowedStatuses.includes(order.status) || hasAwb) {
    return {
      ok: false,
      statusCode: 400,
      error: "This order has already shipped. You can request a return after delivery.",
    };
  }

  // If a Shiprocket order exists without pickup/AWB, cancel it in Shiprocket FIRST
  if (order.shipment?.shiprocketOrderId && !hasAwb) {
    try {
      const shiprocket = new ShiprocketShippingProvider();
      const srCancel = await shiprocket.cancelOrder(order.shipment.shiprocketOrderId);
      if (!srCancel.ok) {
        return {
          ok: false,
          statusCode: 502,
          error:
            srCancel.error ||
            "Could not cancel shipment in Shiprocket. Order was not cancelled.",
        };
      }
    } catch (srErr: any) {
      return {
        ok: false,
        statusCode: 502,
        error:
          srErr?.message ||
          "Shiprocket cancellation failed. Order was not cancelled.",
      };
    }
  }

  const walletPayment = order.payments.find(
    (p) =>
      (p.method === "WALLET" || p.gateway === "WALLET") &&
      p.status === PaymentStatus.COMPLETED
  );
  const onlinePayment = order.payments.find(
    (p) =>
      p.method !== "WALLET" &&
      p.gateway !== "WALLET" &&
      p.gateway !== "COD" &&
      p.status === PaymentStatus.COMPLETED
  );

  const isPrepaidOnline = Boolean(onlinePayment && onlinePayment.amount > 0);
  const destination: RefundDestination =
    input.destination === "WALLET" ? "WALLET" : "ORIGINAL";

  if (isPrepaidOnline && !input.destination && input.actorType === "CUSTOMER") {
    return {
      ok: false,
      statusCode: 400,
      error: "Please choose a refund destination (Wallet or Original payment method).",
    };
  }

  const siteSettings = await db.siteSettings.findUnique({
    where: { id: "default" },
  });
  const refundSpeedSetting =
    siteSettings?.refundSpeed === "INSTANT" ? "optimum" : "normal";
  const walletBonusPercent = Number(siteSettings?.walletBonusPercent || 0);

  let pendingOriginalRefund: {
    id: string;
    paymentId: string;
    razorpayPaymentId: string | null;
    gateway: string;
    amount: number;
  } | null = null;
  let completedRefundSummary: CancelOrderResult["refund"] = null;
  let walletReturnedTotal = 0;

  // Atomic DB transaction: cancel order, restore stock, release coupon, handle wallet/pending refund
  await db.$transaction(async (tx) => {
    const freshOrder = await tx.order.findUnique({
      where: { id: order.id },
      select: { status: true },
    });
    if (!freshOrder || freshOrder.status === OrderStatus.CANCELLED) {
      throw new Error("ORDER_ALREADY_CANCELLED");
    }

    // 1. Update order to CANCELLED
    await tx.order.update({
      where: { id: order.id },
      data: {
        status: OrderStatus.CANCELLED,
        cancelledAt: new Date(),
        cancelReason: input.reason,
        cancelledBy: input.actorLabel,
      },
    });

    // 2. Restore stock (only if prepaid or negative StockMovement exists)
    const negativeMovements = await tx.stockMovement.findMany({
      where: { orderId: order.id, change: { lt: 0 } },
      select: { variantId: true },
    });
    const hasStockDebit = negativeMovements.length > 0;

    if (order.paymentMode === "PREPAID" || hasStockDebit) {
      for (const item of order.items) {
        await tx.productVariant.update({
          where: { id: item.variantId },
          data: { stock: { increment: item.quantity } },
        });
        await tx.stockMovement.create({
          data: {
            variantId: item.variantId,
            change: item.quantity,
            reason: `${input.actorType === "ADMIN" ? "Admin" : "Customer"} cancellation of order #${order.orderNumber}`,
            orderId: order.id,
          },
        });
      }
    }

    // 3. Release coupon usage count
    if (order.couponId) {
      await tx.coupon.updateMany({
        where: { id: order.couponId, usedCount: { gt: 0 } },
        data: { usedCount: { decrement: 1 } },
      });
    }

    // 4. Update shipment trackingStatus if exists
    if (order.shipment) {
      await tx.shipment.update({
        where: { id: order.shipment.id },
        data: { trackingStatus: "CANCELLED" },
      });
    }

    // 5. Timeline & Status Log
    await tx.orderTimeline.create({
      data: {
        orderId: order.id,
        status: OrderStatus.CANCELLED,
        note: `${input.reason}.`,
        by: input.actorLabel,
      },
    });

    await tx.orderStatusLog.create({
      data: {
        orderId: order.id,
        from: order.status,
        to: OrderStatus.CANCELLED,
        changedBy: input.actorLabel,
        note: input.reason,
      },
    });

    // 6. Refund wallet portion (if order was paid partly or wholly by wallet)
    if (walletPayment && walletPayment.amount > 0) {
      walletReturnedTotal += walletPayment.amount;
      await creditWalletInTx(tx, {
        userId: order.userId,
        amount: walletPayment.amount,
        reason: "REFUND",
        orderId: order.id,
        note: `Wallet portion returned for cancelled order #${order.orderNumber}`,
        createdBy: input.actorLabel,
      });
      await tx.payment.update({
        where: { id: walletPayment.id },
        data: { status: PaymentStatus.REFUNDED },
      });

      if (!onlinePayment) {
        const walletRefund = await tx.refund.create({
          data: {
            orderId: order.id,
            paymentId: walletPayment.id,
            activeOrderId: order.id,
            destination: "WALLET",
            amount: walletPayment.amount,
            status: "PROCESSED",
            speedRequested: "instant",
            speedProcessed: "instant",
            reason: input.reason,
            createdBy: input.actorLabel,
            processedAt: new Date(),
          },
        });
        await tx.order.update({
          where: { id: order.id },
          data: { refundStatus: "PROCESSED" },
        });
        completedRefundSummary = {
          id: walletRefund.id,
          destination: "WALLET",
          amount: walletPayment.amount,
          status: "PROCESSED",
        };
      }
    }

    // 7. Refund online Razorpay/Mock portion according to chosen destination
    if (onlinePayment && onlinePayment.amount > 0) {
      if (destination === "WALLET") {
        const refundRecord = await tx.refund.create({
          data: {
            orderId: order.id,
            paymentId: onlinePayment.id,
            activeOrderId: order.id,
            destination: "WALLET",
            amount: onlinePayment.amount,
            status: "PROCESSED",
            speedRequested: "instant",
            speedProcessed: "instant",
            reason: input.reason,
            createdBy: input.actorLabel,
            processedAt: new Date(),
          },
        });

        walletReturnedTotal += onlinePayment.amount;
        await creditWalletInTx(tx, {
          userId: order.userId,
          amount: onlinePayment.amount,
          reason: "REFUND",
          orderId: order.id,
          refundId: refundRecord.id,
          note: `Instant store wallet refund for order #${order.orderNumber}`,
          createdBy: input.actorLabel,
        });

        if (walletBonusPercent > 0) {
          const bonusAmount = Math.round(
            (onlinePayment.amount * walletBonusPercent) / 100
          );
          if (bonusAmount > 0) {
            await creditWalletInTx(tx, {
              userId: order.userId,
              amount: bonusAmount,
              reason: "BONUS",
              orderId: order.id,
              refundId: refundRecord.id,
              note: `${walletBonusPercent}% wallet refund bonus for order #${order.orderNumber}`,
              createdBy: input.actorLabel,
            });
          }
        }

        await tx.payment.update({
          where: { id: onlinePayment.id },
          data: { status: PaymentStatus.REFUNDED },
        });
        await tx.order.update({
          where: { id: order.id },
          data: { refundStatus: "PROCESSED" },
        });

        completedRefundSummary = {
          id: refundRecord.id,
          destination: "WALLET",
          amount: onlinePayment.amount,
          status: "PROCESSED",
        };
      } else {
        // Create PENDING Refund row BEFORE calling Razorpay (unique activeOrderId guard)
        const pendingRefund = await tx.refund.create({
          data: {
            orderId: order.id,
            paymentId: onlinePayment.id,
            activeOrderId: order.id,
            destination: "ORIGINAL",
            amount: onlinePayment.amount,
            status: "PENDING",
            speedRequested: refundSpeedSetting,
            reason: input.reason,
            createdBy: input.actorLabel,
          },
        });

        await tx.order.update({
          where: { id: order.id },
          data: { refundStatus: "PENDING" },
        });

        pendingOriginalRefund = {
          id: pendingRefund.id,
          paymentId: onlinePayment.id,
          razorpayPaymentId:
            onlinePayment.razorpayPaymentId || onlinePayment.gatewayPaymentId,
          gateway: onlinePayment.gateway,
          amount: onlinePayment.amount,
        };
      }
    }
  });

  // 8. Cancel Influencer attribution
  await syncInfluencerOrderOnStatusChange({
    orderId: order.id,
    newStatus: OrderStatus.CANCELLED,
  });

  // 9. Call Razorpay Refund API OUTSIDE DB transaction (for ORIGINAL destination)
  if (pendingOriginalRefund) {
    const pRef = pendingOriginalRefund as {
      id: string;
      paymentId: string;
      razorpayPaymentId: string | null;
      gateway: string;
      amount: number;
    };
    const isMockPayment =
      pRef.gateway === "MOCK" ||
      !pRef.razorpayPaymentId ||
      pRef.razorpayPaymentId.startsWith("pay_mock_");

    try {
      let rzpRefundId: string | null = null;
      let rzpStatus = "processed";
      let speedProcessed: string | null = isMockPayment ? "mock" : refundSpeedSetting;

      if (!isMockPayment && pRef.razorpayPaymentId) {
        const razorpay = new RazorpayPaymentProvider();
        const rzpPay = await razorpay.getPayment(pRef.razorpayPaymentId);
        const amountPaise = rupeesToPaise(pRef.amount);

        if (rzpPay.status !== "captured" && !rzpPay.captured) {
          throw new Error(
            `Payment status is '${rzpPay.status}' (not captured). Cannot refund yet.`
          );
        }
        if (amountPaise > rzpPay.amount) {
          throw new Error(
            `Refund amount (${amountPaise} paise) exceeds captured payment (${rzpPay.amount} paise).`
          );
        }

        const rzpRefund = await razorpay.createRefund({
          paymentId: pRef.razorpayPaymentId,
          amountPaise,
          speed: refundSpeedSetting,
          receipt: order.orderNumber,
          notes: { orderId: order.id },
        });

        rzpRefundId = rzpRefund.id;
        rzpStatus = rzpRefund.status || "pending";
        speedProcessed = rzpRefund.speed_processed || refundSpeedSetting;
      }

      const finalStatus = rzpStatus === "processed" ? "PROCESSED" : "PENDING";

      await db.$transaction(async (tx) => {
        await tx.refund.update({
          where: { id: pRef.id },
          data: {
            ...(rzpRefundId ? { razorpayRefundId: rzpRefundId } : {}),
            speedProcessed,
            status: finalStatus,
            ...(finalStatus === "PROCESSED" ? { processedAt: new Date() } : {}),
          },
        });
        await tx.order.update({
          where: { id: order.id },
          data: {
            refundStatus: finalStatus === "PROCESSED" ? "PROCESSED" : "PENDING",
          },
        });
        if (finalStatus === "PROCESSED") {
          await tx.payment.update({
            where: { id: pRef.paymentId },
            data: { status: PaymentStatus.REFUNDED },
          });
        }
      });

      completedRefundSummary = {
        id: pRef.id,
        destination: "ORIGINAL",
        amount: pRef.amount,
        status: finalStatus,
        razorpayRefundId: rzpRefundId,
      };
    } catch (rzpErr: any) {
      const failureReason = rzpErr?.message || "Razorpay refund API error.";
      await db.$transaction(async (tx) => {
        await tx.refund.update({
          where: { id: pRef.id },
          data: {
            status: "FAILED",
            activeOrderId: null,
            failureReason,
          },
        });
        await tx.order.update({
          where: { id: order.id },
          data: { refundStatus: "FAILED" },
        });
      });

      completedRefundSummary = {
        id: pRef.id,
        destination: "ORIGINAL",
        amount: pRef.amount,
        status: "FAILED",
      };
    }
  }

  // 10. Notifications (in-app + email/WhatsApp)
  try {
    await sendOrderCancelledNotification(order.id, input.reason);
    if (completedRefundSummary) {
      const isWallet = completedRefundSummary.destination === "WALLET";
      const isFailed = completedRefundSummary.status === "FAILED";
      const isProcessed = completedRefundSummary.status === "PROCESSED";

      await createUserNotification({
        userId: order.userId,
        title: isFailed
          ? `Refund issue for #${order.orderNumber}`
          : isWallet || isProcessed
          ? `Refund completed for #${order.orderNumber}`
          : `Refund started for #${order.orderNumber}`,
        body: isFailed
          ? `Your order was cancelled, but the ₹${completedRefundSummary.amount} refund failed. Our support team has been alerted.`
          : isWallet
          ? `₹${walletReturnedTotal || completedRefundSummary.amount} was added to your OZELIS Wallet.`
          : isProcessed
          ? `Your ₹${completedRefundSummary.amount} refund to your original payment method has been processed.`
          : `Your ₹${completedRefundSummary.amount} refund to your original payment method has started (5–7 business days).`,
        link: `/account/orders/${order.id}`,
        email: order.user?.email,
      });
    }
  } catch (notifErr) {
    console.warn("Cancel/refund notification warning:", notifErr);
  }

  return {
    ok: true,
    statusCode: 200,
    orderId: order.id,
    orderNumber: order.orderNumber,
    refund: completedRefundSummary,
    message:
      completedRefundSummary?.destination === "WALLET"
        ? `Order cancelled and ₹${completedRefundSummary.amount} added to your wallet.`
        : completedRefundSummary?.status === "FAILED"
        ? "Order cancelled, but the refund failed. Support will assist you shortly."
        : completedRefundSummary
        ? `Order cancelled and refund of ₹${completedRefundSummary.amount} started.`
        : "Order cancelled successfully.",
  };
}

