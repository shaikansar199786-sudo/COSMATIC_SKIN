"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Trash2, Plus, Minus, Tag, ShoppingBag, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { useCart } from "@/context/CartContext";
import { usePublicSettings } from "@/context/PublicSettingsContext";
import { calculateOrderPricing } from "@/lib/pricing";
import { siteConfig } from "@/lib/site";
import { CartTierProgress } from "@/components/cart/CartTierProgress";

export function BagView() {
  const { success, error } = useToast();
  const { pricingSettings } = usePublicSettings();
  const {
    items,
    itemCount,
    subtotal,
    bundleDiscount,
    bundleEvaluation,
    coupon,
    couponError,
    updateQuantity,
    removeItem,
    applyCoupon,
    removeCoupon,
  } = useCart();

  const [couponCode, setCouponCode] = useState("");

  const totalMrp = items.reduce(
    (sum, item) => sum + (item.mrp && item.mrp > item.price ? item.mrp : item.price) * item.quantity,
    0
  );
  const mrpDiscount = Math.max(0, totalMrp - subtotal);

  const pricing = calculateOrderPricing({
    subtotal,
    offerDiscount: bundleDiscount,
    couponDiscount: coupon ? coupon.discountAmount : 0,
    paymentMode: "PREPAID",
    settings: pricingSettings,
  });

  const totalSavings = mrpDiscount + pricing.offerDiscount + pricing.couponDiscount;

  const handleApplyCoupon = async (code: string) => {
    const clean = code.trim().toUpperCase();
    if (!clean) return;
    const ok = await applyCoupon(clean);
    if (ok) {
      success(`Applied coupon ${clean}`);
      setCouponCode("");
    } else {
      error(couponError || "Invalid or expired coupon code");
    }
  };

  if (!items.length) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-brand/10 text-brand mb-4">
          <ShoppingBag className="h-10 w-10" />
        </div>
        <h2 className="font-heading text-2xl font-bold text-ink">Your bag is empty</h2>
        <p className="text-xs text-muted mt-1">
          Explore our botanical skincare formulations and start your ritual.
        </p>
        <Link href="/products" className="mt-6 inline-block">
          <Button size="lg">Explore Formulations</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8 pb-20 md:pb-12">
      <h1 className="font-heading text-2xl sm:text-3xl font-bold text-ink mb-6">
        Shopping Bag ({items.length} {items.length === 1 ? "Item" : "Items"})
      </h1>

      {bundleEvaluation.active && (
        <div className="mb-6">
          <CartTierProgress evaluation={bundleEvaluation} itemCount={itemCount} />
        </div>
      )}

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        {/* Left Column: Items List */}
        <div className="lg:col-span-2 space-y-4">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex gap-4 rounded-2xl border border-line bg-surface p-4 shadow-soft"
            >
              <div className="relative h-28 w-24 shrink-0 overflow-hidden rounded-xl bg-canvas border border-line">
                <Image
                  src={item.image || "/images/products/ozelis-face-wash.webp"}
                  alt={item.name}
                  fill
                  className="object-cover"
                />
              </div>

              <div className="flex flex-1 flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-semibold text-ink line-clamp-1">
                      <Link href={`/products/${item.slug}`}>{item.name}</Link>
                    </h3>
                    <button
                      onClick={() => {
                        removeItem(item.id);
                        success("Item removed from bag");
                      }}
                      className="text-muted hover:text-sale p-1 min-h-[44px] min-w-[44px] flex items-center justify-center -m-2"
                      aria-label="Remove item"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  {item.size && (
                    <p className="text-xs text-muted mt-0.5">
                      Size: <span className="font-bold text-ink">{item.size}</span>
                    </p>
                  )}

                  <div className="flex items-baseline gap-2 mt-2 tabular-nums">
                    <span className="text-sm font-bold text-ink">₹{item.price}</span>
                    {item.mrp && item.mrp > item.price && (
                      <span className="text-xs text-muted line-through">₹{item.mrp}</span>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-end border-t border-line pt-2 mt-2">
                  <div className="flex items-center gap-2 rounded-full border border-line bg-canvas p-1 tabular-nums">
                    <button
                      onClick={() => updateQuantity(item.id, -1)}
                      aria-label="Decrease quantity"
                      className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-surface text-ink active:scale-95"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="w-6 text-center text-xs font-bold text-ink">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() => updateQuantity(item.id, 1)}
                      aria-label="Increase quantity"
                      className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-surface text-ink active:scale-95"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Right Column: Coupons & Price Breakdown */}
        <div className="space-y-4">
          <div className="rounded-2xl border border-line bg-surface p-4 shadow-soft">
            <div className="flex items-center gap-2 mb-2">
              <Tag className="h-4 w-4 text-brand" />
              <span className="text-xs font-bold uppercase tracking-wider text-ink">
                Coupons & Discounts
              </span>
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Enter coupon code"
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                className="flex-1 rounded-xl border border-line bg-canvas px-3 py-2 text-xs uppercase font-bold text-ink focus:border-brand focus:outline-none min-h-[44px]"
              />
              <button
                onClick={() => handleApplyCoupon(couponCode)}
                className="rounded-xl bg-ink px-4 py-2 text-xs font-semibold text-white hover:bg-black min-h-[44px]"
              >
                Apply
              </button>
            </div>

            {coupon && (
              <div className="mt-2.5 flex items-center justify-between rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs text-emerald-900">
                <span className="font-semibold">
                  {coupon.code} applied (-₹{pricing.couponDiscount})
                </span>
                <button
                  onClick={removeCoupon}
                  className="text-emerald-800 hover:text-emerald-950 p-1"
                  aria-label="Remove coupon"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            )}

            <div className="mt-3 space-y-1.5">
              <p className="text-[10px] text-muted font-bold uppercase tracking-wider">
                Available Offer:
              </p>
              <button
                onClick={() => handleApplyCoupon(siteConfig.welcomeCouponCode)}
                className="w-full flex items-center justify-between rounded-lg border border-gold/30 bg-gold/5 p-2.5 text-left hover:border-gold min-h-[44px]"
              >
                <div>
                  <span className="text-xs font-bold text-brand">
                    {siteConfig.welcomeCouponCode}
                  </span>
                  <p className="text-[10px] text-muted">10% OFF on your order</p>
                </div>
                <span className="text-[10px] font-bold text-brand">APPLY</span>
              </button>
            </div>
          </div>

          <div className="rounded-2xl border border-line bg-surface p-5 shadow-soft space-y-3">
            <h3 className="font-heading text-base font-bold text-ink">Price Details</h3>
            <div className="space-y-2 text-xs divide-y divide-line tabular-nums">
              <div className="flex justify-between pt-1 text-muted">
                <span>Total MRP</span>
                <span>₹{totalMrp}</span>
              </div>
              {mrpDiscount > 0 && (
                <div className="flex justify-between pt-2 text-emerald-800">
                  <span>Discount on MRP</span>
                  <span>-₹{mrpDiscount}</span>
                </div>
              )}
              {coupon && pricing.couponDiscount > 0 && (
                <div className="flex justify-between pt-2 text-brand font-semibold">
                  <span>Coupon Discount ({coupon.code})</span>
                  <span>-₹{pricing.couponDiscount}</span>
                </div>
              )}
              {pricing.prepaidDiscount > 0 && (
                <div className="flex justify-between pt-2 text-emerald-800 font-medium">
                  <span>Online Payment Savings ({pricingSettings.prepaidDiscountPercent}%)</span>
                  <span>-₹{pricing.prepaidDiscount}</span>
                </div>
              )}
              <div className="flex justify-between pt-2 text-muted">
                <span>Delivery Fee</span>
                {pricing.deliveryFee === 0 ? (
                  <span className="font-bold text-emerald-800">FREE</span>
                ) : (
                  <span>₹{pricing.deliveryFee}</span>
                )}
              </div>
              <div className="flex justify-between pt-3 text-sm font-bold text-ink">
                <span>Estimated Prepaid Total</span>
                <span>₹{pricing.total}</span>
              </div>
            </div>

            {totalSavings > 0 && (
              <div className="rounded-xl bg-emerald-50 p-2.5 text-center text-xs font-bold text-emerald-900 border border-emerald-200">
                You are saving ₹{totalSavings + pricing.prepaidDiscount} with online payment
              </div>
            )}

            <Link href="/checkout" className="block pt-2">
              <Button size="lg" className="w-full min-h-[44px] shadow-md hover:shadow-lg">
                Proceed to Checkout
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default BagView;
