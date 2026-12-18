"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { X, Plus, Minus, Trash2, ShoppingBag, Sparkles, ArrowRight, ShieldCheck, Tag, Check, ChevronLeft, ChevronRight } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/Button";
import { CartTierProgress } from "@/components/cart/CartTierProgress";

interface UpsellProduct {
  productId: string;
  name: string;
  slug: string;
  price: number;
  mrp: number;
  stock: number;
  image: string;
  size: string;
  step?: string;
}

export function CartDrawer() {
  const router = useRouter();
  const {
    items,
    itemCount,
    subtotal,
    bundleDiscount,
    bundleEvaluation,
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
  const [catalogProducts, setCatalogProducts] = useState<UpsellProduct[]>([]);
  const sliderRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!isCartOpen) return;
    let active = true;
    fetch("/api/products")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && Array.isArray(data?.products)) {
          setCatalogProducts(data.products);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [isCartOpen]);

  const scrollSlider = (dir: "left" | "right") => {
    if (!sliderRef.current) return;
    sliderRef.current.scrollBy({
      left: dir === "left" ? -170 : 170,
      behavior: "smooth",
    });
  };

  // Dynamic upsell products from Admin catalog, prioritized to reach the next unreached milestone
  const upsellItems = useMemo(() => {
    const cartProductIds = new Set(items.map((i) => i.productId));
    const available = catalogProducts.filter(
      (p) => p.stock > 0 && !cartProductIds.has(p.productId)
    );

    const gap =
      bundleEvaluation.active && bundleEvaluation.nextTier
        ? Math.max(0, bundleEvaluation.valueNeeded || 0)
        : 0;

    return [...available].sort((a, b) => {
      if (gap > 0) {
        const aMeets = a.price >= gap;
        const bMeets = b.price >= gap;
        if (aMeets && !bMeets) return -1;
        if (!aMeets && bMeets) return 1;
        if (aMeets && bMeets) return a.price - b.price; // closest >= gap first
        return b.price - a.price; // closest < gap next
      }
      return a.price - b.price;
    });
  }, [catalogProducts, items, bundleEvaluation]);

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
    <div className="fixed inset-0 z-[60] overflow-hidden" role="dialog" aria-modal="true">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-ink/60 backdrop-blur-xs transition-opacity duration-300"
        onClick={closeCart}
        aria-hidden="true"
      />

      <div className="fixed inset-y-0 right-0 flex w-full max-w-md pl-4 sm:pl-6">
        <div className="relative flex w-full flex-col bg-surface shadow-2xl border-l border-gold/30">
          {/* 1. Ultra-Compact Header */}
          <div className="flex items-center justify-between border-b border-line px-4 py-2.5 bg-canvas-dark shrink-0">
            <div className="flex items-center gap-2">
              <ShoppingBag className="h-4 w-4 text-moss" />
              <h2 className="font-heading text-sm font-bold text-ink">
                Your Bag ({itemCount})
              </h2>
            </div>
            <button
              onClick={closeCart}
              className="flex h-8 w-8 items-center justify-center rounded-full text-ink/70 hover:bg-canvas hover:text-ink active:scale-90 transition-all"
              aria-label="Close cart"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* 2. Sticky Cart Tier Locking Progress Bar (only when bag has items and enabled in Admin) */}
          {bundleEvaluation.active && items.length > 0 && (
            <div className="bg-canvas px-3.5 py-2 border-b border-line shrink-0">
              <CartTierProgress evaluation={bundleEvaluation} itemCount={itemCount} />
            </div>
          )}

          {/* Scrollable Drawer Body (Items + Upsells + Checkout) */}
          <div className="flex-1 overflow-y-auto no-scrollbar">

            {/* 3. Items List or Empty State */}
            <div className="px-4 py-4 space-y-4">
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
                {/* 3a. Items currently in bag */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between px-0.5">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-moss">
                      In Your Bag ({itemCount})
                    </span>
                  </div>
                  {items.map((item) => (
                    <div
                      key={item.id}
                      className="flex gap-3.5 rounded-2xl border-2 border-moss/25 bg-moss/[0.03] p-3 shadow-xs transition-all"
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
                      <div className="flex flex-1 min-w-0 flex-col justify-between">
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

                {/* 4. Remaining Products Continuous Horizontal Slider */}
                {upsellItems.length > 0 && (
                  <div className="mt-2 rounded-2xl border border-dashed border-gold/45 bg-beige-50/70 p-3 relative group/slider">
                    <div className="flex items-center justify-between mb-2 px-0.5">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-gold-dark">
                        Add More to Unlock
                      </span>
                      {upsellItems.length > 2 && (
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => scrollSlider("left")}
                            className="h-6 w-6 flex items-center justify-center rounded-full border border-line bg-white text-ink/70 hover:text-moss hover:border-moss transition-colors"
                            aria-label="Scroll products left"
                          >
                            <ChevronLeft className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => scrollSlider("right")}
                            className="h-6 w-6 flex items-center justify-center rounded-full border border-line bg-white text-ink/70 hover:text-moss hover:border-moss transition-colors"
                            aria-label="Scroll products right"
                          >
                            <ChevronRight className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      )}
                    </div>
                    <div
                      ref={sliderRef}
                      className="flex gap-2.5 overflow-x-auto scroll-smooth no-scrollbar pb-1"
                    >
                      {upsellItems.map((up) => (
                        <div
                          key={up.productId}
                          className="w-[148px] shrink-0 rounded-xl border border-line bg-white p-2.5 flex flex-col justify-between gap-2 shadow-xs"
                        >
                          <div className="space-y-1.5">
                            <div className="relative h-20 w-full overflow-hidden rounded-lg bg-canvas-dark border border-line/60">
                              <Image
                                src={up.image}
                                alt={up.name}
                                fill
                                sizes="140px"
                                quality={75}
                                className="object-contain p-1.5"
                              />
                            </div>
                            <p className="text-[11px] font-bold text-ink line-clamp-2 leading-tight">
                              {up.name}
                            </p>
                            <div className="flex items-center gap-1.5">
                              <span className="text-xs font-bold text-moss">₹{up.price}</span>
                              <span className="text-[10px] text-muted line-through">₹{up.mrp}</span>
                            </div>
                          </div>

                          <button
                            type="button"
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
                            className="w-full rounded-lg bg-moss/10 hover:bg-moss text-moss hover:text-white py-1.5 text-[11px] font-bold transition-all active:scale-95 border border-moss/20"
                          >
                            + Add
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}
            </div>

            {/* 6. Scrollable Checkout Block */}
            {items.length > 0 && (
              <div className="border-t border-line bg-white px-4 py-4 pb-6 sm:pb-4 space-y-3">
                {/* Price Breakdown */}
                <div className="space-y-1.5 text-xs">
                  <div className="flex justify-between text-muted">
                    <span>Subtotal</span>
                    <span className="tabular-nums font-medium text-ink">₹{subtotal}</span>
                  </div>
                  {bundleDiscount > 0 && (
                    <div className="flex justify-between text-moss font-semibold">
                      <span>Bundle Deal Savings</span>
                      <span className="tabular-nums">-₹{bundleDiscount}</span>
                    </div>
                  )}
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

                {/* Action Button */}
                <Button
                  onClick={handleProceedToCheckout}
                  size="lg"
                  className="w-full shadow-gold hover:shadow-lg text-sm tracking-wide font-bold"
                >
                  <span>Proceed to Checkout</span>
                  <ArrowRight className="h-4 w-4 ml-1.5" />
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

