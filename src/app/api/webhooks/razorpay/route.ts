import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { PaymentStatus } from "@/generated/client2";
import { RazorpayPaymentProvider } from "@/lib/providers/payment/razorpay";
import { createUserNotification } from "@/lib/notifications/inApp";
import { sendOrderConfirmedNotification } from "@/lib/notifications";
import { debitWalletInTx } from "@/lib/wallet/ledger";

export async function POST(request: Request) {
  try {
    // 1. Read RAW request body for HMAC signature verification
    const rawBody = await request.text();
    const signature = request.headers.get("x-razorpay-signature") || "";

    const razorpay = new RazorpayPaymentProvider();
    const isValid = razorpay.verifyWebhookSignature(rawBody, signature);
    if (!isValid) {
      return NextResponse.json(
        { error: "Invalid webhook signature" },
        { status: 401 }
      );
    }

    const event = JSON.parse(rawBody);
    const eventName: string = event.event || "unknown";
    const refundEntity = event.payload?.refund?.entity;
    const paymentEntity = event.payload?.payment?.entity;

    const entityId =
      refundEntity?.id ||
      paymentEntity?.id ||
      event.payload?.order?.entity?.id ||
      "";
    const idempotencyKey = `${eventName}:${entityId}:${
      refundEntity?.speed_processed || ""
    }`;

    // 2. Idempotency check
    const existingEvent = await db.paymentEvent.findFirst({
      where: { eventName: idempotencyKey, paymentId: entityId || null },
    });
    if (existingEvent) {
      return NextResponse.json({ status: "ignored_duplicate" });
    }

    await db.paymentEvent.create({
      data: {
        eventName: idempotencyKey,
        paymentId: entityId || null,
        payload: event,
      },
    });

    // 3. Handle Refund Events
    if (
      eventName === "refund.created" ||
      eventName === "refund.processed" ||
      eventName === "refund.failed" ||
      eventName === "refund.speed_changed"
    ) {
      const razorpayRefundId: string | undefined = refundEntity?.id;
      const razorpayPaymentId: string | undefined = refundEntity?.payment_id;
      const speedProcessed: string | undefined = refundEntity?.speed_processed;

      const refundRecord = await db.refund.findFirst({
        where: razorpayRefundId
          ? { razorpayRefundId }
          : razorpayPaymentId
          ? { payment: { razorpayPaymentId } }
          : { id: "__none__" },
        include: {
          order: {
            include: { user: { select: { id: true, email: true } } },
          },
        },
      });

      if (!refundRecord) {
        return NextResponse.json({ received: true, ignored: "Refund not found" });
      }

      if (eventName === "refund.created") {
        await db.refund.update({
          where: { id: refundRecord.id },
          data: {
            ...(razorpayRefundId && { razorpayRefundId }),
            ...(speedProcessed && { speedProcessed }),
          },
        });
      } else if (eventName === "refund.speed_changed") {
        await db.refund.update({
          where: { id: refundRecord.id },
          data: {
            ...(speedProcessed && { speedProcessed }),
          },
        });
      } else if (eventName === "refund.processed") {
        if (refundRecord.status !== "PROCESSED") {
          await db.$transaction(async (tx) => {
            await tx.refund.update({
              where: { id: refundRecord.id },
              data: {
                status: "PROCESSED",
                ...(razorpayRefundId && { razorpayRefundId }),
                ...(speedProcessed && { speedProcessed }),
                processedAt: new Date(),
                failureReason: null,
              },
            });
            await tx.order.update({
              where: { id: refundRecord.orderId },
              data: { refundStatus: "PROCESSED" },
            });
            await tx.payment.update({
              where: { id: refundRecord.paymentId },
              data: { status: PaymentStatus.REFUNDED },
            });
          });

          await createUserNotification({
            userId: refundRecord.order.userId,
            title: `Refund completed for #${refundRecord.order.orderNumber}`,
            body: `Your refund of ₹${refundRecord.amount} has been processed to your original payment method.`,
            link: `/account/orders/${refundRecord.orderId}`,
            email: refundRecord.order.user?.email,
          }).catch(() => {});
        }
      } else if (eventName === "refund.failed") {
        if (refundRecord.status !== "FAILED") {
          const failureReason =
            refundEntity?.status_details?.reason ||
            refundEntity?.error_description ||
            "Refund failed at payment gateway.";
          await db.$transaction(async (tx) => {
            await tx.refund.update({
              where: { id: refundRecord.id },
              data: {
                status: "FAILED",
                activeOrderId: null,
                failureReason,
                ...(speedProcessed && { speedProcessed }),
              },
            });
            await tx.order.update({
              where: { id: refundRecord.orderId },
              data: { refundStatus: "FAILED" },
            });
          });

          await createUserNotification({
            userId: refundRecord.order.userId,
            title: `Refund failed for #${refundRecord.order.orderNumber}`,
            body: `Your ₹${refundRecord.amount} refund failed. Please contact support or wait for our team to retry.`,
            link: `/account/orders/${refundRecord.orderId}`,
            email: refundRecord.order.user?.email,
          }).catch(() => {});
        }
      }

      return NextResponse.json({ received: true, handled: eventName });
    }

    // 4. Handle Payment Captured / Order Paid (ensure razorpayPaymentId is saved)
    if (eventName === "payment.captured" || eventName === "order.paid") {
      const gatewayOrderId =
        paymentEntity?.order_id || event.payload?.order?.entity?.id;
      const gatewayPaymentId = paymentEntity?.id;
      if (gatewayOrderId) {
        const paymentRecord = await db.payment.findFirst({
          where: {
            OR: [{ gatewayOrderId }, { razorpayOrderId: gatewayOrderId }],
          },
          include: {
            order: { include: { items: true, payments: true } },
          },
        });
        if (paymentRecord && paymentRecord.status !== "COMPLETED") {
          await db.$transaction(async (tx) => {
            const claimedOnline = await tx.payment.updateMany({
              where: { id: paymentRecord.id, status: PaymentStatus.PENDING },
              data: {
                status: "COMPLETED",
                gatewayPaymentId: gatewayPaymentId || paymentRecord.gatewayPaymentId,
                razorpayPaymentId: gatewayPaymentId || paymentRecord.razorpayPaymentId,
                razorpayOrderId: gatewayOrderId || paymentRecord.razorpayOrderId,
                rawPayload: event,
              },
            });
            if (claimedOnline.count === 0) return;

            const pendingWallet = paymentRecord.order.payments.find(
              (p) =>
                (p.method === "WALLET" || p.gateway === "WALLET") &&
                p.status === PaymentStatus.PENDING
            );
            if (pendingWallet && pendingWallet.amount > 0) {
              const claimedWallet = await tx.payment.updateMany({
                where: { id: pendingWallet.id, status: PaymentStatus.PENDING },
                data: { status: PaymentStatus.COMPLETED },
              });
              if (claimedWallet.count > 0) {
                await debitWalletInTx(tx, {
                  userId: paymentRecord.order.userId,
                  amount: pendingWallet.amount,
                  reason: "ORDER_PAYMENT",
                  orderId: paymentRecord.orderId,
                  note: `Part-wallet payment for order #${paymentRecord.order.orderNumber}`,
                  createdBy: "WEBHOOK",
                });
              }
            }

            await tx.order.update({
              where: { id: paymentRecord.orderId },
              data: { status: "PLACED" },
            });

            // Decrement stock + record StockMovement if not already decremented
            for (const item of paymentRecord.order.items) {
              if (item.variantId) {
                const dec = await tx.productVariant.updateMany({
                  where: { id: item.variantId, stock: { gte: item.quantity } },
                  data: { stock: { decrement: item.quantity } },
                });
                if (dec.count > 0) {
                  await tx.stockMovement.create({
                    data: {
                      variantId: item.variantId,
                      change: -item.quantity,
                      reason: `Webhook payment for order #${paymentRecord.order.orderNumber}`,
                      orderId: paymentRecord.orderId,
                    },
                  });
                }
              }
            }
          });
          await sendOrderConfirmedNotification(paymentRecord.orderId).catch(() => {});
        } else if (paymentRecord && gatewayPaymentId && !paymentRecord.razorpayPaymentId) {
          await db.payment.update({
            where: { id: paymentRecord.id },
            data: {
              razorpayPaymentId: gatewayPaymentId,
              gatewayPaymentId: paymentRecord.gatewayPaymentId || gatewayPaymentId,
            },
          });
        }
      }
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("[Razorpay Webhook] Error:", error);
    return NextResponse.json(
      { error: "Invalid webhook payload" },
      { status: 400 }
    );
  }
}
