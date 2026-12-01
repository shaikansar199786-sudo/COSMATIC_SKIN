import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireAdmin, logAdminActivity } from "@/lib/admin/guard";
import { formatISTDate } from "@/lib/admin/dateRange";
import { getInfluencerCodeStatus } from "@/lib/influencers";

export async function GET(
  req: Request,
  { params }: { params: { id: string } }
) {
  const guard = await requireAdmin(req, { allowedRoles: ["ADMIN"] });
  if (!guard.authorized) return guard.response;

  try {
    const influencer = await db.influencer.findUnique({
      where: { id: params.id },
      include: {
        user: { select: { id: true, name: true, phone: true, email: true } },
        codes: {
          orderBy: { createdAt: "desc" },
          include: {
            clicks: { select: { id: true, createdAt: true } },
            orders: {
              where: { order: { isTest: false } },
              include: {
                order: {
                  select: {
                    id: true,
                    orderNumber: true,
                    status: true,
                    total: true,
                    deliveredAt: true,
                    createdAt: true,
                    address: { select: { city: true } },
                  },
                },
              },
              orderBy: { createdAt: "desc" },
            },
          },
        },
        payouts: {
          orderBy: { createdAt: "desc" },
        },
      },
    });

    if (!influencer) {
      return NextResponse.json({ success: false, error: "Influencer not found" }, { status: 404 });
    }

    const now = new Date();
    const codes = influencer.codes.map((c) => {
      const validOrders = c.orders.filter((o) => o.status !== "CANCELLED");
      const waitingCommission = validOrders
        .filter((o) => o.status === "PENDING")
        .reduce((s, o) => s + o.commissionAmount, 0);
      const readyCommission = validOrders
        .filter((o) => o.status === "APPROVED")
        .reduce((s, o) => s + o.commissionAmount, 0);
      const paidCommission = validOrders
        .filter((o) => o.status === "PAID")
        .reduce((s, o) => s + o.commissionAmount, 0);
      const sales = validOrders.reduce((s, o) => s + o.orderAmount, 0);

      return {
        id: c.id,
        name: c.name,
        code: c.code,
        slug: c.slug,
        status: getInfluencerCodeStatus(c, now),
        customerDiscountType: c.customerDiscountType,
        customerDiscountValue: c.customerDiscountValue,
        commissionType: c.commissionType,
        commissionValue: c.commissionValue,
        startsAt: c.startsAt.toISOString(),
        endsAt: c.endsAt.toISOString(),
        isPaused: c.isPaused,
        minOrder: c.minOrder,
        usageLimit: c.usageLimit,
        usedCount: c.usedCount,
        clicksCount: c.clicks.length,
        ordersCount: validOrders.length,
        totalOrdersCount: c.orders.length,
        sales,
        waitingCommission,
        readyCommission,
        paidCommission,
      };
    });

    const allOrders = influencer.codes.flatMap((c) =>
      c.orders.map((o) => ({
        id: o.id,
        orderId: o.orderId,
        orderNumber: o.order.orderNumber,
        orderStatus: o.order.status,
        city: o.order.address?.city || "-",
        code: c.code,
        codeName: c.name,
        orderAmount: o.orderAmount,
        commissionBaseAmount: o.commissionBaseAmount,
        commissionAmount: o.commissionAmount,
        commissionStatus: o.status,
        createdAt: o.createdAt.toISOString(),
      }))
    );

    const totals = codes.reduce(
      (acc, c) => ({
        clicks: acc.clicks + c.clicksCount,
        orders: acc.orders + c.ordersCount,
        sales: acc.sales + c.sales,
        waitingCommission: acc.waitingCommission + c.waitingCommission,
        readyCommission: acc.readyCommission + c.readyCommission,
        paidCommission: acc.paidCommission + c.paidCommission,
      }),
      {
        clicks: 0,
        orders: 0,
        sales: 0,
        waitingCommission: 0,
        readyCommission: 0,
        paidCommission: 0,
      }
    );

    // Build 14-day daily chart
    const dailyMap = new Map<string, { date: string; clicks: number; orders: number; sales: number }>();
    for (let i = 13; i >= 0; i--) {
      const d = new Date(Date.now() - i * 86400000);
      const label = formatISTDate(d);
      dailyMap.set(label, { date: label, clicks: 0, orders: 0, sales: 0 });
    }
    for (const c of influencer.codes) {
      for (const cl of c.clicks) {
        const label = formatISTDate(cl.createdAt);
        const row = dailyMap.get(label);
        if (row) row.clicks += 1;
      }
      for (const ord of c.orders) {
        if (ord.status === "CANCELLED") continue;
        const label = formatISTDate(ord.createdAt);
        const row = dailyMap.get(label);
        if (row) {
          row.orders += 1;
          row.sales += ord.orderAmount;
        }
      }
    }

    return NextResponse.json({
      success: true,
      influencer: {
        id: influencer.id,
        userId: influencer.userId,
        name: influencer.user.name || "Creator",
        phone: influencer.user.phone || "-",
        email: influencer.user.email,
        isActive: influencer.isActive,
        notes: influencer.notes,
        createdAt: influencer.createdAt.toISOString(),
      },
      codes,
      totals,
      orders: allOrders.sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
      payouts: influencer.payouts.map((p) => ({
        ...p,
        createdAt: p.createdAt.toISOString(),
      })),
      dailyChart: Array.from(dailyMap.values()),
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Failed to load influencer details" },
      { status: 500 }
    );
  }
}

export async function PATCH(
  req: Request,
  { params }: { params: { id: string } }
) {
  const guard = await requireAdmin(req, { allowedRoles: ["ADMIN"] });
  if (!guard.authorized) return guard.response;

  try {
    const body = await req.json();
    const parsed = z
      .object({
        isActive: z.boolean().optional(),
        notes: z.string().max(500).nullable().optional(),
      })
      .safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ success: false, error: "Invalid update" }, { status: 400 });
    }

    const updated = await db.influencer.update({
      where: { id: params.id },
      data: parsed.data,
    });

    await logAdminActivity({
      adminId: guard.user.id,
      action: "UPDATE_INFLUENCER",
      targetType: "INFLUENCER",
      targetId: params.id,
      details: parsed.data,
    });

    return NextResponse.json({ success: true, influencer: updated });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Failed to update influencer" },
      { status: 500 }
    );
  }
}

