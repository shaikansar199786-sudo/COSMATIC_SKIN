import { siteConfig } from "@/lib/site";

export type CartBundleDiscountType = "FIXED_PRICE" | "PERCENT" | "FLAT";
export type CartBundleCountMode = "TOTAL_QTY" | "UNIQUE_PRODUCTS";
export type CartBundleAppliesTo = "ALL" | "SELECTED";

export interface CartBundleTier {
  id: string;
  minQty: number;
  bundlePrice: number;
  discountType?: CartBundleDiscountType;
  discountValue?: number;
  minCartValue?: number;
  giftCount: number;
  giftLabel?: string;
  label?: string;
}

export interface CartBundleConfig {
  enabled: boolean;
  countMode?: CartBundleCountMode;
  appliesTo?: CartBundleAppliesTo;
  productIds?: string[];
  tiers: CartBundleTier[];
}

export interface CartBundleLineItem {
  productId?: string;
  quantity: number;
  price: number;
}

export interface CartBundleEvaluation {
  active: boolean;
  tiers: CartBundleTier[];
  unlockedTier: CartBundleTier | null;
  nextTier: CartBundleTier | null;
  itemsNeeded: number;
  valueNeeded: number;
  eligibleQty: number;
  eligibleSubtotal: number;
  bundleDiscount: number;
  giftCount: number;
  giftLabel: string;
  progressPercent: number;
}

export const DEFAULT_CART_BUNDLE_CONFIG: CartBundleConfig = {
  enabled: false,
  countMode: "TOTAL_QTY",
  appliesTo: "ALL",
  productIds: [],
  tiers: [],
};

export interface PricingSettings {
  freeDeliveryThreshold: number;
  deliveryFee: number;
  codFee: number;
  prepaidDiscountPercent: number;
  lowStockDefault: number;
  cartBundleConfig?: CartBundleConfig;
}

export const DEFAULT_PRICING_SETTINGS: PricingSettings = {
  freeDeliveryThreshold: siteConfig.freeDeliveryThreshold,
  deliveryFee: siteConfig.shippingFee,
  codFee: siteConfig.codFee,
  prepaidDiscountPercent: siteConfig.prepaidDiscountPercent,
  lowStockDefault: siteConfig.lowStockDefault,
  cartBundleConfig: DEFAULT_CART_BUNDLE_CONFIG,
};

export function formatCartTierLabel(tier: CartBundleTier): string {
  if (tier.label && tier.label.trim()) return tier.label.trim();
  const type = tier.discountType || "FIXED_PRICE";
  let base: string;
  if (type === "PERCENT") {
    base = `Buy ${tier.minQty} · ${Math.round(tier.discountValue || 0)}% OFF`;
  } else if (type === "FLAT") {
    base = `Buy ${tier.minQty} · ₹${Math.round(tier.discountValue || 0)} OFF`;
  } else {
    base = `Buy ${tier.minQty} @ ₹${Math.round(tier.bundlePrice)}`;
  }
  if (tier.giftCount > 0) {
    return `${base} + ${tier.giftCount} ${tier.giftCount === 1 ? "Gift" : "Gifts"}`;
  }
  return base;
}

