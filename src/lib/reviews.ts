import { db } from "@/lib/db";

export interface ProductRatingSummary {
  rating: number;
  reviewsCount: number;
}

/**
 * Fetches approved review averages & counts per productSlug from PostgreSQL.
 * Products with fewer than 3 approved reviews return { rating: 0, reviewsCount: 0 }
 * so the UI hides star ratings until sufficient social proof exists.
 */
export async function getProductRatingsMap(): Promise<Map<string, ProductRatingSummary>> {
  const map = new Map<string, ProductRatingSummary>();
  try {
    const grouped = await db.review.groupBy({
      by: ["productSlug"],
      where: {
        status: "APPROVED",
        productSlug: { not: null },
      },
      _count: { id: true },
      _avg: { rating: true },
    });

    for (const row of grouped) {
      if (!row.productSlug) continue;
      const count = row._count.id || 0;
      const avg = row._avg.rating || 0;
      if (count >= 3 && avg > 0) {
        map.set(row.productSlug, {
          rating: Number(avg.toFixed(1)),
          reviewsCount: count,
        });
      }
    }
  } catch {
    // Graceful fallback: no ratings shown
  }
  return map;
}

