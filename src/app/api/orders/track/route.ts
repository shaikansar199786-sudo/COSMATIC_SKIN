import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const orderNumber = searchParams.get("orderNumber")?.trim() || searchParams.get("id")?.trim();
    const phone = searchParams.get("phone")?.trim();

    if (!orderNumber || !phone) {
      return NextResponse.json(
        { error: "Please enter both Order ID and registered Mobile Number" },
        { status: 400 }
      );
    }

    // Clean phone number (require 10 digits to prevent substring IDOR)
    const cleanPhone = phone.replace(/\D/g, "").slice(-10);
    if (cleanPhone.length !== 10) {
      return NextResponse.json(
        { error: "Please enter a valid 10-digit Mobile Number" },
        { status: 400 }
      );
    }

    const order = await db.order.findFirst({
      where: {
        orderNumber: {
          equals: orderNumber,
          mode: "insensitive",
        },
        OR: [
          { address: { phone: { contains: cleanPhone } } },
          { user: { phone: { contains: cleanPhone } } },
        ],
      },
      include: {
        address: true,
        items: {
          include: {
            variant: {
              include: {
                product: {
                  include: {
                    images: true,
                  },
                },
              },
            },
          },
        },
        payments: true,
        shipment: true,
      },
    });

    if (!order) {
      return NextResponse.json(
        { error: "No matching order found. Please verify your Order ID and Mobile number." },
        { status: 404 }
      );
    }

    // Calculate delivery date (4 days from created date)
    const deliveryDate = new Date(order.createdAt);
    deliveryDate.setDate(deliveryDate.getDate() + 4);

    return NextResponse.json({
      success: true,
      order: {
        id: order.id,
        orderNumber: order.orderNumber,
        status: order.status,
        paymentMode: order.paymentMode,
        subtotal: order.subtotal,
        discount: order.discount,
        total: order.total,
        createdAt: order.createdAt,
        estimatedDelivery: deliveryDate.toLocaleDateString("en-IN", {
          weekday: "short",
          month: "short",
          day: "numeric",
        }),
        address: {
          fullName: order.address.fullName,
          city: order.address.city,
          state: order.address.state,
          postalCode: order.address.postalCode,
        },
        shipment: order.shipment,
        items: order.items.map((item) => ({
          name: item.variant.product.name,
          quantity: item.quantity,
          price: item.price,
          image: item.variant.product.images[0]?.url || "/images/products/ozelis-face-wash.webp",
          size: item.variant.size,
        })),
      },
    });
  } catch (error) {
    console.error("Track order error:", error);
    return NextResponse.json(
      { error: "Unable to retrieve order tracking info" },
      { status: 500 }
    );
  }
}

