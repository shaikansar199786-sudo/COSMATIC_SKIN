import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const rows = await db.product.findMany({
      where: {
        isActive: true,
        isSoftDeleted: false,
      },
      orderBy: [{ price: "asc" }, { createdAt: "asc" }],
      select: {
        id: true,
        name: true,
        slug: true,
        price: true,
        mrp: true,
        stock: true,
        size: true,
        stepLabel: true,
        transparentPng: true,
        images: {
          take: 1,
          orderBy: { order: "asc" },
          select: { url: true },
        },
        variants: {
          take: 1,
          orderBy: { price: "asc" },
          select: {
            price: true,
            mrp: true,
            size: true,
            stock: true,
          },
        },
      },
    });

    const products = rows.map((p) => {
      const firstVariant = p.variants[0];
      const effectivePrice = Number(firstVariant?.price ?? p.price ?? 0);
      const effectiveMrp = Number(firstVariant?.mrp ?? p.mrp ?? effectivePrice);
      const effectiveStock = Number(firstVariant?.stock ?? p.stock ?? 0);
      return {
        productId: p.id,
        name: p.name,
        slug: p.slug,
        price: effectivePrice,
        mrp: effectiveMrp,
        stock: effectiveStock,
        image: p.images[0]?.url || p.transparentPng || "/images/products/p-1.webp",
        size: firstVariant?.size || p.size || "",
        step: p.stepLabel || "",
      };
    });

    return NextResponse.json({
      products,
      total: products.length,
    });
  } catch (error) {
    console.error("[GET /api/products] Error:", error);
    return NextResponse.json({ products: [], total: 0 }, { status: 500 });
  }
}

export async function POST() {
  return NextResponse.json({
    message: "Product creation placeholder endpoint",
    status: "ok",
  });
}

