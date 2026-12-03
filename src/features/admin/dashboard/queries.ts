import { db } from "@/lib/db";
import { getDateRange, formatISTDate, formatISTDateTime } from "@/lib/admin/dateRange";
import { getStorePricingSettings } from "@/lib/pricing-server";

export interface AttentionCounts {
  ordersToPack: number;
  packedNoTracking: number;
  codPendingConfirm: number;
  failedOrAbandonedPayments: number;
  returnRtoRequests: number;
  outOfStockProducts: number;
  newMessages: number;
  failedRefunds: number;
  pendingOriginalRefundsOver7Days: number;
  autoWalletInsufficientCancelled: number;
}

const VALID_EXCLUDED_STATUSES = ["CANCELLED", "RTO", "RETURNED"] as const;

export const STATUS_DISPLAY_LABELS: Record<string, string> = {
  PLACED: "Placed",
  CONFIRMED: "Confirmed",
  PACKED: "Packed",
  SHIPPED: "Shipped",
  OUT_FOR_DELIVERY: "Out For Delivery",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
  RTO: "RTO (Returned to Origin)",
  RETURNED: "Returned",
};

function computePercentDelta(current: number, previous: number): {
  deltaPercent: number | null;
  direction: "up" | "down" | "flat";
} {
  if (previous <= 0) {
    if (current > 0) return { deltaPercent: null, direction: "up" };
    return { deltaPercent: 0, direction: "flat" };
  }
  const pct = Math.round(((current - previous) / previous) * 100);
  return {
    deltaPercent: Math.abs(pct),
    direction: pct > 0 ? "up" : pct < 0 ? "down" : "flat",
  };
}

