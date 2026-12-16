import { NextResponse } from "next/server";
import { requireAdmin, ensureStaffPermission, logAdminActivity } from "@/lib/admin/guard";
import { db } from "@/lib/db";
import { revalidateProductStorefront } from "@/lib/liveSync";

export async function GET(
  req: Request,
  { params }: { params: { id: string } }
) {
  const guard = await requireAdmin(req, { allowedRoles: ["ADMIN", "STAFF"] });
  if (!guard.authorized) return guard.response;
  const denied = await ensureStaffPermission(guard.user, "sidebar:products");
  if (denied) return denied;

  try {
    const product = await db.product.findUnique({
      where: { id: params.id },
      include: {
        category: true,
        variants: true,
        images: {
          orderBy: { order: "asc" },
        },
        bundleItems: {
          include: {
            child: {
              select: { id: true, name: true, price: true, mrp: true },
            },
          },
        },
      },
    });

    if (!product) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }

    // Also get all categories & potential bundle child products
    const [categories, allProducts] = await Promise.all([
      db.category.findMany({
        select: { id: true, name: true, slug: true },
        orderBy: { order: "asc" },
      }),
      db.product.findMany({
        where: {
          id: { not: params.id },
          isBundle: false,
          isSoftDeleted: false,
        },
        select: { id: true, name: true, price: true, mrp: true },
      }),
    ]);

    return NextResponse.json({ product, categories, allProducts });
  } catch (error) {
    console.error("Product GET error:", error);
    return NextResponse.json({ error: "Failed to fetch product." }, { status: 500 });
  }
}

