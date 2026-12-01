import { db } from "@/lib/db";
import { DEFAULT_PRICING_SETTINGS, PricingSettings } from "@/lib/pricing";

/**
 * Reads pricing settings from the SiteSetting table on the server,
 * falling back to DEFAULT_PRICING_SETTINGS from siteConfig.
 */
export async function getStorePricingSettings(): Promise<PricingSettings> {
  try {
    const rows = await db.siteSetting.findMany({
      where: {
        key: {
          in: [
            "free_shipping_threshold",
            "shipping_charge",
            "cod_fee",
            "prepaid_discount_percent",
            "low_stock_default",
          ],
        },
      },
    });

    const map = new Map(rows.map((r) => [r.key, r.value]));
    const parseNum = (key: string, fallback: number) => {
      const raw = map.get(key);
      if (raw === undefined) return fallback;
      const n = Number(raw);
      return Number.isFinite(n) && n >= 0 ? n : fallback;
    };

    return {
      freeDeliveryThreshold: parseNum(
        "free_shipping_threshold",
        DEFAULT_PRICING_SETTINGS.freeDeliveryThreshold
      ),
      deliveryFee: parseNum(
        "shipping_charge",
        DEFAULT_PRICING_SETTINGS.deliveryFee
      ),
      codFee: parseNum("cod_fee", DEFAULT_PRICING_SETTINGS.codFee),
      prepaidDiscountPercent: parseNum(
        "prepaid_discount_percent",
        DEFAULT_PRICING_SETTINGS.prepaidDiscountPercent
      ),
      lowStockDefault: parseNum(
        "low_stock_default",
        DEFAULT_PRICING_SETTINGS.lowStockDefault
      ),
    };
  } catch {
    return DEFAULT_PRICING_SETTINGS;
  }
}