export async function getDashboardData(
  preset = "today",
  startDate?: string | null,
  endDate?: string | null
) {
  const range = getDateRange(preset, startDate, endDate);
  const pricingSettings = await getStorePricingSettings();
  const lowStockDefault = pricingSettings.lowStockDefault || 5;

  const durationMs = Math.max(86400000, range.end.getTime() - range.start.getTime());
  const prevEnd = new Date(range.start.getTime() - 1);
  const prevStart = new Date(prevEnd.getTime() - durationMs);
  const todayRange = getDateRange("today");

  const [
    rangeOrders,
    prevOrders,
    newCustomersCount,
    prevCustomersCount,
    todayLogins,
    lowStockVariants,
    recentOrders,
    rangeUsers,
    ordersToPack,
    packedNoTracking,
    codPendingConfirm,
    failedOrAbandonedPayments,
    returnRtoRequests,
    outOfStockProducts,
    newMessages,
    codPendingCourierOrders,
    rangeOrderItems,
    rangeCouponsUsed,
    allInfluencers,
    expiringCodesCount,
    failedRefunds,
    pendingOriginalRefundsOver7Days,
    autoWalletInsufficientCancelled,
    walletIssuedAgg,
    walletUsedAgg,
  ] = await Promise.all([
    db.order.findMany({
      where: {
        isTest: false,
        createdAt: { gte: range.start, lte: range.end },
        OR: [
          { paymentMode: "COD" },
          { payments: { some: { status: { in: ["COMPLETED", "REFUNDED"] } } } },
        ],
      },
      select: {
        id: true,
        status: true,
        paymentMode: true,
        subtotal: true,
        discount: true,
        total: true,
        createdAt: true,
        couponId: true,
      },
    }),
    db.order.findMany({
      where: {
        isTest: false,
        createdAt: { gte: prevStart, lte: prevEnd },
        OR: [
          { paymentMode: "COD" },
          { payments: { some: { status: { in: ["COMPLETED", "REFUNDED"] } } } },
        ],
      },
      select: {
        id: true,
        status: true,
        paymentMode: true,
        total: true,
      },
    }),
    db.user.count({
      where: { createdAt: { gte: range.start, lte: range.end } },
    }),
    db.user.count({
      where: { createdAt: { gte: prevStart, lte: prevEnd } },
    }),
    db.loginHistory.findMany({
      where: { loggedInAt: { gte: todayRange.start, lte: todayRange.end } },
      select: { userId: true },
      distinct: ["userId"],
    }),
    db.productVariant.findMany({
      where: {
        product: {
          isActive: true,
          isSoftDeleted: false,
        },
        stock: { lte: lowStockDefault },
      },
      select: {
        id: true,
        size: true,
        sku: true,
        stock: true,
        lowStockThreshold: true,
        product: {
          select: {
            id: true,
            name: true,
            slug: true,
            sku: true,
            lowStockThreshold: true,
          },
        },
      },
      orderBy: { stock: "asc" },
      take: 12,
    }),
    db.order.findMany({
      take: 8,
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        orderNumber: true,
        status: true,
        paymentMode: true,
        total: true,
        isTest: true,
        awb: true,
        createdAt: true,
        user: { select: { name: true, phone: true } },
        address: { select: { fullName: true } },
      },
    }),
    db.user.findMany({
      where: { createdAt: { gte: range.start, lte: range.end } },
      select: { id: true, createdAt: true },
    }),
    db.order.count({
      where: { isTest: false, status: { in: ["PLACED", "CONFIRMED"] } },
    }),
    db.order.count({
      where: {
        isTest: false,
        status: "PACKED",
        OR: [{ awb: null }, { awb: "" }],
      },
    }),
    db.order.count({
      where: { isTest: false, paymentMode: "COD", status: "PLACED" },
    }),
    db.payment.count({
      where: {
        order: { isTest: false },
        status: { in: ["FAILED", "PENDING"] },
        createdAt: { gte: new Date(Date.now() - 7 * 86400000) },
      },
    }),
    db.order.count({
      where: { isTest: false, status: { in: ["RTO", "RETURNED"] } },
    }),
    db.productVariant.count({
      where: {
        stock: { lte: 0 },
        product: { isActive: true, isSoftDeleted: false },
      },
    }),
    typeof (db as any).message?.count === "function"
      ? db.message.count({ where: { status: "NEW" } })
      : Promise.resolve(0),
    db.order.findMany({
      where: {
        isTest: false,
        paymentMode: "COD",
        status: { in: ["SHIPPED", "OUT_FOR_DELIVERY", "DELIVERED"] },
        OR: [
          { payments: { none: {} } },
          { payments: { some: { status: { not: "COMPLETED" } } } },
        ],
      },
      take: 8,
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        orderNumber: true,
        total: true,
        status: true,
        awb: true,
        courier: true,
        createdAt: true,
        user: { select: { name: true } },
      },
    }),
    db.orderItem.findMany({
      where: {
        order: {
          isTest: false,
          status: { notIn: ["CANCELLED", "RTO", "RETURNED"] },
          createdAt: { gte: range.start, lte: range.end },
        },
      },
      select: {
        quantity: true,
        price: true,
        variant: {
          select: {
            product: {
              select: {
                id: true,
                name: true,
                slug: true,
                isActive: true,
                isSoftDeleted: true,
              },
            },
          },
        },
      },
    }),
    db.order.findMany({
      where: {
        isTest: false,
        status: { notIn: ["CANCELLED", "RTO"] },
        couponId: { not: null },
        createdAt: { gte: range.start, lte: range.end },
      },
      select: {
        discount: true,
        total: true,
        coupon: { select: { code: true } },
      },
    }),
    db.influencer.findMany({
      select: {
        id: true,
        isActive: true,
        _count: { select: { codes: true } },
      },
    }),
    db.influencerCode.count({
      where: {
        isPaused: false,
        endsAt: {
          gte: new Date(),
          lte: new Date(Date.now() + 3 * 86400000),
        },
      },
    }),
    db.refund.count({
      where: { status: "FAILED", order: { isTest: false } },
    }),
    db.refund.count({
      where: {
        destination: "ORIGINAL",
        status: "PENDING",
        createdAt: { lt: new Date(Date.now() - 7 * 86400000) },
        order: { isTest: false },
      },
    }),
    db.order.count({
      where: {
        isTest: false,
        cancelledBy: "SYSTEM",
        cancelReason: { contains: "Wallet balance changed" },
      },
    }),
    db.walletTransaction.aggregate({
      where: {
        type: "CREDIT",
        createdAt: { gte: range.start, lte: range.end },
      },
      _sum: { amount: true },
    }),
    db.walletTransaction.aggregate({
      where: {
        type: "DEBIT",
        createdAt: { gte: range.start, lte: range.end },
      },
      _sum: { amount: true },
    }),
  ]);

  const isValidOrder = (s: string) =>
    !VALID_EXCLUDED_STATUSES.includes(s as (typeof VALID_EXCLUDED_STATUSES)[number]);

  const validOrders = rangeOrders.filter((o) => isValidOrder(o.status));
  const prevValidOrders = prevOrders.filter((o) => isValidOrder(o.status));

  const salesNet = validOrders.reduce((sum, o) => sum + o.total, 0);
  const prevSalesNet = prevValidOrders.reduce((sum, o) => sum + o.total, 0);

  const deliveredOrders = rangeOrders.filter((o) => o.status === "DELIVERED");
  const prevDeliveredOrders = prevOrders.filter((o) => o.status === "DELIVERED");
  const deliveredRevenue = deliveredOrders.reduce((sum, o) => sum + o.total, 0);
  const prevDeliveredRevenue = prevDeliveredOrders.reduce((sum, o) => sum + o.total, 0);

  const ordersCount = validOrders.length;
  const prevOrdersCount = prevValidOrders.length;

  const aov = ordersCount > 0 ? Math.round(salesNet / ordersCount) : 0;
  const prevAov = prevOrdersCount > 0 ? Math.round(prevSalesNet / prevOrdersCount) : 0;

  const prepaidCount = validOrders.filter((o) => o.paymentMode === "PREPAID").length;
  const codCount = validOrders.filter((o) => o.paymentMode === "COD").length;
  const prepaidShare = ordersCount > 0 ? Math.round((prepaidCount / ordersCount) * 100) : 0;

  const toPackAndShipCount = rangeOrders.filter((o) =>
    ["PLACED", "CONFIRMED", "PACKED"].includes(o.status)
  ).length;
  const deliveredCount = deliveredOrders.length;
  const cancelledCount = rangeOrders.filter((o) => o.status === "CANCELLED").length;
  const rtoReturnedCount = rangeOrders.filter((o) =>
    ["RTO", "RETURNED"].includes(o.status)
  ).length;

  // Sales breakdown: gross - discounts + delivery/COD fees = net sales
  const grossSales = validOrders.reduce((sum, o) => sum + (o.subtotal || 0), 0);
  const totalDiscounts = validOrders.reduce((sum, o) => sum + (o.discount || 0), 0);
  const deliveryAndCodFees = validOrders.reduce(
    (sum, o) => sum + Math.max(0, o.total - Math.max(0, (o.subtotal || 0) - (o.discount || 0))),
    0
  );

  // Daily trend
  const dailyMap = new Map<
    string,
    { date: string; sales: number; orders: number; signups: number }
  >();
  const dayMs = 86400000;
  const startDay = new Date(range.start);
  const endDay = new Date(range.end);
  for (let t = startDay.getTime(); t <= endDay.getTime(); t += dayMs) {
    const label = formatISTDate(new Date(t));
    if (!dailyMap.has(label)) {
      dailyMap.set(label, { date: label, sales: 0, orders: 0, signups: 0 });
    }
  }
  for (const o of validOrders) {
    const label = formatISTDate(o.createdAt);
    const entry = dailyMap.get(label) || { date: label, sales: 0, orders: 0, signups: 0 };
    entry.sales += o.total;
    entry.orders += 1;
    dailyMap.set(label, entry);
  }
  for (const u of rangeUsers) {
    const label = formatISTDate(u.createdAt);
    const entry = dailyMap.get(label) || { date: label, sales: 0, orders: 0, signups: 0 };
    entry.signups += 1;
    dailyMap.set(label, entry);
  }

  // Orders by status (hide statuses with 0 count)
  const statusCounts = new Map<string, number>();
  for (const o of rangeOrders) {
    statusCounts.set(o.status, (statusCounts.get(o.status) || 0) + 1);
  }
  const ordersByStatus = Object.keys(STATUS_DISPLAY_LABELS)
    .map((statusKey) => ({
      status: statusKey,
      label: STATUS_DISPLAY_LABELS[statusKey] || statusKey,
      count: statusCounts.get(statusKey) || 0,
    }))
    .filter((item) => item.count > 0);

  // Top 5 selling products
  const prodSalesMap = new Map<
    string,
    { name: string; slug: string; units: number; revenue: number }
  >();
  for (const item of rangeOrderItems) {
    const prod = item.variant?.product;
    if (!prod || !prod.isActive || prod.isSoftDeleted) continue;
    const prev = prodSalesMap.get(prod.id) || {
      name: prod.name,
      slug: prod.slug,
      units: 0,
      revenue: 0,
    };
    prev.units += item.quantity;
    prev.revenue += item.price * item.quantity;
    prodSalesMap.set(prod.id, prev);
  }
  const topProducts = Array.from(prodSalesMap.values())
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 5);

  // Coupon usage
  const couponMap = new Map<string, { code: string; uses: number; discountTotal: number }>();
  for (const o of rangeCouponsUsed) {
    const code = o.coupon?.code;
    if (!code) continue;
    const prev = couponMap.get(code) || { code, uses: 0, discountTotal: 0 };
    prev.uses += 1;
    prev.discountTotal += o.discount || 0;
    couponMap.set(code, prev);
  }
  const couponUsage = Array.from(couponMap.values()).sort((a, b) => b.uses - a.uses);

  // Low stock alerts
  const lowStockAlerts = lowStockVariants
    .filter((v) => v.stock <= (v.product.lowStockThreshold || lowStockDefault))
    .slice(0, 8)
    .map((v) => ({
      variantId: v.id,
      productId: v.product.id,
      name: v.product.name,
      slug: v.product.slug,
      sku: v.sku || v.product.sku,
      size: v.size,
      stock: v.stock,
      threshold: v.product.lowStockThreshold || lowStockDefault,
    }));

  const codPendingTotal = codPendingCourierOrders.reduce((sum, o) => sum + o.total, 0);
  const formattedNow = formatISTDateTime(new Date());
  const updatedAtIST = formattedNow.includes(",")
    ? formattedNow.split(",").slice(1).join(",").trim()
    : formattedNow;

  return {
    meta: {
      preset,
      rangeLabel: `${formatISTDate(range.start)} – ${formatISTDate(range.end)}`,
      updatedAtIST,
    },
    attention: {
      ordersToPack,
      packedNoTracking,
      codPendingConfirm,
      failedOrAbandonedPayments,
      returnRtoRequests,
      outOfStockProducts,
      newMessages,
      failedRefunds,
      pendingOriginalRefundsOver7Days,
      autoWalletInsufficientCancelled,
    } satisfies AttentionCounts,
    kpis: {
      salesNet: {
        value: salesNet,
        ...computePercentDelta(salesNet, prevSalesNet),
      },
      deliveredRevenue: {
        value: deliveredRevenue,
        ...computePercentDelta(deliveredRevenue, prevDeliveredRevenue),
      },
      ordersCount: {
        value: ordersCount,
        ...computePercentDelta(ordersCount, prevOrdersCount),
      },
      aov: {
        value: aov,
        ...computePercentDelta(aov, prevAov),
      },
      prepaidSplit: {
        prepaidCount,
        codCount,
        prepaidShare,
      },
      toPackAndShipCount,
      fulfillmentOutcome: {
        deliveredCount,
        cancelledCount,
        rtoReturnedCount,
      },
      newCustomers: {
        value: newCustomersCount,
        ...computePercentDelta(newCustomersCount, prevCustomersCount),
      },
      loginsToday: todayLogins.length,
      influencers: {
        totalCount: allInfluencers.length,
        notSetUpCount: allInfluencers.filter((i) => i._count.codes === 0).length,
        expiringIn3DaysCount: expiringCodesCount,
      },
      wallet: {
        creditIssued: Number(walletIssuedAgg._sum.amount || 0),
        creditUsed: Number(walletUsedAgg._sum.amount || 0),
      },
    },
    salesBreakdown: {
      grossSales,
      discountsAndCoupons: totalDiscounts,
      deliveryAndCodFees,
      netSales: salesNet,
    },
    charts: {
      dailyTrend: Array.from(dailyMap.values()),
      ordersByStatus,
      topProducts,
      couponUsage,
    },
    lists: {
      recentOrders: recentOrders.map((o) => ({
        ...o,
        customerName: o.user?.name || o.address?.fullName || "Guest",
        createdAt: o.createdAt.toISOString(),
      })),
      lowStockAlerts,
      codPendingCourier: {
        totalAmount: codPendingTotal,
        count: codPendingCourierOrders.length,
        orders: codPendingCourierOrders.map((o) => ({
          ...o,
          customerName: o.user?.name || "Customer",
          createdAt: o.createdAt.toISOString(),
        })),
      },
    },
  };
}

export type DashboardData = Awaited<ReturnType<typeof getDashboardData>>;
