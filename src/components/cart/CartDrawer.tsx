"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { X, Plus, Minus, Trash2, ShoppingBag, Sparkles, ArrowRight, ShieldCheck, Tag, Check } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/Button";

// All 4 core OZELIS products for dynamic upsell
const ALL_UPSELL_PRODUCTS = [
  {
    productId: "cmwpzlutx00026twk1oop8ps7",
    name: "Rice Water & Amino Acid Face Wash",
    slug: "rice-water-amino-acid-face-wash",
    price: 549,
    mrp: 749,
    image: "/images/products/p-1.webp",
    size: "150 ml",
    step: "01 Cleanse",
  },
  {
    productId: "cmwpzluuh00096twkskdqfw6g",
    name: "PDRN & Multi-Peptide Face Serum",
    slug: "pdrn-multi-peptide-glass-skin-serum",
    price: 899,
    mrp: 1299,
    image: "/images/products/p-2.webp",
    size: "30 ml",
    step: "02 Treat",
  },
  {
    productId: "cmwpzluum000g6twkpek6bizz",
    name: "Rice Ferment Cloud Moisturizer",
    slug: "rice-ferment-ceramide-cloud-moisturizer",
    price: 749,
    mrp: 999,
    image: "/images/products/p-3.webp",
    size: "50 g",
    step: "03 Moisturise",
  },
  {
    productId: "cmwpzluus000n6twkflpa2ylp",
    name: "Rice Ferment Invisible Sunscreen SPF 50+",
    slug: "rice-ferment-ectoin-sunscreen-spf50",
    price: 699,
    mrp: 899,
    image: "/images/products/p-4.webp",
    size: "50 ml",
    step: "04 Protect",
  },
];

