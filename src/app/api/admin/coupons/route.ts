import { NextResponse } from "next/server";
import { requireAdmin, logAdminActivity } from "@/lib/admin/guard";
import { db } from "@/lib/db";
import { CouponType, CouponDiscountType } from "@/generated/client";

export async function GET(req: Request) {
  const guard = await requireAdmin(req);
  if (!guard.authorized) return guard.response;

  try {
    const coupons = await db.coupon.findMany({
      include: {
        _count: { select: { orders: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ coupons });
  } catch (error) {
    console.error("Admin coupons GET error:", error);
    return NextResponse.json({ error: "Failed to fetch coupons." }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const guard = await requireAdmin(req);
  if (!guard.authorized) return guard.response;

  try {
    const body = await req.json();
    const {
      code,
      type = "PERCENT",
      value,
      minOrder = 0,
      maxDiscount,
      usageLimit,
      perUserLimit = 1,
      startsAt,
      expiresAt,
      active = true,
    } = body;

    if (!code || value === undefined) {
      return NextResponse.json({ error: "Coupon code and discount value are required." }, { status: 400 });
    }

    const cleanCode = code.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, "");
    const couponType = type === "FLAT" ? CouponType.FLAT : CouponType.PERCENT;
    const discountType = type === "FLAT" ? CouponDiscountType.FIXED : CouponDiscountType.PERCENTAGE;

    const coupon = await db.coupon.create({
      data: {
        code: cleanCode,
        type: couponType,
        value: Number(value) || 0,
        discountType,
        discountValue: Number(value) || 0,
        minOrder: Number(minOrder) || 0,
        maxDiscount: maxDiscount ? Number(maxDiscount) : null,
        usageLimit: usageLimit ? Number(usageLimit) : null,
        perUserLimit: Number(perUserLimit) || 1,
        startsAt: startsAt ? new Date(startsAt) : new Date(),
        expiresAt: expiresAt ? new Date(expiresAt) : null,
        active: Boolean(active),
      },
    });

    await logAdminActivity({
      adminId: guard.user.id,
      action: "CREATE_COUPON",
      targetType: "COUPON",
      targetId: coupon.id,
      details: { code: coupon.code, value: coupon.value, type: coupon.type },
    });

    return NextResponse.json({ success: true, coupon });
  } catch (error: any) {
    console.error("Create coupon error:", error);
    if (error.code === "P2002") {
      return NextResponse.json({ error: "A coupon with this code already exists." }, { status: 400 });
    }
    return NextResponse.json({ error: "Failed to create coupon." }, { status: 500 });
  }
}

// Toggle on/off active status
export async function PATCH(req: Request) {
  const guard = await requireAdmin(req);
  if (!guard.authorized) return guard.response;

  try {
    const body = await req.json();
    const { couponId, active } = body;

    if (!couponId) {
      return NextResponse.json({ error: "couponId is required." }, { status: 400 });
    }

    const updated = await db.coupon.update({
      where: { id: couponId },
      data: { active: Boolean(active) },
    });

    return NextResponse.json({ success: true, coupon: updated });
  } catch (error) {
    console.error("Coupon toggle error:", error);
    return NextResponse.json({ error: "Failed to toggle coupon status." }, { status: 500 });
  }
}

