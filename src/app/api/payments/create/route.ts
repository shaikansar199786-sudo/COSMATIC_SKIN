import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { db } from "@/lib/db";
import { verifySessionToken } from "@/lib/auth/session";
import { paymentProvider } from "@/lib/providers/payment";
import { calculateOrderPricing, evaluateCartBundleTier } from "@/lib/pricing";
import { getStorePricingSettings } from "@/lib/pricing-server";
import { attributeOrderToInfluencer } from "@/lib/influencers/attribution";
import { debitWalletInTx } from "@/lib/wallet/ledger";
import { rupeesToPaise } from "@/lib/payments/currency";
import { sendOrderConfirmedNotification } from "@/lib/notifications";

const VERIFIED_PRICES: Record<string, { price: number; mrp: number; name: string }> = {
  "rice-water-amino-acid-face-wash": { price: 549, mrp: 749, name: "Rice Water & Amino Acid Face Wash" },
  "pdrn-multi-peptide-glass-skin-serum": { price: 899, mrp: 1299, name: "PDRN & Multi-Peptide Face Serum" },
  "rice-ferment-ceramide-cloud-moisturizer": { price: 749, mrp: 999, name: "Rice Ferment Cloud Moisturizer" },
  "rice-ferment-ectoin-sunscreen-spf50": { price: 699, mrp: 899, name: "Rice Ferment Invisible Sunscreen SPF 50+" },
  "complete-ritual-box": { price: 2499, mrp: 3946, name: "The Complete 4-Step Glass Skin Ritual Box" },
};

