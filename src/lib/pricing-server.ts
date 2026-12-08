import { unstable_cache } from "next/cache";
import { db } from "@/lib/db";
import {
  DEFAULT_CART_BUNDLE_CONFIG,
  DEFAULT_PRICING_SETTINGS,
  type CartBundleConfig,
  type PricingSettings,
} from "@/lib/pricing";

function parseCartBundleConfig(raw?: string): CartBundleConfig {
  if (!raw) return DEFAULT_CART_BUNDLE_CONFIG;
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return DEFAULT_CART_BUNDLE_CONFIG;
    return {
      enabled: Boolean(parsed.enabled),
      countMode: parsed.countMode === "UNIQUE_PRODUCTS" ? "UNIQUE_PRODUCTS" : "TOTAL_QTY",
      appliesTo: parsed.appliesTo === "SELECTED" ? "SELECTED" : "ALL",
      productIds: Array.isArray(parsed.productIds) ? parsed.productIds : [],
      tiers: Array.isArray(parsed.tiers) ? parsed.tiers : [],
    };
  } catch {
    return DEFAULT_CART_BUNDLE_CONFIG;
  }
}

/**
 * Reads pricing settings from SiteSettings (primary single source of truth)
 * and falls back to SiteSetting key-value rows or DEFAULT_PRICING_SETTINGS.
 * Cached for 300s and invalidated via "cms-settings" / "settings" tags.
 */
export const getStorePricingSettings = unstable_cache(
  async (): Promise<PricingSettings> => {
    try {
      const [cmsSettings, rows] = await Promise.all([
        db.siteSettings.findUnique({ where: { id: "default" } }),
        db.siteSetting.findMany({
          where: {
            key: {
              in: ["shipping_charge", "low_stock_default", "cart_bundle_tiers"],
            },
          },
        }),
      ]);

      const map = new Map(rows.map((r) => [r.key, r.value]));
      const parseNum = (key: string, fallback: number) => {
        const raw = map.get(key);
        if (raw === undefined) return fallback;
        const n = Number(raw);
        return Number.isFinite(n) && n >= 0 ? n : fallback;
      };

      return {
        freeDeliveryThreshold:
          cmsSettings?.freeDeliveryLimit ?? DEFAULT_PRICING_SETTINGS.freeDeliveryThreshold,
        deliveryFee: parseNum("shipping_charge", DEFAULT_PRICING_SETTINGS.deliveryFee),
        codFee: cmsSettings?.codFee ?? DEFAULT_PRICING_SETTINGS.codFee,
        prepaidDiscountPercent:
          cmsSettings?.prepaidDiscountPercent ?? DEFAULT_PRICING_SETTINGS.prepaidDiscountPercent,
        lowStockDefault: parseNum("low_stock_default", DEFAULT_PRICING_SETTINGS.lowStockDefault),
        cartBundleConfig: parseCartBundleConfig(map.get("cart_bundle_tiers")),
      };
    } catch {
      return DEFAULT_PRICING_SETTINGS;
    }
  },
  ["store-pricing-settings"],
  { revalidate: 300, tags: ["cms-settings", "settings"] }
);
