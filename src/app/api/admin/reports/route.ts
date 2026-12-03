import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/admin/guard";

export async function GET(req: Request) {
  const guard = await requireAdmin(req);
  if (!guard.authorized) return guard.response;

  try {
    const url = new URL(req.url);
    const tab = url.searchParams.get("tab") || "sales";

    const [orders, payments, users, logins, refunds] = await Promise.all([
      db.order.findMany({
        where: { isTest: false },
        select: {
          id: true,
          status: true,
          paymentMode: true,
          total: true,
          createdAt: true,
          address: { select: { city: true } },
          items: { select: { quantity: true, price: true } },
        },
        orderBy: { createdAt: "desc" },
      }),
      db.payment.findMany({
        where: { order: { isTest: false } },
        select: {
          id: true,
          amount: true,
          status: true,
          gateway: true,
          createdAt: true,
        },
        orderBy: { createdAt: "desc" },
      }),
      db.user.findMany({
        select: { id: true, createdAt: true, phone: true, email: true },
        orderBy: { createdAt: "desc" },
      }),
      db.loginHistory.findMany({
        select: { id: true, loggedInAt: true, ip: true },
        orderBy: { loggedInAt: "desc" },
        take: 50,
      }),
      db.refund.findMany({
        where: { order: { isTest: false } },
        select: {
          id: true,
          amount: true,
          destination: true,
          status: true,
          razorpayRefundId: true,
          speedRequested: true,
          speedProcessed: true,
          createdAt: true,
          processedAt: true,
          order: { select: { orderNumber: true } },
        },
        orderBy: { createdAt: "desc" },
      }),
    ]);

    return NextResponse.json({
      success: true,
      orders,
      payments,
      users,
      logins,
      refunds,
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
