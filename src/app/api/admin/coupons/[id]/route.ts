import { NextResponse } from "next/server";
import { requireAdmin, logAdminActivity } from "@/lib/admin/guard";
import { db } from "@/lib/db";
import { CouponType, CouponDiscountType } from "@/generated/client";

export async function GET(
  req: Request,
  { params }: { params: { id: string } }
) {
  const guard = await requireAdmin(req);
  if (!guard.authorized) return guard.response;

  try {
    const coupon = await db.coupon.findUnique({
      where: { id: params.id },
    });

    if (!coupon) {
      return NextResponse.json({ error: "Coupon not found." }, { status: 404 });
    }

    return NextResponse.json({ coupon });
  } catch (error) {
    console.error("Coupon GET error:", error);
    return NextResponse.json({ error: "Failed to fetch coupon." }, { status: 500 });
  }
}

export async function PUT(
  req: Request,
  { params }: { params: { id: string } }
) {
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
      active,
    } = body;

    const cleanCode = code.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, "");
    const couponType = type === "FLAT" ? CouponType.FLAT : CouponType.PERCENT;
    const discountType = type === "FLAT" ? CouponDiscountType.FIXED : CouponDiscountType.PERCENTAGE;

    const updated = await db.coupon.update({
      where: { id: params.id },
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
        startsAt: startsAt ? new Date(startsAt) : undefined,
        expiresAt: expiresAt ? new Date(expiresAt) : null,
        active: active !== undefined ? Boolean(active) : undefined,
      },
    });

    await logAdminActivity({
      adminId: guard.user.id,
      action: "UPDATE_COUPON",
      targetType: "COUPON",
      targetId: params.id,
      details: { code: updated.code, value: updated.value },
    });

    return NextResponse.json({ success: true, coupon: updated });
  } catch (error) {
    console.error("Coupon update error:", error);
    return NextResponse.json({ error: "Failed to update coupon." }, { status: 500 });
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: { id: string } }
) {
  const guard = await requireAdmin(req);
  if (!guard.authorized) return guard.response;

  try {
    await db.coupon.delete({
      where: { id: params.id },
    });

    await logAdminActivity({
      adminId: guard.user.id,
      action: "DELETE_COUPON",
      targetType: "COUPON",
      targetId: params.id,
    });

    return NextResponse.json({ success: true, message: "Coupon deleted." });
  } catch (error) {
    console.error("Coupon delete error:", error);
    return NextResponse.json({ error: "Failed to delete coupon." }, { status: 500 });
  }
}