export async function PUT(
  req: Request,
  { params }: { params: { id: string } }
) {
  const guard = await requireAdmin(req, { allowedRoles: ["ADMIN", "STAFF"] });
  if (!guard.authorized) return guard.response;
  const denied = await ensureStaffPermission(guard.user, "sidebar:products");
  if (denied) return denied;

  try {
    const body = await req.json();
    const {
      name,
      slug,
      description,
      categoryId,
      stepLabel,
      size,
      price,
      mrp,
      sku,
      stock,
      lowStockThreshold,
      transparentPng,
      ingredients,
      howToUse,
      benefits,
      detailSections,
      tags = [],
      seoTitle,
      seoDescription,
      isBundle = false,
      isActive = true,
      images = [],
      bundleChildIds = [],
    } = body;

    const cleanSlug = String(slug || name || "")
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9_-]/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "");
    if (!cleanSlug) {
      return NextResponse.json({ error: "Product name or slug is required." }, { status: 400 });
    }
    const numPrice = Number(price) || 0;
    const numMrp = Number(mrp) || numPrice;
    const numStock = Number(stock) || 0;
    const numThreshold = Number(lowStockThreshold) || 5;
    const cleanSku = String(sku || "").trim();

    const updated = await db.$transaction(async (tx) => {
      const existingVariant = await tx.productVariant.findFirst({
        where: { productId: params.id },
      });
      const resolvedSku =
        cleanSku ||
        existingVariant?.sku ||
        `OZ-${cleanSlug.slice(0, 8).toUpperCase()}-${params.id.slice(-4).toUpperCase()}`;

      // 1. Update product main record
      const prod = await tx.product.update({
        where: { id: params.id },
        data: {
          name,
          slug: cleanSlug,
          description: description || "",
          ...(categoryId ? { categoryId } : {}),
          stepLabel: stepLabel || null,
          size: size || null,
          price: numPrice,
          mrp: numMrp,
          sku: resolvedSku,
          stock: numStock,
          lowStockThreshold: numThreshold,
          transparentPng: transparentPng || null,
          ingredients: ingredients || null,
          howToUse: howToUse || null,
          benefits: benefits || null,
          ...(Array.isArray(detailSections)
            ? {
                detailSections: detailSections
                  .filter((s: any) => s && (String(s.title || "").trim() || String(s.content || "").trim()))
                  .map((s: any, idx: number) => ({
                    id: String(s.id || `sec-${idx + 1}`),
                    title: String(s.title || "").trim(),
                    content: String(s.content || "").trim(),
                  })),
              }
            : {}),
          tags: Array.isArray(tags) ? tags : [],
          seoTitle: seoTitle || name,
          seoDescription: seoDescription || description,
          isBundle: Boolean(isBundle),
          isActive: Boolean(isActive),
        },
      });

      // 2. Sync primary variant
      if (existingVariant) {
        await tx.productVariant.update({
          where: { id: existingVariant.id },
          data: {
            sku: resolvedSku,
            size: prod.size || "Standard",
            price: numPrice,
            mrp: numMrp,
            stock: numStock,
            lowStockThreshold: numThreshold,
          },
        });
      } else {
        await tx.productVariant.create({
          data: {
            productId: prod.id,
            sku: resolvedSku,
            size: prod.size || "Standard",
            color: "Standard",
            price: numPrice,
            mrp: numMrp,
            stock: numStock,
            lowStockThreshold: numThreshold,
          },
        });
      }

      // 3. Sync images
      if (Array.isArray(images)) {
        await tx.productImage.deleteMany({
          where: { productId: params.id },
        });

        for (let i = 0; i < images.length; i++) {
          const img = images[i];
          const imgUrl = typeof img === "string" ? img : img.url;
          if (imgUrl) {
            await tx.productImage.create({
              data: {
                productId: prod.id,
                url: imgUrl,
                alt: typeof img === "object" ? img.alt : name,
                isPrimary: i === 0,
                order: i,
              },
            });
          }
        }
      }

      // 4. Sync bundle items
      await tx.productBundleItem.deleteMany({
        where: { bundleId: params.id },
      });

      if (isBundle && Array.isArray(bundleChildIds) && bundleChildIds.length > 0) {
        for (const childId of bundleChildIds) {
          await tx.productBundleItem.create({
            data: {
              bundleId: prod.id,
              childId,
              quantity: 1,
            },
          });
        }
      }

      return prod;
    });

    // Revalidate storefront cache immediately & notify live clients
    revalidateProductStorefront(updated.slug, "product:update");

    await logAdminActivity({
      adminId: guard.user.id,
      action: "UPDATE_PRODUCT",
      targetType: "PRODUCT",
      targetId: params.id,
      details: { name, slug: updated.slug, price: numPrice, stock: numStock },
    });

    return NextResponse.json({ success: true, product: updated });
  } catch (error: any) {
    console.error("Update product error:", error);
    if (error?.code === "P2002") {
      const target = Array.isArray(error?.meta?.target) ? error.meta.target.join(", ") : "slug or SKU";
      return NextResponse.json(
        { error: `Duplicate value for ${target}. Please use a unique value.` },
        { status: 400 }
      );
    }
    if (error?.code === "P2003") {
      return NextResponse.json(
        { error: "Invalid category selected. Please choose a valid category." },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: error?.message || "Failed to update product." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: { id: string } }
) {
  const guard = await requireAdmin(req, { allowedRoles: ["ADMIN", "STAFF"] });
  if (!guard.authorized) return guard.response;
  const denied = await ensureStaffPermission(guard.user, "sidebar:products");
  if (denied) return denied;

  try {
    const updated = await db.product.update({
      where: { id: params.id },
      data: {
        isSoftDeleted: true,
        isActive: false,
      },
    });

    revalidateProductStorefront(updated.slug, "product:delete");

    await logAdminActivity({
      adminId: guard.user.id,
      action: "SOFT_DELETE_PRODUCT",
      targetType: "PRODUCT",
      targetId: params.id,
    });

    return NextResponse.json({ success: true, message: "Product soft deleted." });
  } catch (error) {
    console.error("Delete product error:", error);
    return NextResponse.json({ error: "Failed to delete product." }, { status: 500 });
  }
}

