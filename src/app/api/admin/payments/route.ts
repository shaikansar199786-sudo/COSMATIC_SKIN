import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin/guard";
import { getDateRange, formatISTDate } from "@/lib/admin/dateRange";
import { db } from "@/lib/db";
import { PaymentStatus, PaymentMode } from "@/generated/client";

export async function GET(req: Request) {
  const guard = await requireAdmin(req);
  if (!guard.authorized) return guard.response;

  try {
    const url = new URL(req.url);
    const preset = url.searchParams.get("preset") || "today";
    const startDate = url.searchParams.get("startDate");
    const endDate = url.searchParams.get("endDate");
    const method = url.searchParams.get("method");
    const status = url.searchParams.get("status");
    const q = url.searchParams.get("q")?.trim();

    const range = getDateRange(preset, startDate, endDate);

    const where: any = {
      createdAt: {
        gte: range.start,
        lte: range.end,
      },
      order: {
        isTest: false,
      },
    };

    if (status && status !== "ALL") {
      where.status = status as PaymentStatus;
    }

    if (method && method !== "ALL") {
      where.order = {
        ...where.order,
        paymentMode: method as PaymentMode,
      };
    }

    if (q) {
      where.OR = [
        { id: { contains: q, mode: "insensitive" } },
        { razorpayPaymentId: { contains: q, mode: "insensitive" } },
        { gatewayPaymentId: { contains: q, mode: "insensitive" } },
        {
          order: {
            OR: [
              { orderNumber: { contains: q, mode: "insensitive" } },
              {
                user: {
                  OR: [
                    { name: { contains: q, mode: "insensitive" } },
                    { phone: { contains: q } },
                    { email: { contains: q, mode: "insensitive" } },
                  ],
                },
              },
            ],
          },
        },
      ];
    }

    const payments = await db.payment.findMany({
      where,
      include: {
        order: {
          select: {
            id: true,
            orderNumber: true,
            paymentMode: true,
            total: true,
            createdAt: true,
            user: {
              select: {
                id: true,
                name: true,
                phone: true,
                email: true,
              },
            },
            address: {
              select: {
                fullName: true,
                phone: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    // Summary calculations
    let totalCollected = 0;
    let prepaidCollected = 0;
    let codPending = 0;
    let codCollected = 0;
    let failedAmount = 0;
    let refundedAmount = 0;

    const dailyMap: Record<
      string,
      { date: string; txCount: number; prepaidAmount: number; codAmount: number; netCollected: number }
    > = {};

    payments.forEach((p) => {
      const mode = p.order?.paymentMode || "PREPAID";
      const amt = p.amount;

      if (p.status === "COMPLETED") {
        totalCollected += amt;
        if (mode === "PREPAID") {
          prepaidCollected += amt;
        } else {
          codCollected += amt;
        }
      } else if (p.status === "COD_PENDING" || (mode === "COD" && p.status === "PENDING")) {
        codPending += amt;
      } else if (p.status === "FAILED") {
        failedAmount += amt;
      } else if (p.status === "REFUNDED") {
        refundedAmount += amt;
      }

      // Daily totals grouping
      const dateKey = formatISTDate(p.createdAt);
      if (!dailyMap[dateKey]) {
        dailyMap[dateKey] = {
          date: dateKey,
          txCount: 0,
          prepaidAmount: 0,
          codAmount: 0,
          netCollected: 0,
        };
      }

      dailyMap[dateKey].txCount++;
      if (mode === "PREPAID") {
        dailyMap[dateKey].prepaidAmount += amt;
      } else {
        dailyMap[dateKey].codAmount += amt;
      }

      if (p.status === "COMPLETED") {
        dailyMap[dateKey].netCollected += amt;
      }
    });

    const dailyTotals = Object.values(dailyMap);

    return NextResponse.json({
      payments,
      summary: {
        totalCollected,
        prepaidCollected,
        codPending,
        codCollected,
        failedAmount,
        refundedAmount,
        totalTransactions: payments.length,
      },
      dailyTotals,
    });
  } catch (error) {
    console.error("Admin payments GET error:", error);
    return NextResponse.json({ error: "Failed to fetch payments." }, { status: 500 });
  }
}

