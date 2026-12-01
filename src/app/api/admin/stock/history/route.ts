import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin/guard";
import { db } from "@/lib/db";

export async function GET(req: Request) {
  const guard = await requireAdmin(req);
  if (!guard.authorized) return guard.response;

  try {
    const movements = await db.stockMovement.findMany({
      include: {
        variant: {
          include: {
            product: {
              select: { name: true, slug: true },
            },
          },
        },
      },
      orderBy: { createdAt: "desc" },
      take: 50,
    });

    const history = movements.map((m) => ({
      id: m.id,
      productName: m.variant?.product?.name || "Product",
      sku: m.variant?.sku || "-",
      size: m.variant?.size || "-",
      change: m.change,
      reason: m.reason,
      orderId: m.orderId,
      createdAt: m.createdAt,
    }));

    return NextResponse.json({ history });
  } catch (error) {
    console.error("Stock history GET error:", error);
    return NextResponse.json({ error: "Failed to fetch stock history." }, { status: 500 });
  }
}

