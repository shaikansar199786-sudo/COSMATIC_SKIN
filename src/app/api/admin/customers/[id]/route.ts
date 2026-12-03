import { NextResponse } from "next/server";
import { requireAdmin, logAdminActivity } from "@/lib/admin/guard";
import { db } from "@/lib/db";
import { getPrimaryPayment } from "@/lib/payments/helpers";

export async function GET(
  req: Request,
  { params }: { params: { id: string } }
) {
  const guard = await requireAdmin(req);
  if (!guard.authorized) return guard.response;

  try {
    const user = await db.user.findUnique({
      where: { id: params.id },
      include: {
        addresses: {
          orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }],
        },
        orders: {
          include: {
            payments: true,
            items: {
              include: {
                variant: {
                  include: {
                    product: true,
                  },
                },
              },
            },
          },
          orderBy: { createdAt: "desc" },
        },
        loginHistories: {
          orderBy: { loggedInAt: "desc" },
          take: 20,
        },
        walletTransactions: {
          orderBy: { createdAt: "desc" },
          take: 100,
        },
      },
    });

    if (!user) {
      return NextResponse.json({ error: "Customer not found." }, { status: 404 });
    }

    const validOrders = user.orders.filter(
      (o) => o.status !== "CANCELLED" && o.status !== "RTO"
    );
    const totalSpent = validOrders.reduce((sum, o) => sum + o.total, 0);
    const aov = validOrders.length > 0 ? Math.round(totalSpent / validOrders.length) : 0;

    return NextResponse.json({
      customer: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        gender: user.gender,
        dob: user.dob,
        skinType: user.skinType,
        marketingConsent: user.marketingConsent,
        role: "CUSTOMER",
        isBlocked: user.isBlocked,
        lastLoginAt: user.lastLoginAt,
        createdAt: user.createdAt,
        totalOrders: user.orders.length,
        totalSpent,
        aov,
        addresses: user.addresses,
        orders: user.orders.map((o) => ({
          ...o,
          payment: getPrimaryPayment(o.payments),
        })),
        loginHistories: user.loginHistories,
        walletBalance: Number(user.walletBalance || 0),
        walletTransactions: user.walletTransactions,
      },
    });
  } catch (error) {
    console.error("Customer detail GET error:", error);
    return NextResponse.json({ error: "Failed to fetch customer profile." }, { status: 500 });
  }
}

// Block / Unblock customer
export async function POST(
  req: Request,
  { params }: { params: { id: string } }
) {
  const guard = await requireAdmin(req);
  if (!guard.authorized) return guard.response;

  try {
    const body = await req.json();
    const { block } = body;

    const updated = await db.user.update({
      where: { id: params.id },
      data: { isBlocked: Boolean(block) },
      select: {
        id: true,
        name: true,
        isBlocked: true,
      },
    });

    await logAdminActivity({
      adminId: guard.user.id,
      action: block ? "BLOCK_CUSTOMER" : "UNBLOCK_CUSTOMER",
      targetType: "USER",
      targetId: params.id,
    });

    return NextResponse.json({
      success: true,
      isBlocked: updated.isBlocked,
      message: updated.isBlocked
        ? "Customer account has been blocked."
        : "Customer account has been unblocked.",
    });
  } catch (error) {
    console.error("Customer block toggle error:", error);
    return NextResponse.json(
      { error: "Failed to update customer block status." },
      { status: 500 }
    );
  }
}

