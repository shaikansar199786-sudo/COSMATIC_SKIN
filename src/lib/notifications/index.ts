import { db } from "@/lib/db";
import { smsProvider } from "@/lib/providers/sms";
import { emailProvider } from "@/lib/providers/email";
import { whatsappProvider } from "@/lib/providers/whatsapp";

export async function sendOrderConfirmedNotification(orderId: string) {
  try {
    const order = await db.order.findUnique({
      where: { id: orderId },
      include: {
        user: true,
        address: true,
        items: {
          include: {
            variant: {
              include: { product: true },
            },
          },
        },
      },
    });

    if (!order || !order.user) return;

    const customerName = order.user.name || order.address?.fullName || "Valued Customer";
    const phone = order.user.phone || order.address?.phone || "";
    const email = order.user.email?.startsWith("guest_") ? "" : order.user.email;
    const itemsSummary = order.items
      .map((i) => `${i.variant?.product?.name || "Skincare Product"} (x${i.quantity})`)
      .join(", ");

    // 1. Send SMS
    if (phone) {
      const smsMessage = `Dear ${customerName}, your OZELIS order #${order.orderNumber} for Rs. ${order.total} is confirmed! We are carefully preparing your botanical ritual.`;
      await smsProvider.sendSms({
        to: phone,
        message: smsMessage,
      });
    }

    // 2. Send WhatsApp
    if (phone) {
      const waMessage = `✨ *OZELIS Order Confirmed!* ✨\n\nDear ${customerName},\nThank you for choosing OZELIS.\n\n*Order #:* ${order.orderNumber}\n*Total:* Rs. ${order.total}\n*Items:* ${itemsSummary}\n\nTrack your order anytime: https://ozelis.in/track-order?orderId=${order.id}`;
      await whatsappProvider.sendMessage({
        to: phone,
        message: waMessage,
      });
    }

    // 3. Send Email
    if (email) {
      const emailHtml = `
        <div style="font-family: Georgia, serif; max-width: 600px; margin: 0 auto; color: #111; padding: 24px; border: 1px solid #C9A24B;">
          <div style="text-align: center; border-bottom: 2px solid #C9A24B; padding-bottom: 16px;">
            <h1 style="color: #0F2A1D; letter-spacing: 4px; margin: 0;">OZELIS</h1>
            <p style="font-size: 12px; text-transform: uppercase; letter-spacing: 2px; color: #C9A24B; margin: 4px 0 0;">Botanical Luxury Rituals</p>
          </div>
          <div style="padding: 24px 0;">
            <h2 style="color: #0F2A1D; font-size: 20px;">Order Confirmed: #${order.orderNumber}</h2>
            <p>Dear ${customerName},</p>
            <p>Thank you for your order. We are carefully preparing your formulations for dispatch.</p>
            <div style="background: #FDFBF7; padding: 16px; border: 1px solid #ECE6DA; margin: 20px 0;">
              <h3 style="margin-top: 0; color: #0F2A1D; font-size: 14px; text-transform: uppercase; letter-spacing: 1px;">Order Summary</h3>
              <ul style="padding-left: 20px;">
                ${order.items.map((i) => `<li>${i.variant?.product?.name || "Product"} × ${i.quantity} — Rs. ${i.price * i.quantity}</li>`).join("")}
              </ul>
              <hr style="border: none; border-top: 1px solid #ECE6DA; margin: 12px 0;" />
              <p style="margin: 0; font-size: 16px; font-weight: bold; color: #0F2A1D;">Total Paid: Rs. ${order.total}</p>
            </div>
            <p style="font-size: 14px; color: #555;">Delivery to: ${order.address?.street}, ${order.address?.city}, ${order.address?.postalCode}</p>
          </div>
          <div style="text-align: center; border-top: 1px solid #ECE6DA; padding-top: 16px; font-size: 12px; color: #888;">
            <p>Need assistance? Contact our concierge at care@ozelis.in or WhatsApp +91 9999999999</p>
          </div>
        </div>
      `;

      await emailProvider.sendEmail({
        to: email,
        subject: `Your OZELIS Order #${order.orderNumber} is Confirmed`,
        html: emailHtml,
      });
    }
  } catch (err) {
    console.error("[Notifications] sendOrderConfirmedNotification error:", err);
  }
}

