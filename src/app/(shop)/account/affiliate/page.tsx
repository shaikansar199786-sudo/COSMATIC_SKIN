import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { verifySessionToken } from "@/lib/auth/session";
import { formatISTDate } from "@/lib/admin/dateRange";
import { getInfluencerCodeStatus } from "@/lib/influencers";
import { AffiliateView } from "@/features/shop/account/AffiliateView";

export const dynamic = "force-dynamic";

export default async function AccountAffiliatePage() {
  const token = cookies().get("ozelis_session")?.value;
  if (!token) {
    redirect("/account");
  }
  const payload = verifySessionToken(token);
  if (!payload?.userId) {
    redirect("/account");
  }

  const influencer = await db.influencer.findUnique({
    where: { userId: payload.userId },
    include: {
      codes: {
        orderBy: { createdAt: "desc" },
        include: {
          clicks: { select: { id: true, createdAt: true } },
          orders: {
            where: { order: { isTest: false } },
            select: {
              id: true,
              orderAmount: true,
              commissionAmount: true,
              status: true,
              createdAt: true,
              order: {
                select: {
                  orderNumber: true,
                  status: true,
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
        select: { id: true, amount: true, referenceNumber: true, createdAt: true },
      },
    },
  });

  if (!influencer) {
    return (
      <AffiliateView
        hasInfluencer={false}
        codes={[]}
        orders={[]}
        payouts={[]}
        dailySeries={[]}
      />
    );
  }

  const now = new Date();
  const codes = influencer.codes.map((c) => {
    const validOrders = c.orders.filter((o) => o.status !== "CANCELLED");
    return {
      id: c.id,
      name: c.name,
      code: c.code,
      slug: c.slug,
      status: getInfluencerCodeStatus(c, now),
      startsAt: c.startsAt.toISOString(),
      endsAt: c.endsAt.toISOString(),
      clicks: c.clicks.length,
      orders: validOrders.length,
      sales: validOrders.reduce((s, o) => s + o.orderAmount, 0),
      waitingCommission: validOrders
        .filter((o) => o.status === "PENDING")
        .reduce((s, o) => s + o.commissionAmount, 0),
      readyCommission: validOrders
        .filter((o) => o.status === "APPROVED")
        .reduce((s, o) => s + o.commissionAmount, 0),
      paidCommission: validOrders
        .filter((o) => o.status === "PAID")
        .reduce((s, o) => s + o.commissionAmount, 0),
    };
  });

  // Privacy-safe orders: orderNumber, date, city, amount, status ONLY
  const orders = influencer.codes
    .flatMap((c) =>
      c.orders.map((o) => ({
        id: o.id,
        orderNumber: o.order.orderNumber,
        date: o.createdAt.toISOString(),
        city: o.order.address?.city || "India",
        amount: o.orderAmount,
        status: o.order.status,
        code: c.code,
      }))
    )
    .sort((a, b) => b.date.localeCompare(a.date));

  const payouts = influencer.payouts.map((p) => ({
    id: p.id,
    date: p.createdAt.toISOString(),
    amount: p.amount,
    referenceNumber: p.referenceNumber,
  }));

  const dailyMap = new Map<string, { date: string; clicks: number; orders: number }>();
  for (let i = 89; i >= 0; i--) {
    const label = formatISTDate(new Date(Date.now() - i * 86400000));
    dailyMap.set(label, { date: label, clicks: 0, orders: 0 });
  }
  for (const c of influencer.codes) {
    for (const cl of c.clicks) {
      const row = dailyMap.get(formatISTDate(cl.createdAt));
      if (row) row.clicks += 1;
    }
    for (const ord of c.orders) {
      if (ord.status === "CANCELLED") continue;
      const row = dailyMap.get(formatISTDate(ord.createdAt));
      if (row) row.orders += 1;
    }
  }

  return (
    <AffiliateView
      hasInfluencer={true}
      codes={codes}
      orders={orders}
      payouts={payouts}
      dailySeries={Array.from(dailyMap.values())}
    />
  );
}

