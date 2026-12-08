import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { requireAdmin, logAdminActivity } from "@/lib/admin/guard";
import { db } from "@/lib/db";

export async function GET(req: Request) {
  const guard = await requireAdmin(req);
  if (!guard.authorized) return guard.response;

  try {
    const url = new URL(req.url);
    const q = url.searchParams.get("q")?.trim();
    const category = url.searchParams.get("category");
    const status = url.searchParams.get("status"); // "ALL" | "ACTIVE" | "DRAFT"

    const where: any = {
      isSoftDeleted: false,
    };

    if (status === "ACTIVE") {
      where.isActive = true;
    } else if (status === "DRAFT") {
      where.isActive = false;
    }

    if (category && category !== "ALL") {
      where.category = { slug: category };
    }

    if (q) {
      where.OR = [
        { name: { contains: q, mode: "insensitive" } },
        { slug: { contains: q, mode: "insensitive" } },
        { sku: { contains: q, mode: "insensitive" } },
      ];
    }

    const products = await db.product.findMany({
      where,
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
      orderBy: { createdAt: "desc" },
    });

    const categories = await db.category.findMany({
      select: { id: true, name: true, slug: true },
      orderBy: { order: "asc" },
    });

    return NextResponse.json({ products, categories });
  } catch (error) {
    console.error("Admin products GET error:", error);
    return NextResponse.json({ error: "Failed to fetch products." }, { status: 500 });
  }
}

export async function POST(req: Request) {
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
      detailSections,
      tags = [],
      seoTitle,
      seoDescription,
      isBundle = false,
      isActive = true,
      images = [],
      bundleChildIds = [],
    } = body;

    if (!name || !slug || !categoryId) {
      return NextResponse.json(
        { error: "Product name, slug, and category are required." },
        { status: 400 }
      );
    }

    const cleanSlug = slug.toLowerCase().replace(/[^a-z0-9_-]/g, "-");
    const numPrice = Number(price) || 0;
    const numMrp = Number(mrp) || numPrice;
    const numStock = Number(stock) || 0;
    const numThreshold = Number(lowStockThreshold) || 5;

    // Create product in transaction with variant, images & bundle items
    const product = await db.$transaction(async (tx) => {
      const prod = await tx.product.create({
        data: {
          name,
          slug: cleanSlug,
          description: description || "",
          categoryId,
          brand: "OZELIS",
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
          detailSections: Array.isArray(detailSections)
            ? detailSections
                .filter((s: any) => s && (String(s.title || "").trim() || String(s.content || "").trim()))
                .map((s: any, idx: number) => ({
                  id: String(s.id || `sec-${idx + 1}`),
                  title: String(s.title || "").trim(),
                  content: String(s.content || "").trim(),
                }))
            : undefined,
          tags: Array.isArray(tags) ? tags : [],
          seoTitle: seoTitle || name,
          seoDescription: seoDescription || description,
          isBundle: Boolean(isBundle),
          isActive: Boolean(isActive),
        },
      });

      // Create primary variant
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

      // Create product images
      if (Array.isArray(images) && images.length > 0) {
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

      // If Gift Set Bundle, create bundle child links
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

    // Revalidate storefront paths
    try {
      revalidateTag("products");
      revalidateTag("homepage");
      revalidateTag(`product-${product.slug}`);
      revalidatePath("/");
      revalidatePath("/products");
      revalidatePath(`/products/${product.slug}`);
    } catch (e) {}

    await logAdminActivity({
      adminId: guard.user.id,
      action: "CREATE_PRODUCT",
      targetType: "PRODUCT",
      targetId: product.id,
      details: { name, slug: product.slug, price: numPrice },
    });

    return NextResponse.json({ success: true, product });
  } catch (error: any) {
    console.error("Create product error:", error);
    if (error.code === "P2002") {
      return NextResponse.json(
        { error: "A product with this slug or SKU already exists." },
        { status: 400 }
      );
    }
    return NextResponse.json({ error: "Failed to create product." }, { status: 500 });
  }
}

// Quick action: Toggle Active/Draft, Duplicate, Soft-Delete
export async function PATCH(req: Request) {
  const guard = await requireAdmin(req);
  if (!guard.authorized) return guard.response;

  try {
    const body = await req.json();
    const { action, productId, isActive } = body;

    if (!productId) {
      return NextResponse.json({ error: "productId is required." }, { status: 400 });
    }

    if (action === "TOGGLE_ACTIVE") {
      const updated = await db.product.update({
        where: { id: productId },
        data: { isActive: Boolean(isActive) },
      });

      try {
        revalidateTag("products");
        revalidateTag("homepage");
        revalidateTag(`product-${updated.slug}`);
        revalidatePath("/");
        revalidatePath("/products");
        revalidatePath(`/products/${updated.slug}`);
      } catch (e) {}

      return NextResponse.json({ success: true, product: updated });
    }

    if (action === "DUPLICATE") {
      const original = await db.product.findUnique({
        where: { id: productId },
        include: {
          images: true,
          variants: true,
          bundleItems: true,
        },
      });

      if (!original) {
        return NextResponse.json({ error: "Original product not found." }, { status: 404 });
      }

      const newSlug = `${original.slug}-copy-${Date.now().toString().slice(-4)}`;
      const newSku = `${original.sku || "OZ"}-CPY-${Date.now().toString().slice(-4)}`;

      const duplicated = await db.$transaction(async (tx) => {
        const prod = await tx.product.create({
          data: {
            name: `${original.name} (Copy)`,
            slug: newSlug,
            description: original.description,
            brand: original.brand,
            stepLabel: original.stepLabel,
            size: original.size,
            price: original.price,
            mrp: original.mrp,
            sku: newSku,
            stock: original.stock,
            lowStockThreshold: original.lowStockThreshold,
            transparentPng: original.transparentPng,
            ingredients: original.ingredients,
            howToUse: original.howToUse,
            benefits: original.benefits,
            tags: original.tags,
            seoTitle: original.seoTitle,
            seoDescription: original.seoDescription,
            isBundle: original.isBundle,
            categoryId: original.categoryId,
            isActive: false, // Start as draft
          },
        });

        // Copy primary variant
        await tx.productVariant.create({
          data: {
            productId: prod.id,
            sku: newSku,
            size: original.size || "Standard",
            color: "Standard",
            price: original.price,
            mrp: original.mrp,
            stock: original.stock,
            lowStockThreshold: original.lowStockThreshold,
          },
        });

        // Copy images
        for (const img of original.images) {
          await tx.productImage.create({
            data: {
              productId: prod.id,
              url: img.url,
              alt: img.alt,
              isPrimary: img.isPrimary,
              order: img.order,
            },
          });
        }

        // Copy bundle items if any
        for (const b of original.bundleItems) {
          await tx.productBundleItem.create({
            data: {
              bundleId: prod.id,
              childId: b.childId,
              quantity: b.quantity,
            },
          });
        }

        return prod;
      });

      return NextResponse.json({ success: true, product: duplicated });
    }

    if (action === "SOFT_DELETE") {
      const updated = await db.product.update({
        where: { id: productId },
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

      return NextResponse.json({ success: true, message: "Product moved to trash." });
    }

    return NextResponse.json({ error: "Invalid action." }, { status: 400 });
  } catch (error) {
    console.error("Product patch error:", error);
    return NextResponse.json({ error: "Failed to process product action." }, { status: 500 });
  }
}

