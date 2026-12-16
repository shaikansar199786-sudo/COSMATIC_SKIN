import { unstable_cache } from "next/cache";
import { db } from "@/lib/db";
import { getProductRatingsMap } from "@/lib/reviews";

export interface SkincareProductCardData {
  id: string;
  name: string;
  slug: string;
  price: number;
  comparePrice?: number | null;
  image: string;
  images?: string[];
  categoryName?: string;
  badge?: string;
  size?: string;
  keyActives?: string;
  step?: string;
  rating?: number;
  reviewsCount?: number;
  order?: number;
  stock?: number;
  isSoldOut?: boolean;
}

async function fetchFeaturedProducts(): Promise<SkincareProductCardData[]> {
  try {
    const [products, ratingsMap] = await Promise.all([
      db.product.findMany({
        where: {
          isActive: true,
          isSoftDeleted: false,
        },
        select: {
          id: true,
          name: true,
          slug: true,
          price: true,
          mrp: true,
          stock: true,
          stepLabel: true,
          size: true,
          tags: true,
          transparentPng: true,
          images: {
            take: 6,
            orderBy: { order: "asc" },
            select: { url: true },
          },
          variants: {
            take: 1,
            orderBy: { price: "asc" },
            select: { price: true, mrp: true, stock: true, size: true },
          },
          category: {
            select: { name: true },
          },
        },
        orderBy: { createdAt: "asc" },
        take: 6,
      }),
      getProductRatingsMap(),
    ]);

    if (!products || products.length === 0) {
      return [];
    }

    const mapped = products.map((p) => {
      const cheapestVariant = p.variants[0];
      const stock = cheapestVariant ? cheapestVariant.stock : p.stock;
      const isSoldOut = stock <= 0;

      const dbRating = ratingsMap.get(p.slug);

      const primaryImage = p.transparentPng || p.images[0]?.url || "";

      const allImages = Array.from(
        new Set(
          [p.transparentPng, ...p.images.map((img) => img.url), primaryImage].filter(
            (u): u is string => Boolean(u)
          )
        )
      );

      return {
        id: p.id,
        name: p.name,
        slug: p.slug,
        price: cheapestVariant?.price ?? p.price ?? 0,
        comparePrice: cheapestVariant?.mrp ?? p.mrp ?? null,
        image: primaryImage,
        images: allImages,
        categoryName: p.category?.name || "Skincare",
        badge: isSoldOut ? "Sold Out" : p.tags?.[0] || undefined,
        step: p.stepLabel || undefined,
        size: p.size || cheapestVariant?.size || undefined,
        keyActives: undefined,
        rating: dbRating?.rating || 0,
        reviewsCount: dbRating?.reviewsCount || 0,
        order: 99,
        stock,
        isSoldOut,
      };
    });

    return mapped.slice(0, 4);
  } catch (error) {
    console.error("Failed to load featured products from db", error);
    return [];
  }
}

export const getFeaturedProducts = fetchFeaturedProducts;

export const getHomePageData = async () => {
  const [products, dbCategories, dbSections] = await Promise.all([
    fetchFeaturedProducts(),
    db.category.findMany({
      where: { isVisible: true },
      select: {
        id: true,
        name: true,
        slug: true,
        link: true,
        image: true,
        badge: true,
      },
      orderBy: { order: "asc" },
    }),
    db.homepageSection.findMany({
      where: {
        isVisible: true,
        key: { notIn: ["announcement", "header", "footer"] },
      },
      select: {
        id: true,
        key: true,
        contentJson: true,
        sortOrder: true,
      },
      orderBy: { sortOrder: "asc" },
    }),
  ]);

  return { products, dbCategories, dbSections };
};

export const getCachedSiteSettings = unstable_cache(
  async () => {
    return db.siteSetting.findMany({
      select: { key: true, value: true, type: true, group: true },
      orderBy: { key: "asc" },
    });
  },
  ["site-settings"],
  { revalidate: 300, tags: ["settings"] }
);

export const getCachedFaqs = unstable_cache(
  async () => {
    return db.faq.findMany({
      where: { active: true },
      select: { id: true, question: true, answer: true, category: true },
      orderBy: { sortOrder: "asc" },
    });
  },
  ["public-faqs"],
  { revalidate: 300, tags: ["homepage"] }
);

export const getCachedReviews = unstable_cache(
  async () => {
    return db.review.findMany({
      where: { status: "APPROVED" },
      select: {
        id: true,
        authorName: true,
        authorImage: true,
        rating: true,
        headline: true,
        comment: true,
        productName: true,
        productSlug: true,
        isVerified: true,
      },
      orderBy: { sortOrder: "asc" },
    });
  },
  ["public-reviews"],
  { revalidate: 300, tags: ["homepage"] }
);

export const getCachedBanners = unstable_cache(
  async () => {
    return db.banner.findMany({
      where: { isActive: true },
      select: {
        id: true,
        title: true,
        headline: true,
        subheadline: true,
        image: true,
        mobileImage: true,
        link: true,
        ctaText: true,
        badge: true,
      },
      orderBy: { sortOrder: "asc" },
    });
  },
  ["public-banners"],
  { revalidate: 300, tags: ["homepage"] }
);
