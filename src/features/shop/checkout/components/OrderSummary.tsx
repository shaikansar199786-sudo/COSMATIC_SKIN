"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AlertCircle, Check, Trash2, X } from "lucide-react";
import type { AppliedCoupon, CartItem } from "@/context/CartContext";
import { Button } from "@/components/ui/Button";
import { formatPrice } from "@/lib/utils";
import type { PaymentMode } from "./types";

interface OrderSummaryProps {
  items: CartItem[];
  itemCount: number;
  subtotal: number;
  coupon: AppliedCoupon | null;
  couponDiscount: number;
  prepaidDiscount: number;
  shippingFee: number;
  codFee: number;
  finalTotal: number;
  prepaidDiscountPercent?: number;
  paymentMode: PaymentMode;
  isSubmitting: boolean;
  hasOutOfStock: boolean;
  onRemoveItem: (id: string) => void;
  onApplyCoupon: (code: string) => Promise<boolean>;
  onRemoveCoupon: () => void;
  onPlaceOrder: () => void;
  showCta?: boolean;
  walletBalance?: number;
  useWallet?: boolean;
  onToggleWallet?: (checked: boolean) => void;
  walletApplied?: number;
  payableTotal?: number;
}

export function OrderSummary({
  items,
  itemCount,
  subtotal,
  coupon,
  couponDiscount,
  prepaidDiscount,
  shippingFee,
  codFee,
  finalTotal,
  prepaidDiscountPercent = 10,
  paymentMode,
  isSubmitting,
  hasOutOfStock,
  onRemoveItem,
  onApplyCoupon,
  onRemoveCoupon,
  onPlaceOrder,
  showCta = true,
  walletBalance = 0,
  useWallet = false,
  onToggleWallet,
  walletApplied = 0,
  payableTotal,
}: OrderSummaryProps) {
  const [couponInput, setCouponInput] = useState("");
  const [couponLoading, setCouponLoading] = useState(false);
  const [couponErrorMsg, setCouponErrorMsg] = useState<string | null>(null);

  const handleApply = async (codeToApply: string) => {
    const clean = codeToApply.trim().toUpperCase();
    if (!clean) return;
    setCouponLoading(true);
    setCouponErrorMsg(null);
    const ok = await onApplyCoupon(clean);
    setCouponLoading(false);
    if (ok) {
      setCouponInput("");
    } else {
      setCouponErrorMsg("Invalid, expired, or ineligible promo code.");
    }
  };

  const handleSubmitCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    await handleApply(couponInput);
  };

  return (
    <aside aria-label="Order summary" className="space-y-4">
      <div className="rounded-xl border border-[#E5EAE7] bg-white p-5 sm:p-6 space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-ink">Order summary</h2>
          <span className="text-xs text-muted tabular-nums">
            {itemCount} {itemCount === 1 ? "item" : "items"}
          </span>
        </div>

        {/* Items List */}
        <div className="max-h-72 overflow-y-auto divide-y divide-[#EEF2EF] pr-1">
          {items.map((item) => {
            const isOutOfStock = item.stock !== undefined && item.stock <= 0;
            const imgSrc = item.image || "/images/products/ozelis-face-wash.webp";
            return (
              <div key={item.id} className="py-3 first:pt-0 last:pb-0 space-y-2">
                <div className="flex items-start gap-3">
                  <div className="relative h-14 w-14 shrink-0 rounded-lg border border-[#E5EAE7] bg-[#F6F8F7] overflow-hidden">
                    <Image
                      src={imgSrc}
                      alt={item.name}
                      fill
                      sizes="56px"
                      className="object-cover"
                    />
                  </div>

                  <div className="flex-1 min-w-0">
                    <p className="text-xs sm:text-sm font-semibold text-ink leading-snug line-clamp-2">
                      {item.name}
                    </p>
                    <p className="text-[11px] text-muted mt-0.5">
                      {item.size ? `${item.size} · ` : ""}Qty {item.quantity}
                    </p>
                  </div>

                  <div className="text-right tabular-nums shrink-0">
                    <p className="text-xs sm:text-sm font-semibold text-ink">
                      {formatPrice(item.price * item.quantity)}
                    </p>
                    {item.mrp && item.mrp > item.price && (
                      <p className="text-[11px] text-muted line-through mt-0.5">
                        {formatPrice(item.mrp * item.quantity)}
                      </p>
                    )}
                  </div>
                </div>

                {isOutOfStock && (
                  <div
                    role="alert"
                    className="flex items-center justify-between gap-2 rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-800"
                  >
                    <span className="flex items-center gap-1.5 font-medium">
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      Out of stock — remove to continue
                    </span>
                    <button
                      type="button"
                      onClick={() => onRemoveItem(item.id)}
                      className="inline-flex items-center gap-1 font-semibold text-red-700 hover:underline px-1.5"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Remove
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Promo code */}
        <div className="pt-4 border-t border-[#EEF2EF] space-y-2.5">
          <form onSubmit={handleSubmitCoupon} className="flex gap-2">
            <input
              type="text"
              aria-label="Promo code"
              placeholder="Promo code"
              value={couponInput}
              onChange={(e) => {
                setCouponInput(e.target.value.toUpperCase());
                setCouponErrorMsg(null);
              }}
              className="flex-1 h-10 px-3.5 rounded-lg border border-[#DCE3DF] bg-white text-xs font-medium text-ink placeholder:text-muted focus:outline-none focus:border-[#2E6F40]"
            />
            <button
              type="submit"
              disabled={couponLoading || !couponInput.trim()}
              className="h-10 px-4 rounded-lg border border-[#DCE3DF] bg-white text-xs font-semibold text-ink hover:bg-gray-50 disabled:opacity-50 transition-colors"
            >
              {couponLoading ? "..." : "Apply"}
            </button>
          </form>

          {couponErrorMsg && (
            <p role="alert" className="text-[11px] font-medium text-red-600">
              {couponErrorMsg}
            </p>
          )}

          {coupon && (
            <div className="flex items-center justify-between gap-2 rounded-lg bg-[#E7EFE9] px-3 py-2 text-xs text-[#2E6F40]">
              <span className="flex items-center gap-1.5 font-medium truncate">
                <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                {coupon.code} applied
              </span>
              <button
                type="button"
                onClick={onRemoveCoupon}
                aria-label={`Remove coupon ${coupon.code}`}
                className="text-[#2E6F40] hover:text-[#162B1F] p-0.5"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>

        {/* Price Breakup */}
        <div className="pt-4 border-t border-[#EEF2EF] space-y-2 text-xs">
          <div className="flex justify-between text-muted">
            <span>Subtotal</span>
            <span className="font-medium text-ink tabular-nums">
              {formatPrice(subtotal)}
            </span>
          </div>

          {coupon && couponDiscount > 0 && (
            <div className="flex justify-between text-[#2E6F40] font-medium">
              <span>Promo discount ({coupon.code})</span>
              <span className="tabular-nums">- {formatPrice(couponDiscount)}</span>
            </div>
          )}

          {paymentMode === "PREPAID" && prepaidDiscount > 0 && (
            <div className="flex justify-between text-[#2E6F40] font-medium">
              <span>Prepaid {prepaidDiscountPercent}% savings</span>
              <span className="tabular-nums">- {formatPrice(prepaidDiscount)}</span>
            </div>
          )}

          <div className="flex justify-between text-muted">
            <span>Delivery</span>
            <span className="font-medium text-[#2E6F40]">
              {shippingFee === 0 ? "Free" : formatPrice(shippingFee)}
            </span>
          </div>

          {paymentMode === "COD" && (
            <div className="flex justify-between text-muted">
              <span>COD handling fee</span>
              <span className="font-medium text-ink tabular-nums">
                + {formatPrice(codFee)}
              </span>
            </div>
          )}

          {walletBalance > 0 && paymentMode === "PREPAID" && onToggleWallet && (
            <label className="flex items-center justify-between gap-3 rounded-lg border border-[#DCE6DF] bg-[#F7F5F3] px-3 py-2.5 cursor-pointer">
              <div className="min-w-0">
                <span className="block text-xs font-semibold text-[#162B1F]">
                  Use wallet balance
                </span>
                <span className="block text-[11px] text-muted tabular-nums">
                  Available: {formatPrice(walletBalance)}
                </span>
              </div>
              <input
                type="checkbox"
                checked={useWallet}
                onChange={(e) => onToggleWallet(e.target.checked)}
                className="h-5 w-5 accent-[#162B1F] rounded cursor-pointer"
              />
            </label>
          )}

          {walletApplied > 0 && (
            <div className="flex justify-between text-[#2E6F40] font-medium">
              <span>OZELIS Wallet used</span>
              <span className="tabular-nums">- {formatPrice(walletApplied)}</span>
            </div>
          )}

          <div className="pt-3 border-t border-[#EEF2EF] flex justify-between items-baseline">
            <div>
              <span className="text-base font-semibold text-ink block">
                {walletApplied > 0 ? "Amount to pay" : "Total"}
              </span>
              <span className="text-[11px] text-muted">
                Inclusive of all applicable taxes
              </span>
            </div>
            <span className="text-xl font-semibold text-ink tabular-nums">
              {formatPrice(payableTotal !== undefined ? payableTotal : finalTotal)}
            </span>
          </div>
        </div>

        {/* Desktop CTA */}
        {showCta && (
          <Button
            type="button"
            onClick={onPlaceOrder}
            disabled={isSubmitting || hasOutOfStock}
            isLoading={isSubmitting}
            className="w-full h-11 rounded-lg bg-[#3B6249] hover:bg-[#162B1F] text-white font-medium text-xs sm:text-sm transition-colors"
          >
            Place order · {formatPrice(finalTotal)}
          </Button>
        )}

        <p className="text-[11px] text-muted text-center leading-relaxed">
          By placing your order, you agree to our{" "}
          <Link href="/terms" className="underline hover:text-ink">
            Terms of use
          </Link>{" "}
          and{" "}
          <Link href="/privacy" className="underline hover:text-ink">
            Privacy policy
          </Link>
          .
        </p>
      </div>

      {/* Bottom Trust Card */}
      <div className="rounded-xl border border-[#E5EAE7] bg-white p-5 space-y-2.5 text-xs text-[#4A5550]">
        <div className="flex items-center gap-2">
          <Check className="h-3.5 w-3.5 text-[#2E6F40] shrink-0" aria-hidden="true" />
          <span>Secure, encrypted payments</span>
        </div>
        <div className="flex items-center gap-2">
          <Check className="h-3.5 w-3.5 text-[#2E6F40] shrink-0" aria-hidden="true" />
          <span>Easy 7-day returns</span>
        </div>
        <div className="flex items-center gap-2">
          <Check className="h-3.5 w-3.5 text-[#2E6F40] shrink-0" aria-hidden="true" />
          <span>Thoughtfully packed, delivered with care</span>
        </div>
      </div>
    </aside>
  );
}
