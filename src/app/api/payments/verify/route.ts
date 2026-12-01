import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { paymentProvider } from "@/lib/providers/payment";
import { sendOrderConfirmedNotification } from "@/lib/notifications";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { orderId, razorpay_order_id, razorpay_payment_id, razorpay_signature } = body;

    if (!orderId) {
      return NextResponse.json({ error: "Order ID is required" }, { status: 400 });
    }

    const order = await db.order.findUnique({
      where: { id: orderId },
      include: {
        payment: true,
        items: true,
        user: true,
      },
    });

    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    // If order is already completed
    if (order.payment?.status === "COMPLETED") {
      return NextResponse.json({ success: true, orderNumber: order.orderNumber });
    }

    // Verify signature
    const isValid = paymentProvider.verifyPayment({
      razorpay_order_id: razorpay_order_id || order.payment?.gatewayOrderId || "",
      razorpay_payment_id: razorpay_payment_id || `pay_mock_${Date.now()}`,
      razorpay_signature: razorpay_signature || "mock_signature",
    });

    if (!isValid) {
      await db.payment.update({
        where: { orderId: order.id },
        data: { status: "FAILED" },
      }).catch(() => {});
      return NextResponse.json({ error: "Payment verification failed" }, { status: 400 });
    }

    // 1. Update Payment Record
    await db.payment.update({
      where: { orderId: order.id },
      data: {
        status: "COMPLETED",
        gatewayPaymentId: razorpay_payment_id,
        razorpayPaymentId: razorpay_payment_id,
        razorpayOrderId: razorpay_order_id,
        razorpaySignature: razorpay_signature,
      },
    });

    // 2. Update Order Status
    await db.order.update({
      where: { id: order.id },
      data: { status: "PLACED" },
    });

    // 3. Reduce Product Stock (Only after payment success)
    for (const item of order.items) {
      if (item.variantId) {
        await db.productVariant.update({
          where: { id: item.variantId },
          data: { stock: { decrement: item.quantity } },
        }).catch((err) => console.error(`[Stock Decrement] Failed for variant ${item.variantId}:`, err));
      }
    }

    // 4. Clear persisted cart & mark recovered
    if (order.userId) {
      await db.cart.updateMany({
        where: { userId: order.userId },
        data: { itemsJson: "[]", recoveredAt: new Date() },
      }).catch(() => {});
    }

    // 5. Send Order Confirmation Notifications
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

