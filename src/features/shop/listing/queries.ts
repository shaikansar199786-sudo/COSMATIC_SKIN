import { unstable_cache } from "next/cache";
import { db } from "@/lib/db";
import { Prisma } from "@/generated/client2";
import { getProductRatingsMap } from "@/lib/reviews";

export interface ProductFilterParams {
  category?: string;
  brand?: string;
  minPrice?: number;
  maxPrice?: number;
  size?: string;
  color?: string;
  sort?: string;
  search?: string;
  page?: number;
  limit?: number;
}

async function fetchListingData(params: ProductFilterParams) {
  const page = params.page || 1;
  const limit = params.limit || 12;
  const skip = (page - 1) * limit;

  const where: Prisma.ProductWhereInput = {
    isActive: true,
    isSoftDeleted: false,
  };

  if (params.category) {
    where.category = {
      slug: params.category,
    };
  }

  if (params.brand) {
    where.brand = params.brand;
  }

  if (params.search) {
    const q = params.search.trim();
    if (q) {
      where.OR = [
        { name: { contains: q, mode: "insensitive" } },
        { description: { contains: q, mode: "insensitive" } },
        { brand: { contains: q, mode: "insensitive" } },
        { ingredients: { contains: q, mode: "insensitive" } },
        { benefits: { contains: q, mode: "insensitive" } },
        { stepLabel: { contains: q, mode: "insensitive" } },
        { slug: { contains: q, mode: "insensitive" } },
        { category: { name: { contains: q, mode: "insensitive" } } },
      ];
    }
  }

  if (params.minPrice || params.maxPrice || params.size || params.color) {
    where.variants = {
      some: {
        AND: [
          params.minPrice ? { price: { gte: params.minPrice } } : {},
          params.maxPrice ? { price: { lte: params.maxPrice } } : {},
          params.size ? { size: params.size } : {},
          params.color ? { color: { equals: params.color, mode: "insensitive" } } : {},
        ],
      },
    };
  }

  let orderBy: Prisma.ProductOrderByWithRelationInput = { createdAt: "desc" };
  if (params.sort === "newest") {
    orderBy = { createdAt: "desc" };
  } else if (params.sort === "name") {
    orderBy = { name: "asc" };
  }

  const [rawProducts, totalCount, categories, ratingsMap] = await Promise.all([
    db.product.findMany({
      where,
      select: {
        id: true,
        name: true,
        slug: true,
        price: true,
        mrp: true,
        stock: true,
        size: true,
        stepLabel: true,
        tags: true,
        transparentPng: true,
        brand: true,
        variants: {
          select: { id: true, size: true, color: true, price: true, mrp: true, stock: true },
          orderBy: { price: "asc" },
        },
        images: {
          select: { id: true, url: true, alt: true, isPrimary: true, order: true },
          orderBy: { order: "asc" },
          take: 2,
        },
        category: {
          select: { id: true, name: true, slug: true },
        },
      },
      skip,
      take: limit,
      orderBy,
    }),
    db.product.count({ where }),
    db.category.findMany({
      where: { isVisible: true },
      select: { id: true, name: true, slug: true },
      orderBy: { order: "asc" },
    }),
    getProductRatingsMap(),
  ]);

  const products = rawProducts.map((p) => {
    const dbRating = ratingsMap.get(p.slug);
    return {
      ...p,
      rating: dbRating?.rating || 0,
      reviewsCount: dbRating?.reviewsCount || 0,
    };
  });

  return {
    products,
    totalCount,
    totalPages: Math.ceil(totalCount / limit),
    currentPage: page,
    categories,
  };
}

export async function getListingData(params: ProductFilterParams) {
  const cacheKey = JSON.stringify({
    category: params.category || "",
    brand: params.brand || "",
    minPrice: params.minPrice || 0,
    maxPrice: params.maxPrice || 0,
    size: params.size || "",
    color: params.color || "",
    sort: params.sort || "",
    search: params.search || "",
    page: params.page || 1,
    limit: params.limit || 12,
  });

  return unstable_cache(
    () => fetchListingData(params),
    ["product-listing", cacheKey],
    { revalidate: 300, tags: ["products", "categories"] }
  )();
}
