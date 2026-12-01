import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { requireAdmin, logAdminActivity } from "@/lib/admin/guard";
import { db } from "@/lib/db";

export async function GET(req: Request) {
  const guard = await requireAdmin(req);
  if (!guard.authorized) return guard.response;

  try {
    const url = new URL(req.url);
    const lowStockOnly = url.searchParams.get("lowStock") === "true";
    const q = url.searchParams.get("q")?.trim();

    const variants = await db.productVariant.findMany({
      include: {
        product: {
          select: {
            id: true,
            name: true,
            slug: true,
            stock: true,
            lowStockThreshold: true,
            transparentPng: true,
            images: { take: 1, orderBy: { order: "asc" } },
            category: { select: { name: true } },
          },
        },
      },
      orderBy: { stock: "asc" },
    });

    let items = variants.map((v) => {
      const threshold = v.lowStockThreshold || v.product.lowStockThreshold || 5;
      const isLow = v.stock <= threshold && v.stock > 0;
      const isSoldOut = v.stock <= 0;

      return {
        id: v.id,
        productId: v.product.id,
        productName: v.product.name,
        slug: v.product.slug,
        categoryName: v.product.category?.name || "Skincare",
        sku: v.sku,
        size: v.size,
        color: v.color,
        price: v.price,
        mrp: v.mrp,
        stock: v.stock,
        lowStockThreshold: threshold,
        isLow,
        isSoldOut,
        image: v.product.images?.[0]?.url || v.product.transparentPng,
      };
    });

    if (lowStockOnly) {
      items = items.filter((item) => item.isLow || item.isSoldOut);
    }

    if (q) {
      const term = q.toLowerCase();
      items = items.filter(
        (i) =>
          i.productName.toLowerCase().includes(term) ||
          i.sku.toLowerCase().includes(term) ||
          i.slug.toLowerCase().includes(term)
      );
    }

    const lowStockCount = variants.filter(
      (v) => v.stock <= (v.lowStockThreshold || 5)
    ).length;

    return NextResponse.json({ items, lowStockCount });
  } catch (error) {
    console.error("Admin stock GET error:", error);
    return NextResponse.json({ error: "Failed to fetch stock." }, { status: 500 });
  }
}

// Inline stock update
export async function PATCH(req: Request) {
  const guard = await requireAdmin(req);
  if (!guard.authorized) return guard.response;

  try {
    const body = await req.json();
    const { variantId, newStock, reason = "Admin inline stock adjustment" } = body;

    if (!variantId || newStock === undefined) {
      return NextResponse.json(
        { error: "variantId and newStock are required." },
        { status: 400 }
      );
    }

    const stockNum = Math.max(0, parseInt(String(newStock), 10));

    const variant = await db.productVariant.findUnique({
      where: { id: variantId },
      include: { product: true },
    });

    if (!variant) {
      return NextResponse.json({ error: "Variant not found." }, { status: 404 });
    }

    const diff = stockNum - variant.stock;

    await db.$transaction(async (tx) => {
      // 1. Update variant stock
      await tx.productVariant.update({
        where: { id: variantId },
        data: { stock: stockNum },
      });

      // 2. Also update product stock
      await tx.product.update({
        where: { id: variant.productId },
        data: { stock: stockNum },
      });

      // 3. Create StockMovement entry
      if (diff !== 0) {
        await tx.stockMovement.create({
          data: {
            variantId,
            change: diff,
            reason: `${reason} (${diff > 0 ? "+" : ""}${diff})`,
          },
        });
      }
    });

    // Revalidate customer storefront
    try {
      revalidateTag("products");
      revalidateTag("homepage");
      revalidateTag(`product-${variant.product.slug}`);
      revalidatePath("/");
      revalidatePath("/products");
      revalidatePath(`/products/${variant.product.slug}`);
    } catch (e) {}

    await logAdminActivity({
      adminId: guard.user.id,
      action: "UPDATE_STOCK",
      targetType: "VARIANT",
      targetId: variantId,
      details: {
        product: variant.product.name,
        sku: variant.sku,
        oldStock: variant.stock,
        newStock: stockNum,
        diff,
      },
    });

    return NextResponse.json({
      success: true,
      variantId,
      newStock: stockNum,
      diff,
    });
  } catch (error) {
    console.error("Inline stock update error:", error);
    return NextResponse.json({ error: "Failed to update stock." }, { status: 500 });
  }
}

