import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { z } from "zod";
import { db } from "@/lib/db";
import { verifySessionToken } from "@/lib/auth/session";

const toggleSchema = z.object({
  productId: z.string().min(1, "Product ID is required"),
  action: z.enum(["add", "remove", "toggle"]).optional().default("toggle"),
});

async function getAuthenticatedUserId(): Promise<string | null> {
  const token = cookies().get("ozelis_session")?.value;
  if (!token) return null;

  const payload = verifySessionToken(token);
  if (!payload?.userId) return null;

  const userExists = await db.user.findUnique({
    where: { id: payload.userId },
    select: { id: true },
  });

  if (!userExists) {
    try {
      cookies().set("ozelis_session", "", { maxAge: 0, path: "/" });
    } catch {}
    return null;
  }

  return userExists.id;
}

// GET /api/wishlist - Fetch logged-in user's wishlisted products
export async function GET() {
  try {
    const userId = await getAuthenticatedUserId();
    if (!userId) {
      return NextResponse.json({ items: [], productIds: [] });
    }

    const rows = await db.wishlist.findMany({
      where: {
        userId,
        product: { isActive: true, isSoftDeleted: false },
      },
      orderBy: { createdAt: "desc" },
      include: {
        product: {
          include: {
            category: { select: { name: true } },
            images: { orderBy: [{ isPrimary: "desc" }, { order: "asc" }], take: 1 },
            variants: { orderBy: { price: "asc" } },
          },
        },
      },
    });

    const items = rows.map(({ product }) => {
      const firstVariant = product.variants[0];
      const price = Number(firstVariant?.price ?? product.price ?? 0);
      const mrp = Number(firstVariant?.mrp ?? product.mrp ?? 0);
      const totalStock =
        product.variants.length > 0
          ? product.variants.reduce((sum, v) => sum + v.stock, 0)
          : product.stock;

      return {
        id: product.id,
        name: product.name,
        slug: product.slug,
        price,
        comparePrice: mrp > price ? mrp : null,
        image: product.images[0]?.url || product.transparentPng || undefined,
        categoryName: product.category?.name || undefined,
        badge: product.tags[0] || undefined,
        featured: product.tags.some((t) => t.toLowerCase().includes("best")),
        size: firstVariant?.size || product.size || undefined,
        keyActives: product.ingredients || undefined,
        step: product.stepLabel || undefined,
        stock: totalStock,
        isSoldOut: totalStock <= 0,
      };
    });

    return NextResponse.json({
      items,
      productIds: items.map((item) => item.id),
    });
  } catch (error) {
    console.error("[Wishlist GET] Error:", error);
    return NextResponse.json({ items: [], productIds: [] }, { status: 500 });
  }
}

// POST /api/wishlist - Add, remove, or toggle a product in the user's wishlist
export async function POST(request: Request) {
  try {
    const userId = await getAuthenticatedUserId();
    if (!userId) {
      return NextResponse.json(
        { error: "Please sign in to save items to your wishlist" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const parsed = toggleSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid request" },
        { status: 400 }
      );
    }

    const { productId, action } = parsed.data;

    const product = await db.product.findUnique({
      where: { id: productId },
      select: { id: true, isActive: true },
    });
    if (!product || !product.isActive) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    const existing = await db.wishlist.findUnique({
      where: { userId_productId: { userId, productId } },
      select: { id: true },
    });

    let wishlisted: boolean;

    if (action === "remove" || (action === "toggle" && existing)) {
      if (existing) {
        await db.wishlist.delete({ where: { id: existing.id } });
      }
      wishlisted = false;
    } else {
      if (!existing) {
        await db.wishlist.create({
          data: { userId, productId },
        });
      }
      wishlisted = true;
    }

    return NextResponse.json({ wishlisted, productId });
  } catch (error) {
    console.error("[Wishlist POST] Error:", error);
    return NextResponse.json(
      { error: "Failed to update wishlist" },
      { status: 500 }
    );
  }
}

