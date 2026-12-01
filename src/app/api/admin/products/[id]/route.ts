import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { requireAdmin, logAdminActivity } from "@/lib/admin/guard";
import { db } from "@/lib/db";

export async function GET(
  req: Request,
  { params }: { params: { id: string } }
) {
  const guard = await requireAdmin(req);
  if (!guard.authorized) return guard.response;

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
  const guard = await requireAdmin(req);
  if (!guard.authorized) return guard.response;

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
      tags = [],
      seoTitle,
      seoDescription,
      isBundle = false,
      isActive = true,
      images = [],
      bundleChildIds = [],
    } = body;

    const cleanSlug = slug.toLowerCase().replace(/[^a-z0-9_-]/g, "-");
    const numPrice = Number(price) || 0;
    const numMrp = Number(mrp) || numPrice;
    const numStock = Number(stock) || 0;
    const numThreshold = Number(lowStockThreshold) || 5;

    const updated = await db.$transaction(async (tx) => {
      // 1. Update product main record
      const prod = await tx.product.update({
        where: { id: params.id },
        data: {
          name,
          slug: cleanSlug,
          description: description || "",
          categoryId,
          stepLabel: stepLabel || null,
          size: size || null,
          price: numPrice,
          mrp: numMrp,
          sku: sku || `OZ-${cleanSlug.slice(0, 8).toUpperCase()}`,
          stock: numStock,
          lowStockThreshold: numThreshold,
          transparentPng: transparentPng || null,
          ingredients: ingredients || null,
          howToUse: howToUse || null,
          benefits: benefits || null,
          tags: Array.isArray(tags) ? tags : [],
          seoTitle: seoTitle || name,
          seoDescription: seoDescription || description,
          isBundle: Boolean(isBundle),
          isActive: Boolean(isActive),
        },
      });

      // 2. Sync primary variant
      const primaryVariant = await tx.productVariant.findFirst({
        where: { productId: params.id },
      });

      if (primaryVariant) {
        await tx.productVariant.update({
          where: { id: primaryVariant.id },
          data: {
            sku: prod.sku || `OZ-${cleanSlug.slice(0, 8).toUpperCase()}`,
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
            sku: prod.sku || `OZ-${cleanSlug.slice(0, 8).toUpperCase()}`,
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

    // Revalidate storefront cache immediately
    try {
      revalidateTag("products");
      revalidateTag("homepage");
      revalidateTag(`product-${updated.slug}`);
      revalidatePath("/");
      revalidatePath("/products");
      revalidatePath(`/products/${updated.slug}`);
    } catch (e) {}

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
    return NextResponse.json({ error: "Failed to update product." }, { status: 500 });
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: { id: string } }
) {
  const guard = await requireAdmin(req);
  if (!guard.authorized) return guard.response;

  try {
    const updated = await db.product.update({
      where: { id: params.id },
      data: {
        isSoftDeleted: true,
        isActive: false,
      },
    });

    try {
      revalidateTag("products");
      revalidateTag("homepage");
      revalidateTag(`product-${updated.slug}`);
      revalidatePath("/");
      revalidatePath("/products");
      revalidatePath(`/products/${updated.slug}`);
    } catch (e) {}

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

