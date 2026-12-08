import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { db } from "@/lib/db";
import { verifySessionToken } from "@/lib/auth/session";
import { OrderStatus, PaymentStatus } from "@/generated/client2";
import { paymentProvider } from "@/lib/providers/payment";
import { RazorpayPaymentProvider } from "@/lib/providers/payment/razorpay";
import { sendOrderConfirmedNotification } from "@/lib/notifications";
import { createUserNotification } from "@/lib/notifications/inApp";
import { getPrimaryPayment } from "@/lib/payments/helpers";
import { debitWalletInTx } from "@/lib/wallet/ledger";
import { rupeesToPaise } from "@/lib/payments/currency";
import { syncInfluencerOrderOnStatusChange } from "@/lib/influencers/attribution";

export async function POST(request: Request) {
  try {
    const cookieStore = cookies();
    const token = cookieStore.get("ozelis_session")?.value;
    const session = token ? verifySessionToken(token) : null;
    if (!session?.userId) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    }

    const body = await request.json();
    const { orderId, razorpay_order_id, razorpay_payment_id, razorpay_signature } = body;

    if (!orderId) {
      return NextResponse.json({ error: "Order ID is required" }, { status: 400 });
    }

    const order = await db.order.findUnique({
      where: { id: orderId },
      include: {
        payments: true,
        items: true,
        user: true,
      },
    });

    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    if (order.userId !== session.userId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const primaryPayment = getPrimaryPayment(order.payments);
    const pendingWalletPayment = order.payments.find(
      (p) =>
        (p.method === "WALLET" || p.gateway === "WALLET") &&
        p.status === PaymentStatus.PENDING
    );

    // If order is already completed
    if (primaryPayment?.status === "COMPLETED") {
      return NextResponse.json({ success: true, orderNumber: order.orderNumber });
    }

    // Enforce exact Razorpay order ID match when not in MOCK mode
    if (
      primaryPayment?.gateway &&
      primaryPayment.gateway !== "MOCK" &&
      primaryPayment.gatewayOrderId &&
      razorpay_order_id !== primaryPayment.gatewayOrderId
    ) {
      return NextResponse.json({ error: "Order ID mismatch during payment verification" }, { status: 400 });
    }

    // Verify signature
    const isValid = paymentProvider.verifyPayment({
      razorpay_order_id: primaryPayment?.gatewayOrderId || razorpay_order_id || "",
      razorpay_payment_id: razorpay_payment_id || "",
      razorpay_signature: razorpay_signature || "",
    });

    if (!isValid) {
      if (primaryPayment) {
        await db.payment.update({
          where: { id: primaryPayment.id },
          data: { status: "FAILED" },
        }).catch(() => {});
      }
      return NextResponse.json({ error: "Payment verification failed" }, { status: 400 });
    }

    try {
      await db.$transaction(async (tx) => {
        // 1. If part-wallet order, atomically claim PENDING wallet payment before debiting
        if (pendingWalletPayment && pendingWalletPayment.amount > 0) {
          const claimedWallet = await tx.payment.updateMany({
            where: {
              id: pendingWalletPayment.id,
              status: PaymentStatus.PENDING,
            },
            data: { status: PaymentStatus.COMPLETED },
          });
          if (claimedWallet.count > 0) {
            await debitWalletInTx(tx, {
              userId: order.userId,
              amount: pendingWalletPayment.amount,
              reason: "ORDER_PAYMENT",
              orderId: order.id,
              note: `Part-wallet payment for order #${order.orderNumber}`,
              createdBy: "CUSTOMER",
            });
          }
        }

        // 2. Atomically claim PENDING Online Payment Record (saving pay_... ID)
        if (primaryPayment) {
          const claimed = await tx.payment.updateMany({
            where: { id: primaryPayment.id, status: PaymentStatus.PENDING },
            data: {
              status: PaymentStatus.COMPLETED,
              gatewayPaymentId: razorpay_payment_id,
              razorpayPaymentId: razorpay_payment_id,
              razorpayOrderId: primaryPayment.gatewayOrderId || razorpay_order_id,
              razorpaySignature: razorpay_signature,
            },
          });
          if (claimed.count === 0) {
            return;
          }
        }

        // 3. Update Order Status
        await tx.order.update({
          where: { id: order.id },
          data: { status: OrderStatus.PLACED },
        });

        // 4. Decrement Product Stock + StockMovement
        for (const item of order.items) {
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
                  reason: `Prepaid order #${order.orderNumber}`,
                  orderId: order.id,
                },
              });
            }
          }
        }
      });
    } catch (txErr: any) {
      // Wallet balance changed concurrently while Razorpay modal was open:
      // Auto-refund the captured Razorpay payment and cancel the order so it is never paid but unfunded.
      if (txErr?.message === "Insufficient wallet balance.") {
        const isMockPay =
          !primaryPayment ||
          primaryPayment.gateway === "MOCK" ||
          !razorpay_payment_id ||
          String(razorpay_payment_id).startsWith("pay_mock_");

        let autoRefundId: string | null = null;
        let autoRefundStatus: "PENDING" | "PROCESSED" | "FAILED" = "PROCESSED";
        let failureReason: string | null = null;

        if (!isMockPay && primaryPayment && razorpay_payment_id) {
          try {
            const razorpay = new RazorpayPaymentProvider();
            const rzpRefund = await razorpay.createRefund({
              paymentId: razorpay_payment_id,
              amountPaise: rupeesToPaise(primaryPayment.amount),
              speed: "normal",
              receipt: order.orderNumber,
              notes: { orderId: order.id, reason: "Wallet balance insufficient at verify" },
            });
            autoRefundId = rzpRefund.id;
            autoRefundStatus =
              rzpRefund.status === "processed" ? "PROCESSED" : "PENDING";
          } catch (refErr: any) {
            autoRefundStatus = "FAILED";
            failureReason =
              refErr?.message || "Automatic Razorpay refund failed.";
          }
        }

        await db.$transaction(async (tx) => {
          if (primaryPayment) {
            await tx.payment.update({
              where: { id: primaryPayment.id },
              data: {
                status:
                  autoRefundStatus === "PROCESSED"
                    ? PaymentStatus.REFUNDED
                    : PaymentStatus.COMPLETED,
                gatewayPaymentId: razorpay_payment_id,
                razorpayPaymentId: razorpay_payment_id,
                razorpayOrderId: razorpay_order_id,
                razorpaySignature: razorpay_signature,
              },
            });
            await tx.refund.create({
              data: {
                orderId: order.id,
                paymentId: primaryPayment.id,
                razorpayRefundId: autoRefundId,
                activeOrderId: autoRefundStatus === "FAILED" ? null : order.id,
                destination: "ORIGINAL",
                amount: primaryPayment.amount,
                status: autoRefundStatus,
                speedRequested: "normal",
                reason: "Wallet balance insufficient when online payment completed",
                failureReason,
                createdBy: "SYSTEM",
                ...(autoRefundStatus === "PROCESSED"
                  ? { processedAt: new Date() }
                  : {}),
              },
            });
          }

          if (pendingWalletPayment) {
            await tx.payment.update({
              where: { id: pendingWalletPayment.id },
              data: { status: PaymentStatus.FAILED },
            });
          }

          await tx.order.update({
            where: { id: order.id },
            data: {
              status: OrderStatus.CANCELLED,
              cancelledAt: new Date(),
              cancelReason:
                "Wallet balance changed before payment completed; online payment automatically refunded.",
              cancelledBy: "SYSTEM",
              refundStatus: autoRefundStatus,
            },
          });

          if (order.couponId) {
            await tx.coupon.updateMany({
              where: { id: order.couponId, usedCount: { gt: 0 } },
              data: { usedCount: { decrement: 1 } },
            });
          }
        });

        await syncInfluencerOrderOnStatusChange({
          orderId: order.id,
          newStatus: OrderStatus.CANCELLED,
        });

        await createUserNotification({
          userId: order.userId,
          title: `Order #${order.orderNumber} cancelled & refunded`,
          body: "Your wallet balance changed while paying. Your online payment has been automatically refunded.",
          link: `/account/orders/${order.id}`,
          email: order.user?.email,
        }).catch(() => {});

        return NextResponse.json(
          {
            error:
              "Your wallet balance changed while paying. Your online payment has been automatically refunded and this order was cancelled.",
          },
          { status: 409 }
        );
      }

      throw txErr;
    }

    // Clear persisted cart & mark recovered
    if (order.userId) {
      await db.cart.updateMany({
        where: { userId: order.userId },
        data: { itemsJson: "[]", recoveredAt: new Date() },
      }).catch(() => {});
    }

    // Send Order Confirmation Notifications
    await sendOrderConfirmedNotification(order.id);

    return NextResponse.json({
      success: true,
      orderNumber: order.orderNumber,
    });
  } catch (error: any) {
    console.error("[Payments Verify] Error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to verify payment" },
      { status: 500 }
    );
  }
}