export async function POST(request: Request) {
  try {
    const cookieStore = cookies();
    const token = cookieStore.get("ozelis_session")?.value;

    if (!token) {
      return NextResponse.json(
        { error: "Authentication required to initiate payment." },
        { status: 401 }
      );
    }

    const payload = verifySessionToken(token);
    if (!payload?.userId) {
      return NextResponse.json({ error: "Invalid session." }, { status: 401 });
    }

    const user = await db.user.findUnique({ where: { id: payload.userId } });
    if (!user) {
      return NextResponse.json({ error: "User not found." }, { status: 404 });
    }

    const body = await request.json();
    const {
      items,
      address,
      paymentMode = "PREPAID",
      couponCode,
      useWallet = false,
    } = body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json({ error: "Cart is empty." }, { status: 400 });
    }

    if (!address || !address.fullName || !address.phone || !address.street || !address.city || !address.postalCode) {
      return NextResponse.json({ error: "Complete delivery address is required." }, { status: 400 });
    }

    // 1. Recalculate Subtotal on Server
    let calculatedSubtotal = 0;
    const verifiedOrderItems: Array<{
      variantId?: string;
      productId?: string;
      name: string;
      quantity: number;
      unitPrice: number;
      mrp: number;
    }> = [];

    for (const item of items) {
      const slugKey = item.slug || (item.name ? item.name.toLowerCase().replace(/\s+/g, "-") : "");
      const requestedQty = Math.max(1, Math.min(20, Number(item.quantity) || 1));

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
      const variantId = dbVariant?.id;

      if (!price || price <= 0 || !name) {
        return NextResponse.json(
          { error: `Invalid or unavailable product: ${item.name || slugKey || "unknown"}` },
          { status: 400 }
        );
      }

      if (dbVariant && dbVariant.stock < requestedQty) {
        return NextResponse.json(
          { error: `${name} is out of stock (only ${dbVariant.stock} left).` },
          { status: 400 }
        );
      }

      calculatedSubtotal += price * requestedQty;
      verifiedOrderItems.push({
        variantId,
        productId: dbVariant?.productId || item.productId,
        name,
        quantity: requestedQty,
        unitPrice: price,
        mrp: mrp || price,
      });
    }

    // 2. Validate Coupon & Discount
    let couponDiscount = 0;
    let appliedCouponId: string | undefined = undefined;
    let appliedCouponUsageLimit: number | null = null;

    if (couponCode) {
      const cleanCode = couponCode.trim().toUpperCase();
      const dbCoupon = await db.coupon.findUnique({ where: { code: cleanCode } });

      if (dbCoupon && dbCoupon.active) {
        const now = new Date();
        const validDates = (!dbCoupon.startsAt || now >= dbCoupon.startsAt) && (!dbCoupon.expiresAt || now <= dbCoupon.expiresAt);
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
          appliedCouponUsageLimit = dbCoupon.usageLimit;
          if (dbCoupon.type === "PERCENT") {
            const rawDiscount = (calculatedSubtotal * dbCoupon.value) / 100;
            couponDiscount = dbCoupon.maxDiscount ? Math.min(rawDiscount, dbCoupon.maxDiscount) : rawDiscount;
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

    // 7. Reuse Existing Saved Address or Save New Address
    let savedAddress = address.id
      ? await db.address.findFirst({ where: { id: address.id, userId: user.id } })
      : null;

    if (!savedAddress) {
      savedAddress = await db.address.create({
        data: {
          userId: user.id,
          fullName: address.fullName.trim(),
          phone: address.phone.trim(),
          street: address.street.trim() + (address.landmark ? ` (Near ${address.landmark.trim()})` : ""),
          city: address.city.trim(),
          state: address.state.trim(),
          postalCode: address.postalCode.trim(),
          country: "IN",
        },
      });
    }

    // 8. Order Number
    const orderNumber = `OZ-${Math.floor(100000 + Math.random() * 900000)}`;

    // Fallback Variant
    let fallbackVariant = await db.productVariant.findFirst();

    // 9. Create Order + Transactional Coupon / Influencer Attribution
    const affCookieCode = cookies().get("aff")?.value || null;
    const cleanCouponCode = couponCode ? String(couponCode).trim().toUpperCase() : null;
    const wantWallet = Boolean(isPrepaid && useWallet);

    const txResult = await db.$transaction(async (tx) => {
      let walletApplied = 0;
      if (wantWallet) {
        const locked = await tx.$queryRaw<Array<{ walletBalance: number }>>`
          SELECT "walletBalance" FROM "User" WHERE "id" = ${user.id} FOR UPDATE
        `;
        const availableBalance = Math.max(
          0,
          Math.round(Number(locked[0]?.walletBalance ?? 0) * 100) / 100
        );
        walletApplied = Math.min(finalTotal, availableBalance);
      }

      const remainingOnline = Math.max(
        0,
        Math.round((finalTotal - walletApplied) * 100) / 100
      );
      const paidFullyByWallet = isPrepaid && walletApplied > 0 && remainingOnline === 0;

      const ord = await tx.order.create({
        data: {
          orderNumber,
          userId: user.id,
          addressId: savedAddress.id,
          couponId: appliedCouponId,
          status: "PLACED",
          paymentMode: isPrepaid ? "PREPAID" : "COD",
          subtotal: calculatedSubtotal,
          discount: couponDiscount + prepaidDiscount,
          total: finalTotal,
        },
      });

      for (const item of verifiedOrderItems) {
        const vId = item.variantId || fallbackVariant?.id || "";
        await tx.orderItem.create({
          data: {
            orderId: ord.id,
            variantId: vId,
            quantity: item.quantity,
            price: item.unitPrice,
            mrp: item.mrp,
          },
        });

        // Decrement stock immediately for 100% wallet-paid or COD orders
        if ((paidFullyByWallet || !isPrepaid) && vId) {
          const dec = await tx.productVariant.updateMany({
            where: { id: vId, stock: { gte: item.quantity } },
            data: { stock: { decrement: item.quantity } },
          });
          if (dec.count === 0) {
            throw new Error(`Insufficient stock for ${item.name}`);
          }
          await tx.stockMovement.create({
            data: {
              variantId: vId,
              change: -item.quantity,
              reason: `${paidFullyByWallet ? "Wallet" : "COD"} order #${orderNumber}`,
              orderId: ord.id,
            },
          });
        }
      }

      if (appliedCouponId) {
        const couponUpdated = await tx.coupon.updateMany({
          where: {
            id: appliedCouponId,
            ...(appliedCouponUsageLimit !== null
              ? { usedCount: { lt: appliedCouponUsageLimit } }
              : {}),
          },
          data: { usedCount: { increment: 1 } },
        });
        if (couponUpdated.count === 0) {
          throw new Error("Coupon usage limit reached.");
        }
      }

      await attributeOrderToInfluencer({
        tx,
        orderId: ord.id,
        userId: user.id,
        couponCode: cleanCouponCode,
        affCookieCode,
        subtotal: calculatedSubtotal,
        totalDiscounts: couponDiscount + prepaidDiscount,
        orderTotal: finalTotal,
      });

      if (paidFullyByWallet) {
        await debitWalletInTx(tx, {
          userId: user.id,
          amount: walletApplied,
          reason: "ORDER_PAYMENT",
          orderId: ord.id,
          note: `Paid for order #${orderNumber} using OZELIS Wallet`,
          createdBy: "CUSTOMER",
        });

        await tx.payment.create({
          data: {
            orderId: ord.id,
            method: "WALLET",
            gateway: "WALLET",
            status: "COMPLETED",
            amount: walletApplied,
          },
        });
      } else if (isPrepaid && walletApplied > 0) {
        // Part-wallet, part-Razorpay: wallet row stays PENDING until Razorpay verifies
        await tx.payment.create({
          data: {
            orderId: ord.id,
            method: "WALLET",
            gateway: "WALLET",
            status: "PENDING",
            amount: walletApplied,
          },
        });
      }

      return { ord, walletApplied, remainingOnline, paidFullyByWallet };
    });

    const { ord: order, walletApplied, remainingOnline, paidFullyByWallet } = txResult;

    // 100% WALLET FLOW: Skip Razorpay completely
    if (paidFullyByWallet) {
      await db.cart.updateMany({
        where: { userId: user.id },
        data: { itemsJson: "[]", recoveredAt: new Date() },
      }).catch(() => {});

      await sendOrderConfirmedNotification(order.id).catch(() => {});

      return NextResponse.json({
        success: true,
        paidByWallet: true,
        orderId: order.id,
        orderNumber: order.orderNumber,
        total: finalTotal,
        walletApplied,
      });
    }

    // COD FLOW: Instant completion without gateway
    if (!isPrepaid) {
      await db.payment.create({
        data: {
          orderId: order.id,
          method: "COD",
          amount: finalTotal,
          status: "COD_PENDING",
          gateway: "COD",
        },
      });

      // Clear user's persisted cart after COD order placement
      await db.cart.updateMany({
        where: { userId: user.id },
        data: { itemsJson: "[]", recoveredAt: new Date() },
      }).catch(() => {});

      return NextResponse.json({
        success: true,
        orderId: order.id,
        orderNumber: order.orderNumber,
        isCod: true,
        total: finalTotal,
      });
    }

    // PREPAID FLOW: Create Gateway Order for remainingOnline amount ONLY
    const gatewayOrder = await paymentProvider.createOrder({
      amount: rupeesToPaise(remainingOnline),
      currency: "INR",
      receipt: order.orderNumber,
      notes: { orderId: order.id, orderNumber: order.orderNumber },
    });

    await db.payment.create({
      data: {
        orderId: order.id,
        method: paymentProvider.isMock ? "MOCK" : "RAZORPAY",
        amount: remainingOnline,
        status: "PENDING",
        gateway: paymentProvider.isMock ? "MOCK" : "RAZORPAY",
        gatewayOrderId: gatewayOrder.id,
        razorpayOrderId: gatewayOrder.id,
      },
    });

    const isMock = paymentProvider.isMock || gatewayOrder.isMock;

    return NextResponse.json({
      success: true,
      orderId: order.id,
      orderNumber: order.orderNumber,
      isCod: false,
      isMock,
      gatewayOrderId: gatewayOrder.id,
      amount: remainingOnline,
      walletApplied,
      currency: "INR",
      keyId: gatewayOrder.keyId || "rzp_mock_test_key",
      mockPaymentUrl: isMock
        ? `/mock-payment?orderId=${order.id}&orderNumber=${order.orderNumber}&gatewayOrderId=${gatewayOrder.id}&amount=${remainingOnline}`
        : undefined,
    });
  } catch (error: any) {
    console.error("[Payments Create] Error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to initiate payment" },
      { status: 500 }
    );
  }
}

