import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { db } from "@/lib/db";
import { verifySessionToken } from "@/lib/auth/session";
import { getPrimaryPayment } from "@/lib/payments/helpers";
import { getPublishedSiteSettings } from "@/lib/cms/queries";

export async function GET(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const cookieStore = cookies();
    const token = cookieStore.get("ozelis_session")?.value;

    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const payload = verifySessionToken(token);
    if (!payload?.userId) {
      return NextResponse.json({ error: "Invalid session" }, { status: 401 });
    }

    const orderIdOrNumber = params.id;

    // Filter strictly by the logged-in session user's ID
    const order = await db.order.findFirst({
      where: {
        userId: payload.userId,
        OR: [
          { id: orderIdOrNumber },
          { orderNumber: orderIdOrNumber },
        ],
      },
      include: {
        address: true,
        payments: true,
        refunds: {
          orderBy: { createdAt: "desc" },
        },
        shipment: true,
        coupon: true,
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
        timeline: {
          orderBy: { at: "asc" },
        },
      },
    });

    // Return 404 if order does not exist or belongs to another user
    if (!order) {
      return NextResponse.json(
        { error: "Order not found or access denied." },
        { status: 404 }
      );
    }

    const siteSettings = await getPublishedSiteSettings().catch(() => null);

    return NextResponse.json({
      order: {
        ...order,
        payment: getPrimaryPayment(order.payments),
        walletTermsText:
          siteSettings?.walletTermsText ||
          "Store credit is valid for future OZELIS orders only and cannot be withdrawn to bank/UPI.",
      },
    });
  } catch (error) {
    console.error("Customer order detail GET error:", error);
    return NextResponse.json(
      { error: "Failed to fetch order details." },
      { status: 500 }
    );
  }
}

