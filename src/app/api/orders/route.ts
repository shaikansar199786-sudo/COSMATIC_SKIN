import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { verifySessionToken } from "@/lib/auth/session";
import { calculateOrderPricing, evaluateCartBundleTier } from "@/lib/pricing";
import { getStorePricingSettings } from "@/lib/pricing-server";
import { getPrimaryPayment } from "@/lib/payments/helpers";
import { attributeOrderToInfluencer } from "@/lib/influencers/attribution";

// Verified master price list for OZELIS catalog items (Server-side price verification)
const VERIFIED_PRICES: Record<string, { price: number; mrp: number; name: string }> = {
  "rice-water-amino-acid-face-wash": { price: 549, mrp: 749, name: "Rice Water & Amino Acid Face Wash" },
  "pdrn-multi-peptide-glass-skin-serum": { price: 899, mrp: 1299, name: "PDRN & Multi-Peptide Face Serum" },
  "rice-ferment-ceramide-cloud-moisturizer": { price: 749, mrp: 999, name: "Rice Ferment Cloud Moisturizer" },
  "rice-ferment-ectoin-sunscreen-spf50": { price: 699, mrp: 899, name: "Rice Ferment Invisible Sunscreen SPF 50+" },
  "complete-ritual-box": { price: 2499, mrp: 3946, name: "The Complete 4-Step Glass Skin Ritual Box" },
};

