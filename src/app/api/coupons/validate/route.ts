import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { db } from "@/lib/db";
import { verifySessionToken } from "@/lib/auth/session";
import { getInfluencerCodeStatus } from "@/lib/influencers";

export async function POST(request: Request) {
  try {
    const { code, subtotal } = await request.json();

    if (!code || typeof code !== "string") {
      return NextResponse.json({ valid: false, message: "Please enter a valid coupon code." }, { status: 400 });
    }

    const cleanCode = code.trim().toUpperCase();
    const orderSubtotal = Number(subtotal) || 0;

    const coupon = await db.coupon.findUnique({
      where: { code: cleanCode },
      include: {
        influencerCode: {
          include: { influencer: true },
        },
      },
    });

    if (!coupon || !coupon.active) {
      return NextResponse.json({ valid: false, message: "Invalid or expired coupon code." }, { status: 404 });
    }

    const now = new Date();

    if (coupon.influencerCode) {
      const infCode = coupon.influencerCode;
      if (!infCode.influencer.isActive) {
        return NextResponse.json({ valid: false, message: "This code is no longer active." }, { status: 400 });
      }
      const infStatus = getInfluencerCodeStatus(infCode, now);
      if (infStatus === "NOT_STARTED") {
        return NextResponse.json({ valid: false, message: "This code is not active yet." }, { status: 400 });
      }
      if (infStatus === "EXPIRED") {
        return NextResponse.json({ valid: false, message: "This code has expired." }, { status: 400 });
      }
      if (infStatus === "PAUSED") {
        return NextResponse.json({ valid: false, message: "This code is currently paused." }, { status: 400 });
      }
    }

    // Check Start & Expiry Dates
    if (coupon.startsAt && now < coupon.startsAt) {
      return NextResponse.json({ valid: false, message: "This coupon is not yet active." }, { status: 400 });
    }

    if (coupon.expiresAt && now > coupon.expiresAt) {
      return NextResponse.json({ valid: false, message: "This coupon has expired." }, { status: 400 });
    }

    // Check Minimum Order Value
    const minOrder = coupon.minOrder ?? 0;
    if (minOrder > 0 && orderSubtotal < minOrder) {
      return NextResponse.json(
        { valid: false, message: `Minimum order value of Rs. ${minOrder} required for ${cleanCode}.` },
        { status: 400 }
      );
    }

    // Check Overall Usage Limit
    if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) {
      return NextResponse.json(
        { valid: false, message: "This coupon usage limit has been reached." },
        { status: 400 }
      );
    }

    // Check Per-User Limit & Block Influencer Self-Use
    const token = cookies().get("ozelis_session")?.value;
    if (token) {
      const payload = verifySessionToken(token);
      if (payload?.userId) {
        if (coupon.influencerCode?.influencer.userId === payload.userId) {
          return NextResponse.json(
            { valid: false, message: "You cannot use your own influencer code." },
            { status: 400 }
          );
        }
        const userUsageCount = await db.order.count({
          where: {
            userId: payload.userId,
            couponId: coupon.id,
          },
        });

        if (userUsageCount >= coupon.perUserLimit) {
          return NextResponse.json(
            { valid: false, message: `You have already used coupon ${cleanCode}.` },
            { status: 400 }
          );
        }
      }
    }

    // Calculate Discount on Server
    let discountAmount = 0;
    if (coupon.type === "PERCENT") {
      const rawDiscount = (orderSubtotal * coupon.value) / 100;
      discountAmount = coupon.maxDiscount ? Math.min(rawDiscount, coupon.maxDiscount) : rawDiscount;
    } else {
      discountAmount = Math.min(coupon.value, orderSubtotal);
    }

    discountAmount = Math.round(discountAmount);

    return NextResponse.json({
      valid: true,
      code: coupon.code,
      discountType: coupon.type === "PERCENT" ? "PERCENTAGE" : "FIXED",
      discountValue: coupon.value,
      discountAmount,
      minOrderValue: minOrder,
      message: `Coupon ${coupon.code} applied successfully! You save Rs. ${discountAmount}.`,
    });
  } catch (error: any) {
    console.error("[Coupons Validate] Error:", error);
    return NextResponse.json({ valid: false, message: "Failed to validate coupon." }, { status: 500 });
  }
}
