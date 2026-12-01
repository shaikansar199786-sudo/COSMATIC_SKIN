import { siteConfig } from "@/lib/site";

export interface PricingSettings {
  freeDeliveryThreshold: number;
  deliveryFee: number;
  codFee: number;
  prepaidDiscountPercent: number;
  lowStockDefault: number;
}

export const DEFAULT_PRICING_SETTINGS: PricingSettings = {
  freeDeliveryThreshold: siteConfig.freeDeliveryThreshold,
  deliveryFee: siteConfig.shippingFee,
  codFee: siteConfig.codFee,
  prepaidDiscountPercent: siteConfig.prepaidDiscountPercent,
  lowStockDefault: siteConfig.lowStockDefault,
};

export interface PricingInput {
  subtotal: number;
  offerDiscount?: number;
  couponDiscount?: number;
  paymentMode?: "PREPAID" | "COD";
  settings?: Partial<PricingSettings>;
}

export interface OrderPricingBreakdown {
  subtotal: number;
  offerDiscount: number;
  couponDiscount: number;
  prepaidDiscount: number;
  deliveryFee: number;
  codFee: number;
  total: number;
  onlineSavingsAmount: number;
  freeDeliveryThreshold: number;
  prepaidDiscountPercent: number;
  isFreeDelivery: boolean;
}

/**
 * Centralized OZELIS pricing calculation.
 *
 * Discount Stacking Policy:
 * - Offer discounts and coupon discounts stack up to `subtotal`.
 * - Prepaid discount (e.g. 10%) applies to `subtotalAfterCoupon`
 *   (`max(0, subtotal - offerDiscount - couponDiscount)`), so coupons and
 *   prepaid savings stack cleanly without exceeding item subtotal.
 * - Free delivery applies when `subtotal >= freeDeliveryThreshold`.
 * - COD fee applies only when `paymentMode === "COD"`.
 */
export function calculateOrderPricing(input: PricingInput): OrderPricingBreakdown {
  const s: PricingSettings = {
    ...DEFAULT_PRICING_SETTINGS,
    ...(input.settings || {}),
  };

  const subtotal = Math.max(0, Math.round(input.subtotal || 0));
  const offerDiscount = Math.min(subtotal, Math.max(0, Math.round(input.offerDiscount || 0)));
  const remainingAfterOffer = Math.max(0, subtotal - offerDiscount);
  const couponDiscount = Math.min(remainingAfterOffer, Math.max(0, Math.round(input.couponDiscount || 0)));
  const subtotalAfterCoupon = Math.max(0, remainingAfterOffer - couponDiscount);

  const onlineSavingsAmount = Math.round(
    (subtotalAfterCoupon * Math.max(0, s.prepaidDiscountPercent)) / 100
  );
  const prepaidDiscount =
    (input.paymentMode || "PREPAID") === "PREPAID" ? onlineSavingsAmount : 0;

  const isFreeDelivery = subtotal >= s.freeDeliveryThreshold;
  const deliveryFee = subtotal === 0 || isFreeDelivery ? 0 : s.deliveryFee;
  const codFee = input.paymentMode === "COD" ? s.codFee : 0;

  const total = Math.max(
    0,
    subtotalAfterCoupon - prepaidDiscount + deliveryFee + codFee
  );

  return {
    subtotal,
    offerDiscount,
    couponDiscount,
    prepaidDiscount,
    deliveryFee,
    codFee,
    total,
    onlineSavingsAmount,
    freeDeliveryThreshold: s.freeDeliveryThreshold,
    prepaidDiscountPercent: s.prepaidDiscountPercent,
    isFreeDelivery,
  };
}