export async function sendOrderShippedNotification(orderId: string, awb: string, courier: string) {
  try {
    const order = await db.order.findUnique({
      where: { id: orderId },
      include: { user: true, address: true },
    });
    if (!order) return;

    const name = order.user?.name || order.address?.fullName || "Valued Customer";
    const phone = order.user?.phone || order.address?.phone || "";
    const email = order.user?.email?.startsWith("guest_") ? "" : order.user?.email;

    const msg = `Dear ${name}, your OZELIS order #${order.orderNumber} has been dispatched via ${courier} (AWB: ${awb}). Track: https://ozelis.in/track-order?orderId=${order.id}`;

    if (phone) {
      await smsProvider.sendSms({ to: phone, message: msg });
      await whatsappProvider.sendMessage({ to: phone, message: msg });
    }
    if (email) {
      await emailProvider.sendEmail({
        to: email,
        subject: `Your OZELIS Order #${order.orderNumber} Has Shipped`,
        html: `<p>${msg}</p>`,
      });
    }
  } catch (err) {
    console.error("[Notifications] sendOrderShippedNotification error:", err);
  }
}

export async function sendOutForDeliveryNotification(orderId: string) {
  try {
    const order = await db.order.findUnique({
      where: { id: orderId },
      include: { user: true, address: true },
    });
    if (!order) return;
    const phone = order.user?.phone || order.address?.phone || "";
    if (phone) {
      const msg = `Dear Customer, your OZELIS order #${order.orderNumber} is OUT FOR DELIVERY today! Please be available with our delivery executive.`;
      await smsProvider.sendSms({ to: phone, message: msg });
      await whatsappProvider.sendMessage({ to: phone, message: msg });
    }
  } catch (err) {
    console.error("[Notifications] sendOutForDeliveryNotification error:", err);
  }
}

export async function sendDeliveredNotification(orderId: string) {
  try {
    const order = await db.order.findUnique({
      where: { id: orderId },
      include: { user: true, address: true },
    });
    if (!order) return;
    const phone = order.user?.phone || order.address?.phone || "";
    if (phone) {
      const msg = `Dear Customer, your OZELIS ritual (Order #${order.orderNumber}) has been delivered! We hope you cherish your skincare routine.`;
      await smsProvider.sendSms({ to: phone, message: msg });
      await whatsappProvider.sendMessage({ to: phone, message: msg });
    }
  } catch (err) {
    console.error("[Notifications] sendDeliveredNotification error:", err);
  }
}

export async function sendOrderCancelledNotification(orderId: string, reason?: string) {
  try {
    const order = await db.order.findUnique({
      where: { id: orderId },
      include: { user: true, address: true },
    });
    if (!order) return;
    const name = order.user?.name || order.address?.fullName || "Valued Customer";
    const phone = order.user?.phone || order.address?.phone || "";
    const email = order.user?.email?.startsWith("guest_") ? "" : order.user?.email;

    const msg = `Dear ${name}, your OZELIS order #${order.orderNumber} has been successfully cancelled.${reason ? ` Reason: ${reason}.` : ""} If prepaid, your refund will be processed within 3-5 business days.`;
    if (phone) {
      await smsProvider.sendSms({ to: phone, message: msg });
      await whatsappProvider.sendMessage({ to: phone, message: msg });
    }
    if (email) {
      await emailProvider.sendEmail({
        to: email,
        subject: `Your OZELIS Order #${order.orderNumber} Has Been Cancelled`,
        html: `<p>${msg}</p>`,
      });
    }
  } catch (err) {
    console.error("[Notifications] sendOrderCancelledNotification error:", err);
  }
}

export async function sendAbandonedCartReminder(cartId: string, reminderNumber: 1 | 2) {
  try {
    const cart = await db.cart.findUnique({
      where: { id: cartId },
      include: { user: true },
    });
    if (!cart || !cart.user || !cart.user.phone) return;

    const name = cart.user.name || "there";
    const discountOffer = reminderNumber === 2 ? " Use code WELCOME50 for Rs. 50 off." : "";
    const msg = `Hello ${name} ✨ You left botanical favorites in your OZELIS bag! Complete your routine today before formulation stock sells out.${discountOffer} Resume here: https://ozelis.in/bag`;

    await whatsappProvider.sendMessage({ to: cart.user.phone, message: msg });
    if (cart.user.email && !cart.user.email.startsWith("guest_")) {
      await emailProvider.sendEmail({
        to: cart.user.email,
        subject: reminderNumber === 1 ? "Did you leave something behind?" : "Your OZELIS ritual awaits + special offer",
        html: `<p>${msg}</p>`,
      });
    }
  } catch (err) {
    console.error("[Notifications] sendAbandonedCartReminder error:", err);
  }
}