export function CartDrawer() {
  const router = useRouter();
  const {
    items,
    itemCount,
    subtotal,
    discountAmount,
    total,
    isCartOpen,
    closeCart,
    updateQuantity,
    removeItem,
    addItem,
    coupon,
    couponError,
    applyCoupon,
    removeCoupon,
    freeShippingThreshold,
    amountNeededForFreeShipping,
    isFreeShipping,
  } = useCart();

  const { user, openLoginModal } = useAuth();
  const [couponInput, setCouponInput] = useState("");
  const [isApplyingCoupon, setIsApplyingCoupon] = useState(false);

  // Filter 1-2 upsell products not currently in the bag
  const cartProductIds = new Set(items.map((i) => i.productId));
  const upsellItems = ALL_UPSELL_PRODUCTS.filter(
    (p) => !cartProductIds.has(p.productId)
  ).slice(0, 2);

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    setIsApplyingCoupon(true);
    await applyCoupon(couponInput);
    setIsApplyingCoupon(false);
  };

  const handleProceedToCheckout = () => {
    closeCart();
    if (!user) {
      // Login is required - block checkout and show Login modal
      openLoginModal("/checkout");
    } else {
      router.push("/checkout");
    }
  };

  if (!isCartOpen) return null;

  // Free shipping progress percentage
  const freeShippingPercent = Math.min(
    100,
    Math.round((subtotal / freeShippingThreshold) * 100)
  );

  return (
    <div className="fixed inset-0 z-50 overflow-hidden" role="dialog" aria-modal="true">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-ink/60 backdrop-blur-xs transition-opacity duration-300"
        onClick={closeCart}
        aria-hidden="true"
      />

      <div className="fixed inset-y-0 right-0 flex max-w-full pl-6">
        <div className="relative flex w-screen max-w-md flex-col bg-surface shadow-2xl border-l border-gold/30">
          {/* 1. Header */}
          <div className="flex items-center justify-between border-b border-line px-5 py-4 bg-canvas-dark">
            <div className="flex items-center gap-2.5">
              <ShoppingBag className="h-5 w-5 text-moss" />
              <h2 className="font-heading text-lg font-bold text-ink">
                Your Bag ({itemCount})
              </h2>
            </div>
            <button
              onClick={closeCart}
              className="flex h-9 w-9 items-center justify-center rounded-full text-ink/70 hover:bg-canvas hover:text-ink active:scale-90 transition-all"
              aria-label="Close cart"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* 2. Free Shipping Progress Bar */}
          <div className="bg-canvas px-5 py-3 border-b border-line">
            <div className="flex items-center justify-between text-xs font-semibold mb-1.5">
              {isFreeShipping ? (
                <span className="text-moss flex items-center gap-1.5">
                  <Check className="h-3.5 w-3.5 text-gold-dark stroke-[3]" />
                  <span>Congratulations! You unlocked FREE Delivery</span>
                </span>
              ) : (
                <span className="text-ink">
                  Add <span className="text-gold-dark font-bold">₹{amountNeededForFreeShipping}</span> more for <span className="font-bold text-moss">FREE Delivery</span>
                </span>
              )}
              <span className="text-[11px] text-muted">{freeShippingPercent}%</span>
            </div>
            <div className="h-2 w-full rounded-full bg-line overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-gold via-[#E8CA82] to-moss transition-all duration-500 ease-out"
                style={{ width: `${freeShippingPercent}%` }}
              />
            </div>
          </div>

          {/* 3. Items List or Empty State */}
          <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4 no-scrollbar">
            {items.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center text-center py-12">
                <div className="relative h-20 w-20 rounded-full bg-canvas-dark flex items-center justify-center mb-4 border border-line">
                  <ShoppingBag className="h-9 w-9 text-muted/60" />
                </div>
                <h3 className="font-heading text-base font-bold text-ink">Your bag is empty</h3>
                <p className="text-xs text-muted max-w-xs mt-1 mb-6">
                  Explore our luxury botanical ritual powered by Rice Ferment, PDRN & Ceramides.
                </p>
                <Button onClick={closeCart} size="md">
                  Explore Rituals
                </Button>
              </div>
            ) : (
              <>
                <div className="space-y-3.5">
                  {items.map((item) => (
                    <div
                      key={item.id}
                      className="flex gap-3.5 rounded-2xl border border-line/80 bg-white p-3.5 shadow-xs transition-all hover:border-gold/40"
                    >
                      {/* Thumbnail */}
                      <Link
                        href={`/products/${item.slug}`}
                        onClick={closeCart}
                        className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-canvas-dark border border-line flex items-center justify-center p-1"
                      >
                        <Image
                          src={item.image}
                          alt={item.name}
                          fill
                          sizes="80px"
                          className="object-contain p-1"
                        />
                      </Link>

                      {/* Info & Quantity */}
                      <div className="flex flex-1 flex-col justify-between">
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <Link
                              href={`/products/${item.slug}`}
                              onClick={closeCart}
                              className="font-heading text-xs sm:text-sm font-bold text-ink hover:text-moss line-clamp-1"
                            >
                              {item.name}
                            </Link>
                            <button
                              onClick={() => removeItem(item.id)}
                              className="text-muted hover:text-sale p-0.5 transition-colors"
                              aria-label={`Remove ${item.name}`}
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                          {item.size && (
                            <span className="text-[11px] text-muted font-medium">
                              Volume: {item.size}
                            </span>
                          )}
                        </div>

                        <div className="flex items-center justify-between pt-2">
                          {/* Stepper */}
                          <div className="flex items-center rounded-lg border border-line bg-canvas h-7">
                            <button
                              onClick={() => updateQuantity(item.id, -1)}
                              className="flex h-7 w-7 items-center justify-center text-ink hover:text-moss transition-colors active:scale-90"
                              aria-label="Decrease quantity"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="w-7 text-center text-xs font-bold tabular-nums text-ink">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() => updateQuantity(item.id, 1)}
                              className="flex h-7 w-7 items-center justify-center text-ink hover:text-moss transition-colors active:scale-90"
                              aria-label="Increase quantity"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>

                          {/* Price */}
                          <div className="text-right">
                            <span className="text-xs sm:text-sm font-bold text-ink tabular-nums">
                              ₹{item.price * item.quantity}
                            </span>
                            {item.mrp && item.mrp > item.price && (
                              <span className="block text-[10px] text-muted line-through tabular-nums">
                                ₹{item.mrp * item.quantity}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* 4. Upsell: "Complete your routine" */}
                {upsellItems.length > 0 && (
                  <div className="mt-5 rounded-2xl border border-gold/30 bg-[#FFFDF9] p-3.5 space-y-2.5">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-moss">
                      <Sparkles className="h-3.5 w-3.5 text-gold-dark" />
                      <span>Complete your routine</span>
                    </div>

                    <div className="space-y-2">
                      {upsellItems.map((up) => (
                        <div
                          key={up.productId}
                          className="flex items-center justify-between gap-2 rounded-xl bg-white p-2 border border-line/70"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-lg bg-canvas-dark border border-line/60">
                              <Image
                                src={up.image}
                                alt={up.name}
                                fill
                                sizes="44px"
                                className="object-contain p-1"
                              />
                            </div>
                            <div className="min-w-0">
                              <p className="text-xs font-bold text-ink truncate">{up.name}</p>
                              <div className="flex items-center gap-2">
                                <span className="text-xs font-bold text-moss">₹{up.price}</span>
                                <span className="text-[10px] text-muted line-through">₹{up.mrp}</span>
                              </div>
                            </div>
                          </div>

                          <button
                            onClick={() =>
                              addItem({
                                id: `${up.productId}-default`,
                                productId: up.productId,
                                name: up.name,
                                slug: up.slug,
                                price: up.price,
                                mrp: up.mrp,
                                image: up.image,
                                size: up.size,
                                quantity: 1,
                              })
                            }
                            className="shrink-0 rounded-lg bg-moss/10 hover:bg-moss text-moss hover:text-white px-2.5 py-1 text-xs font-bold transition-all active:scale-95 border border-moss/20"
                          >
                            + Add
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* 5. Coupon Code Input */}
                <div className="mt-4 pt-3 border-t border-line">
                  {coupon ? (
                    <div className="flex items-center justify-between rounded-xl bg-moss/10 border border-moss/30 p-2.5 text-xs">
                      <div className="flex items-center gap-2">
                        <Tag className="h-4 w-4 text-moss" />
                        <div>
                          <span className="font-bold text-moss tracking-wider">{coupon.code}</span>
                          <span className="text-[11px] text-muted ml-2">(-₹{discountAmount})</span>
                        </div>
                      </div>
                      <button
                        onClick={removeCoupon}
                        className="text-xs text-sale font-bold hover:underline"
                      >
                        Remove
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleApplyCoupon} className="space-y-1">
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={couponInput}
                          onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                          placeholder="Coupon Code (e.g. FIRST10)"
                          className="flex-1 rounded-xl border border-line bg-canvas px-3 py-2 text-xs uppercase tracking-wider text-ink focus:border-moss focus:outline-none"
                        />
                        <button
                          type="submit"
                          disabled={isApplyingCoupon || !couponInput.trim()}
                          className="rounded-xl bg-moss px-4 py-2 text-xs font-bold text-white hover:bg-moss-light disabled:opacity-50 transition-colors"
                        >
                          {isApplyingCoupon ? "..." : "Apply"}
                        </button>
                      </div>
                      {couponError && (
                        <p className="text-[11px] text-sale font-medium px-1">{couponError}</p>
                      )}
                    </form>
                  )}
                </div>
              </>
            )}
          </div>

          {/* 6. Footer Checkout Block */}
          {items.length > 0 && (
            <div className="border-t border-line bg-white p-5 space-y-3.5 shadow-float">
              {/* Price Breakdown */}
              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between text-muted">
                  <span>Subtotal</span>
                  <span className="tabular-nums font-medium text-ink">₹{subtotal}</span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-moss font-semibold">
                    <span>Coupon Discount</span>
                    <span className="tabular-nums">-₹{discountAmount}</span>
                  </div>
                )}
                <div className="flex justify-between text-muted">
                  <span>Shipping</span>
                  <span className="tabular-nums font-medium text-ink">
                    {isFreeShipping ? (
                      <span className="text-moss font-bold uppercase text-[11px]">FREE</span>
                    ) : (
                      "₹49"
                    )}
                  </span>
                </div>
                <div className="flex justify-between text-sm font-bold text-ink pt-2 border-t border-line">
                  <span>Total Amount</span>
                  <span className="tabular-nums text-base text-moss">₹{total + (isFreeShipping ? 0 : 49)}</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-2">
                <Button
                  onClick={handleProceedToCheckout}
                  size="lg"
                  className="w-full shadow-gold hover:shadow-lg text-sm tracking-wide font-bold"
                >
                  <span>Proceed to Checkout</span>
                  <ArrowRight className="h-4 w-4 ml-1.5" />
                </Button>

                <button
                  type="button"
                  onClick={closeCart}
                  className="w-full text-center py-2 text-xs font-semibold text-muted hover:text-ink transition-colors"
                >
                  Continue Shopping
                </button>
              </div>

              {/* Trust badge */}
              <div className="flex items-center justify-center gap-1.5 text-[10px] text-muted pt-1">
                <ShieldCheck className="h-3.5 w-3.5 text-moss" />
                <span>100% Authentic • Secure Checkout • Cash on Delivery</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

