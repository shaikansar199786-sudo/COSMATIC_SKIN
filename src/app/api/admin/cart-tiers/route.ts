import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { notifyStorefrontChange } from "@/lib/liveSync";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireAdmin, logAdminActivity } from "@/lib/admin/guard";
import { DEFAULT_CART_BUNDLE_CONFIG, type CartBundleConfig } from "@/lib/pricing";

const TierSchema = z.object({
  id: z.string().min(1),
  minQty: z.number().int().min(1).max(50),
  bundlePrice: z.number().min(0).max(1000000).default(0),
  discountType: z.enum(["FIXED_PRICE", "PERCENT", "FLAT"]).default("FIXED_PRICE"),
  discountValue: z.number().min(0).max(1000000).default(0),
  minCartValue: z.number().min(0).max(1000000).default(0),
  giftCount: z.number().int().min(0).max(20).default(0),
  giftLabel: z.string().max(100).optional().default(""),
  label: z.string().max(100).optional().default(""),
});

const CartTiersPayloadSchema = z.object({
  enabled: z.boolean(),
  countMode: z.enum(["TOTAL_QTY", "UNIQUE_PRODUCTS"]).default("TOTAL_QTY"),
  appliesTo: z.enum(["ALL", "SELECTED"]).default("ALL"),
  productIds: z.array(z.string()).default([]),
  tiers: z.array(TierSchema).max(6),
});

export async function GET(req: Request) {
  const guard = await requireAdmin(req, { allowedRoles: ["ADMIN"] });
  if (!guard.authorized) return guard.response;

  try {
    const [row, products] = await Promise.all([
      db.siteSetting.findUnique({
        where: { key: "cart_bundle_tiers" },
      }),
      db.product.findMany({
        where: { isActive: true, isSoftDeleted: false },
        select: { id: true, name: true, price: true },
        orderBy: { name: "asc" },
      }),
    ]);

    if (!row?.value) {
      return NextResponse.json({
        success: true,
        config: DEFAULT_CART_BUNDLE_CONFIG,
        products,
      });
    }
    const parsed = JSON.parse(row.value) as CartBundleConfig;
    return NextResponse.json({
      success: true,
      config: {
        enabled: Boolean(parsed.enabled),
        countMode: parsed.countMode === "UNIQUE_PRODUCTS" ? "UNIQUE_PRODUCTS" : "TOTAL_QTY",
        appliesTo: parsed.appliesTo === "SELECTED" ? "SELECTED" : "ALL",
        productIds: Array.isArray(parsed.productIds) ? parsed.productIds : [],
        tiers: Array.isArray(parsed.tiers) ? parsed.tiers : [],
      },
      products,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error?.message || "Failed to load cart tiers" },
      { status: 500 }
    );
  }
}

export async function PUT(req: Request) {
  const guard = await requireAdmin(req, { allowedRoles: ["ADMIN"] });
  if (!guard.authorized) return guard.response;

  try {
    const body = await req.json();
    const parsed = CartTiersPayloadSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: "Invalid cart tier configuration." },
        { status: 400 }
      );
    }

    const normalized: CartBundleConfig = {
      enabled: parsed.data.enabled,
      countMode: parsed.data.countMode,
      appliesTo: parsed.data.appliesTo,
      productIds: parsed.data.productIds,
      tiers: [...parsed.data.tiers].sort(
        (a, b) => a.minQty - b.minQty || a.minCartValue - b.minCartValue
      ),
    };

    await db.siteSetting.upsert({
      where: { key: "cart_bundle_tiers" },
      update: {
        value: JSON.stringify(normalized),
        type: "json",
        group: "pricing",
      },
      create: {
        key: "cart_bundle_tiers",
        value: JSON.stringify(normalized),
        type: "json",
        group: "pricing",
      },
    });

    await logAdminActivity({
      adminId: guard.user.id,
      action: "UPDATE_CART_TIERS",
      targetType: "SiteSetting",
      targetId: "cart_bundle_tiers",
      details: { enabled: normalized.enabled, tierCount: normalized.tiers.length },
    });

    revalidateTag("settings");
    revalidateTag("cms-settings");
    revalidatePath("/", "layout");
    notifyStorefrontChange("cart-tiers:update");

    return NextResponse.json({ success: true, config: normalized });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error?.message || "Failed to save cart tiers" },
      { status: 500 }
    );
  }
}