export async function GET(request: Request) {
  try {
    const cookieStore = cookies();
    const token = cookieStore.get("ozelis_session")?.value;

    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const payload = verifySessionToken(token);
    if (!payload?.userId) {
      return NextResponse.json({ error: "Invalid session" }, { status: 401 });
    }

    const url = new URL(request.url);
    const page = Math.max(1, parseInt(url.searchParams.get("page") || "1"));
    const limit = Math.max(1, Math.min(50, parseInt(url.searchParams.get("limit") || "10")));

    const total = await db.order.count({
      where: { userId: payload.userId },
    });

    const totalPages = Math.max(1, Math.ceil(total / limit));

    const orders = await db.order.findMany({
      where: { userId: payload.userId },
      include: {
        address: true,
        items: {
          include: {
            variant: {
              include: {
                product: {
                  include: {
                    images: true,
                  },
                },
              },
            },
          },
        },
        payments: true,
        shipment: true,
        timeline: {
          orderBy: { at: "desc" },
        },
      },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    });

    return NextResponse.json({
      orders: orders.map((o) => ({
        ...o,
        payment: getPrimaryPayment(o.payments),
      })),
      pagination: {
        total,
        page,
        limit,
        totalPages,
      },
    });
  } catch (error) {
    console.error("Orders GET error:", error);
    return NextResponse.json({ error: "Failed to fetch orders" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const cookieStore = cookies();
    const token = cookieStore.get("ozelis_session")?.value;

    if (!token) {
      return NextResponse.json(
        { error: "Authentication required to place an order. Please log in with OTP." },
        { status: 401 }
      );
    }

    const payload = verifySessionToken(token);
    if (!payload) {
      return NextResponse.json(
        { error: "Session expired. Please log in again." },
        { status: 401 }
      );
    }

    const user = await db.user.findUnique({
      where: { id: payload.userId },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const body = await request.json();
    const { items, address, paymentMode = "PREPAID", couponCode } = body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json({ error: "Your bag is empty." }, { status: 400 });
    }

    if (!address || !address.fullName || !address.phone || !address.street || !address.city || !address.state || !address.postalCode) {
      return NextResponse.json({ error: "Please provide a complete shipping address." }, { status: 400 });
    }

    // 1. Server-Side Price Recalculation (Never trust client prices)
    if (paymentMode === "PREPAID") {
      return NextResponse.json(
        { error: "Prepaid orders must be initiated via /api/payments/create." },
        { status: 400 }
      );
    }

    let calculatedSubtotal = 0;
    const verifiedOrderItems: Array<{
      productId?: string;
      slug: string;
      name: string;
      quantity: number;
      unitPrice: number;
      mrp: number;
      size: string;
    }> = [];

    for (const item of items) {
      const slugKey = item.slug || (item.name ? item.name.toLowerCase().replace(/\s+/g, "-") : "");
      const qty = Math.max(1, Math.min(20, Number(item.quantity) || 1));

      const dbVariant = await db.productVariant.findFirst({
        where: {
          OR: [
            { id: item.variantId || item.id },
            { productId: item.productId },
            { product: { slug: slugKey } },
          ],
        },
        include: { product: true },
      });

      const staticEntry = VERIFIED_PRICES[slugKey];
      const price = dbVariant?.price ?? staticEntry?.price;
      const mrp = dbVariant?.mrp ?? staticEntry?.mrp ?? price;
      const name = dbVariant?.product.name ?? staticEntry?.name;

      if (!price || price <= 0 || !name) {
        return NextResponse.json(
          { error: `Invalid or unavailable product: ${item.name || slugKey || "unknown"}` },
          { status: 400 }
        );
      }

      if (dbVariant && dbVariant.stock < qty) {
        return NextResponse.json(
          { error: `${name} is out of stock (only ${dbVariant.stock} left).` },
          { status: 400 }
        );
      }

      calculatedSubtotal += price * qty;

      verifiedOrderItems.push({
        productId: dbVariant?.productId || item.productId,
        slug: slugKey,
        name,
        quantity: qty,
        unitPrice: price,
        mrp: mrp || price,
        size: dbVariant?.size || item.size || "Standard",
      });
    }

    // 2. Coupon Validation & Discount Calculation (verified against Coupon table)
    let couponDiscount = 0;
    let appliedCouponId: string | undefined = undefined;
    const cleanCoupon = (couponCode || "").trim().toUpperCase();
    if (cleanCoupon) {
      const dbCoupon = await db.coupon.findUnique({ where: { code: cleanCoupon } });
      if (dbCoupon && dbCoupon.active) {
        const now = new Date();
        const validDates =
          (!dbCoupon.startsAt || now >= dbCoupon.startsAt) &&
          (!dbCoupon.expiresAt || now <= dbCoupon.expiresAt);
        const validMinOrder = !dbCoupon.minOrder || calculatedSubtotal >= dbCoupon.minOrder;
        const validLimit = !dbCoupon.usageLimit || dbCoupon.usedCount < dbCoupon.usageLimit;

        let validPerUser = true;
        if (dbCoupon.perUserLimit) {
          const userUsage = await db.order.count({
            where: { userId: user.id, couponId: dbCoupon.id, status: { not: "CANCELLED" } },
          });
          validPerUser = userUsage < dbCoupon.perUserLimit;
        }

        if (validDates && validMinOrder && validLimit && validPerUser) {
          appliedCouponId = dbCoupon.id;
          if (dbCoupon.type === "PERCENT") {
            const rawDiscount = (calculatedSubtotal * dbCoupon.value) / 100;
            couponDiscount = dbCoupon.maxDiscount
              ? Math.min(rawDiscount, dbCoupon.maxDiscount)
              : rawDiscount;
          } else {
            couponDiscount = dbCoupon.value;
          }
          couponDiscount = Math.round(couponDiscount);
        }
      }
    }

    // 3. Centralized Pricing & Fees (server-side enforcement from SiteSetting)
    const isPrepaid = paymentMode === "PREPAID";
    const settings = await getStorePricingSettings();
    const totalVerifiedQty = verifiedOrderItems.reduce((sum, i) => sum + i.quantity, 0);
    const bundleEval = evaluateCartBundleTier(
      totalVerifiedQty,
      calculatedSubtotal,
      settings.cartBundleConfig,
      verifiedOrderItems.map((i) => ({
        productId: i.productId,
        quantity: i.quantity,
        price: i.unitPrice,
      }))
    );
    const pricing = calculateOrderPricing({
      subtotal: calculatedSubtotal,
      offerDiscount: bundleEval.bundleDiscount,
      couponDiscount,
      paymentMode: isPrepaid ? "PREPAID" : "COD",
      settings,
    });
    const prepaidDiscount = pricing.prepaidDiscount;
    const shippingFee = pricing.deliveryFee;
    const codFee = pricing.codFee;
    const finalTotal = pricing.total;

    // 6. Save / Link Address
    let savedAddress;
    if (address.id) {
      savedAddress = await db.address.findFirst({
        where: { id: address.id, userId: user.id },
      });
    }

    if (!savedAddress) {
      const fullStreet = address.street.trim() + (address.landmark ? ` (Near ${address.landmark.trim()})` : "");
      const existing = await db.address.findFirst({
        where: {
          userId: user.id,
          street: fullStreet,
          postalCode: address.postalCode.trim(),
        },
      });

      if (existing) {
        savedAddress = existing;
      } else {
        const addressCount = await db.address.count({ where: { userId: user.id } });
        savedAddress = await db.address.create({
          data: {
            userId: user.id,
            fullName: address.fullName.trim(),
            phone: address.phone.trim(),
            street: fullStreet,
            city: address.city.trim(),
            state: address.state.trim(),
            postalCode: address.postalCode.trim(),
            country: "IN",
            isDefault: addressCount === 0,
          },
        });
      }
    }

    // 7. Ensure fallback product & variant exist in DB for OrderItem relations
    let fallbackVariant = await db.productVariant.findFirst();
    if (!fallbackVariant) {
      let cat = await db.category.findFirst();
      if (!cat) {
        cat = await db.category.create({
          data: { name: "Skincare", slug: "skincare" },
        });
      }
      let prod = await db.product.create({
        data: {
          name: "Rice Water Face Wash",
          slug: "rice-water-amino-acid-face-wash",
          description: "OZELIS Rice Water Cleanser",
          categoryId: cat.id,
        },
      });
      fallbackVariant = await db.productVariant.create({
        data: {
          productId: prod.id,
          sku: "OZ-FW-01",
          size: "150ml",
          color: "Clear",
          price: 549,
          mrp: 749,
          stock: 100,
        },
      });
    }

    // 8. Generate Unique Human-Readable Order ID (e.g., OZ-829144)
    const orderNumber = `OZ-${Math.floor(100000 + Math.random() * 900000)}`;

    // 9. Create Order + Influencer Attribution
    const affCookieCode = cookies().get("aff")?.value || null;
    const order = await db.$transaction(async (tx) => {
      const ord = await tx.order.create({
        data: {
          orderNumber,
          userId: user.id,
          addressId: savedAddress.id,
          status: "PLACED",
          paymentMode: isPrepaid ? "PREPAID" : "COD",
          subtotal: calculatedSubtotal,
          discount: couponDiscount + prepaidDiscount,
          total: finalTotal,
        },
      });

      await attributeOrderToInfluencer({
        tx,
        orderId: ord.id,
        userId: user.id,
        couponCode: cleanCoupon || null,
        affCookieCode,
        subtotal: calculatedSubtotal,
        totalDiscounts: couponDiscount + prepaidDiscount,
        orderTotal: finalTotal,
      });

      return ord;
    });

    // 10. Create Order Items & Decrement Stock
    for (const item of verifiedOrderItems) {
      let itemVariant = await db.productVariant.findFirst({
        where: {
          OR: [
            { id: item.productId },
            { product: { slug: item.slug } },
          ],
        },
      });

      if (!itemVariant) {
        itemVariant = fallbackVariant;
      }

      await db.orderItem.create({
        data: {
          orderId: order.id,
          variantId: itemVariant.id,
          quantity: item.quantity,
          price: item.unitPrice,
          mrp: item.mrp,
        },
      });

      // Decrement stock
      try {
        await db.productVariant.update({
          where: { id: itemVariant.id },
          data: { stock: { decrement: item.quantity } },
        });

        await db.stockMovement.create({
          data: {
            variantId: itemVariant.id,
            change: -item.quantity,
            reason: `Order placed #${orderNumber}`,
            orderId: order.id,
          },
        });
      } catch (stockErr) {
        console.warn("Stock decrement error:", stockErr);
      }
    }

    // 11. Initial Order Timeline Record
    await db.orderTimeline.create({
      data: {
        orderId: order.id,
        status: "PLACED",
        note: "Order placed successfully by customer",
        by: "CUSTOMER",
      },
    });

    // 12. Create Payment Record (COD always starts PENDING)
    await db.payment.create({
      data: {
        orderId: order.id,
        amount: finalTotal,
        status: "PENDING",
        method: "COD",
        gateway: "COD",
      },
    });

    // 13. Create Shipment Record with Live Tracking Simulation
    const awb = `BD${Math.floor(100000000 + Math.random() * 900000000)}`;
    await db.shipment.create({
      data: {
        orderId: order.id,
        awb,
        courier: "BlueDart Express",
        trackingStatus: "PLACED",
      },
    });

    // Clear persisted cart after order creation
    await db.cart.updateMany({
      where: { userId: user.id },
      data: { itemsJson: "[]", recoveredAt: new Date() },
    }).catch(() => {});

    // Revalidate customer order lists
    revalidatePath("/account");
    revalidatePath("/account/orders");

    // Estimated delivery date (4 days from now)
    const deliveryDateObj = new Date();
    deliveryDateObj.setDate(deliveryDateObj.getDate() + 4);
    const estimatedDeliveryDate = deliveryDateObj.toLocaleDateString("en-IN", {
      weekday: "long",
      year: "numeric",
      month: "short",
      day: "numeric",
    });

    return NextResponse.json({
      success: true,
      orderId: order.id,
      orderNumber: order.orderNumber,
      total: finalTotal,
      subtotal: calculatedSubtotal,
      discount: couponDiscount + prepaidDiscount,
      prepaidDiscount,
      couponDiscount,
      shippingFee,
      codFee,
      paymentMode: isPrepaid ? "PREPAID" : "COD",
      address: savedAddress,
      items: verifiedOrderItems,
      estimatedDeliveryDate,
      awb,
    });
  } catch (error) {
    console.error("Order creation error:", error);
    return NextResponse.json(
      { error: "Failed to place order. Please try again." },
      { status: 500 }
    );
  }
}
