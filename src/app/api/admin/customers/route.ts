import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin/guard";
import { getDateRange } from "@/lib/admin/dateRange";
import { db } from "@/lib/db";

export async function GET(req: Request) {
  const guard = await requireAdmin(req);
  if (!guard.authorized) return guard.response;

  try {
    const url = new URL(req.url);
    const preset = url.searchParams.get("preset");
    const startDate = url.searchParams.get("startDate");
    const endDate = url.searchParams.get("endDate");
    const skinType = url.searchParams.get("skinType");
    const orderStatus = url.searchParams.get("orderStatus"); // "ALL" | "ORDERED" | "NEVER_ORDERED"
    const q = url.searchParams.get("q")?.trim();

    const todayRange = getDateRange("today");
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

    // Compute overall summary metrics
    const [totalRegistered, newToday, loggedInTodayCount, active7Days] = await Promise.all([
      db.user.count(),
      db.user.count({
        where: {
          createdAt: {
            gte: todayRange.start,
            lte: todayRange.end,
          },
        },
      }),
      db.loginHistory
        .groupBy({
          by: ["userId"],
          where: {
            loggedInAt: {
              gte: todayRange.start,
              lte: todayRange.end,
            },
          },
        })
        .then((res) => res.length),
      db.user.count({
        where: {
          lastLoginAt: {
            gte: sevenDaysAgo,
          },
        },
      }),
    ]);

    // Build filter conditions
    const where: any = {};

    if (preset && preset !== "ALL") {
      const range = getDateRange(preset, startDate, endDate);
      where.createdAt = {
        gte: range.start,
        lte: range.end,
      };
    }

    if (skinType && skinType !== "ALL") {
      where.skinType = skinType;
    }

    if (orderStatus === "ORDERED") {
      where.orders = { some: {} };
    } else if (orderStatus === "NEVER_ORDERED") {
      where.orders = { none: {} };
    }

    if (q) {
      where.OR = [
        { name: { contains: q, mode: "insensitive" } },
        { email: { contains: q, mode: "insensitive" } },
        { phone: { contains: q } },
      ];
    }

    const users = await db.user.findMany({
      where,
      include: {
        orders: {
          select: {
            id: true,
            total: true,
            status: true,
          },
        },
        _count: {
          select: {
            orders: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    const customers = users.map((u) => {
      const validOrders = u.orders.filter(
        (o) => o.status !== "CANCELLED" && o.status !== "RTO"
      );
      const totalSpent = validOrders.reduce((sum, o) => sum + o.total, 0);

      return {
        id: u.id,
        name: u.name || "Customer",
        email: u.email?.startsWith("guest_") ? "" : u.email,
        phone: u.phone || "-",
        gender: u.gender || "-",
        dob: u.dob || "-",
        skinType: u.skinType || "Unspecified",
        role: "CUSTOMER",
        isBlocked: u.isBlocked,
        totalOrders: u._count.orders,
        totalSpent,
        lastLoginAt: u.lastLoginAt,
        createdAt: u.createdAt,
      };
    });

    return NextResponse.json({
      customers,
      metrics: {
        totalRegistered,
        newToday,
        loggedInToday: loggedInTodayCount,
        active7Days,
      },
    });
  } catch (error) {
    console.error("Admin customers GET error:", error);
    return NextResponse.json({ error: "Failed to fetch customers." }, { status: 500 });
  }
}
