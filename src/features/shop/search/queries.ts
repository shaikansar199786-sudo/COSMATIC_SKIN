import { db } from "@/lib/db";

export async function getTrendingSearches() {
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

  // Group by query or fetch recent SearchLogs
  const recentLogs = await db.searchLog.groupBy({
    by: ["query"],
    _count: {
      query: true,
    },
    where: {
      createdAt: { gte: sevenDaysAgo },
    },
    orderBy: {
      _count: {
        query: "desc",
      },
    },
    take: 10,
  });

  return recentLogs.map((l) => l.query);
}

export async function getSearchSuggestions(query: string) {
  if (!query || query.trim().length === 0) {
    return { products: [], categories: [] };
  }

  const cleanQuery = query.trim();

  const [products, categories] = await Promise.all([
    db.product.findMany({
      where: {
        isActive: true,
        isSoftDeleted: false,
        OR: [
          { name: { contains: cleanQuery, mode: "insensitive" } },
          { description: { contains: cleanQuery, mode: "insensitive" } },
          { brand: { contains: cleanQuery, mode: "insensitive" } },
          { ingredients: { contains: cleanQuery, mode: "insensitive" } },
          { benefits: { contains: cleanQuery, mode: "insensitive" } },
          { stepLabel: { contains: cleanQuery, mode: "insensitive" } },
          { slug: { contains: cleanQuery, mode: "insensitive" } },
          { category: { name: { contains: cleanQuery, mode: "insensitive" } } },
        ],
      },
      select: {
        id: true,
        name: true,
        slug: true,
        price: true,
        images: {
          orderBy: [{ isPrimary: "desc" }, { order: "asc" }],
          take: 1,
          select: { url: true },
        },
        variants: {
          orderBy: { price: "asc" },
          take: 1,
          select: { price: true },
        },
      },
      take: 6,
    }),
    db.category.findMany({
      where: {
        isVisible: true,
        name: { contains: cleanQuery, mode: "insensitive" },
      },
      select: {
        id: true,
        name: true,
        slug: true,
      },
      take: 4,
    }),
  ]);

  return {
    products: products.map((p) => ({
      ...p,
      price: p.price > 0 ? p.price : p.variants[0]?.price || 0,
    })),
    categories,
  };
}

export async function logSearchQuery(query: string, resultsCount: number, userId?: string) {
  if (!query || query.trim().length < 2) return;
  try {
    await db.searchLog.create({
      data: {
        query: query.trim().toLowerCase(),
        resultsCount,
        userId: userId || null,
      },
    });
  } catch (e) {
    // Ignore logging errors
  }
}