export function evaluateCartBundleTier(
  itemCount: number,
  subtotal: number,
  config?: CartBundleConfig,
  items?: CartBundleLineItem[]
): CartBundleEvaluation {
  const validTiers = (config?.enabled && Array.isArray(config.tiers) ? config.tiers : [])
    .filter((t) => {
      const type = t.discountType || "FIXED_PRICE";
      const hasValue =
        type === "FIXED_PRICE"
          ? Number(t.bundlePrice) > 0
          : Number(t.discountValue) > 0;
      return Number(t.minQty) >= 1 && hasValue;
    })
    .map((t) => ({
      ...t,
      minQty: Math.round(Number(t.minQty)),
      bundlePrice: Math.round(Number(t.bundlePrice || 0)),
      discountType: (t.discountType || "FIXED_PRICE") as CartBundleDiscountType,
      discountValue: Math.round(Number(t.discountValue || 0)),
      minCartValue: Math.max(0, Math.round(Number(t.minCartValue || 0))),
      giftCount: Math.max(0, Math.round(Number(t.giftCount || 0))),
    }))
    .sort((a, b) => a.minQty - b.minQty || (a.minCartValue || 0) - (b.minCartValue || 0));

  if (validTiers.length === 0) {
    return {
      active: false,
      tiers: [],
      unlockedTier: null,
      nextTier: null,
      itemsNeeded: 0,
      valueNeeded: 0,
      eligibleQty: 0,
      eligibleSubtotal: 0,
      bundleDiscount: 0,
      giftCount: 0,
      giftLabel: "",
      progressPercent: 0,
    };
  }

  let eligibleQty = itemCount;
  let eligibleSubtotal = subtotal;

  if (Array.isArray(items) && items.length > 0) {
    const selectedSet =
      config?.appliesTo === "SELECTED" && Array.isArray(config.productIds) && config.productIds.length > 0
        ? new Set(config.productIds)
        : null;

    const eligibleItems = selectedSet
      ? items.filter((i) => i.productId && selectedSet.has(i.productId))
      : items;

    eligibleSubtotal = eligibleItems.reduce(
      (sum, i) => sum + Math.max(0, i.price) * Math.max(0, i.quantity),
      0
    );

    if (config?.countMode === "UNIQUE_PRODUCTS") {
      eligibleQty = new Set(
        eligibleItems.filter((i) => i.quantity > 0).map((i) => i.productId || "")
      ).size;
    } else {
      eligibleQty = eligibleItems.reduce((sum, i) => sum + Math.max(0, i.quantity), 0);
    }
  }

  let unlockedTier: CartBundleTier | null = null;
  let unlockedIndex = -1;
  for (let i = 0; i < validTiers.length; i++) {
    const t = validTiers[i];
    if (eligibleQty >= t.minQty && eligibleSubtotal >= (t.minCartValue || 0)) {
      unlockedTier = t;
      unlockedIndex = i;
    }
  }

  const nextTier =
    validTiers.find(
      (t) => eligibleQty < t.minQty || eligibleSubtotal < (t.minCartValue || 0)
    ) || null;
  const itemsNeeded = nextTier ? Math.max(0, nextTier.minQty - eligibleQty) : 0;
  const valueNeeded = nextTier
    ? Math.max(0, Math.round((nextTier.minCartValue || 0) - eligibleSubtotal))
    : 0;

  let bundleDiscount = 0;
  if (unlockedTier) {
    const type = unlockedTier.discountType || "FIXED_PRICE";
    if (type === "PERCENT") {
      const pct = Math.min(100, Math.max(0, unlockedTier.discountValue || 0));
      bundleDiscount = Math.round((eligibleSubtotal * pct) / 100);
    } else if (type === "FLAT") {
      bundleDiscount = Math.min(
        Math.round(eligibleSubtotal),
        Math.max(0, Math.round(unlockedTier.discountValue || 0))
      );
    } else if (eligibleSubtotal > unlockedTier.bundlePrice) {
      bundleDiscount = Math.max(0, Math.round(eligibleSubtotal - unlockedTier.bundlePrice));
    }
  }

  const giftCount = unlockedTier ? unlockedTier.giftCount : 0;
  const giftLabel = unlockedTier?.giftLabel?.trim() || "";

  let progressPercent = 0;
  const n = validTiers.length;
  if (eligibleQty > 0 && n > 0) {
    if (!nextTier) {
      progressPercent = 100;
    } else if (unlockedIndex < 0) {
      const firstLockPos = (0.5 / n) * 100;
      const frac = Math.min(0.85, eligibleQty / Math.max(1, nextTier.minQty));
      progressPercent = Math.round(firstLockPos * frac * 0.8);
    } else {
      const currentLockPos = ((unlockedIndex + 0.5) / n) * 100;
      const nextLockPos = ((unlockedIndex + 1.5) / n) * 100;
      const span = Math.max(1, nextTier.minQty - validTiers[unlockedIndex].minQty);
      const frac = Math.min(0.8, Math.max(0, (eligibleQty - validTiers[unlockedIndex].minQty) / span));
      progressPercent = Math.round(currentLockPos + (nextLockPos - currentLockPos) * frac * 0.75);
    }
  }

  return {
    active: true,
    tiers: validTiers,
    unlockedTier,
    nextTier,
    itemsNeeded,
    valueNeeded,
    eligibleQty,
    eligibleSubtotal,
    bundleDiscount,
    giftCount,
    giftLabel,
    progressPercent,
  };
}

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

