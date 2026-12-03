import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { paymentProvider } from "@/lib/providers/payment";
import { sendOrderConfirmedNotification } from "@/lib/notifications";

export async function POST(request: Request) {
  try {
    const rawBody = await request.text();
    const signature = request.headers.get("x-razorpay-signature") || "";

    // 1. Verify Webhook Signature
    const isValid = paymentProvider.verifyWebhookSignature(rawBody, signature);
    if (!isValid) {
      return NextResponse.json({ error: "Invalid webhook signature" }, { status: 400 });
    }

    const event = JSON.parse(rawBody);
    const eventName = event.event || "unknown";

    const paymentEntity = event.payload?.payment?.entity;
    const gatewayOrderId = paymentEntity?.order_id || event.payload?.order?.entity?.id;
    const gatewayPaymentId = paymentEntity?.id;
    const paymentId = gatewayPaymentId || gatewayOrderId || `evt_${Date.now()}`;

    // 2. Webhook Idempotency: Ignore duplicate events
    const existingEvent = await db.paymentEvent.findFirst({
      where: { eventName, paymentId },
    });

    if (existingEvent) {
      return NextResponse.json({ status: "ignored_duplicate" });
    }

    // 3. Record Event Log
    await db.paymentEvent.create({
      data: {
        eventName,
        paymentId,
        payload: event,
      },
    });

    // 4. Handle Successful Payment Events
    if (eventName === "payment.captured" || eventName === "order.paid") {
      if (gatewayOrderId) {
        const paymentRecord = await db.payment.findFirst({
          where: {
            OR: [
              { gatewayOrderId },
              { razorpayOrderId: gatewayOrderId },
            ],
          },
          include: {
            order: {
              include: { items: true },
            },
          },
        });

        if (paymentRecord && paymentRecord.status !== "COMPLETED") {
          // Update Payment (ensure razorpayPaymentId is always saved for refunds)
          await db.payment.update({
            where: { id: paymentRecord.id },
            data: {
              status: "COMPLETED",
              gatewayPaymentId: gatewayPaymentId || paymentRecord.gatewayPaymentId,
              razorpayPaymentId: gatewayPaymentId || paymentRecord.razorpayPaymentId,
              razorpayOrderId: gatewayOrderId || paymentRecord.razorpayOrderId,
              rawPayload: event,
            },
          });

          // Update Order
          await db.order.update({
            where: { id: paymentRecord.orderId },
            data: { status: "PLACED" },
          });

          // Decrement Stock
          for (const item of paymentRecord.order.items) {
            if (item.variantId) {
              await db.productVariant.update({
                where: { id: item.variantId },
                data: { stock: { decrement: item.quantity } },
              }).catch(() => {});
            }
          }

          // Trigger Notifications
          await sendOrderConfirmedNotification(paymentRecord.orderId);
        }
      }
    }

    return NextResponse.json({ status: "success" });
  } catch (error: any) {
    console.error("[Payments Webhook] Error:", error);
    return NextResponse.json(
      { error: error.message || "Webhook processing error" },
      { status: 500 }
    );
  }
}
