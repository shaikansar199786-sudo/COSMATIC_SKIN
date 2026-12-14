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

// Metadata for the 4 core products
const PRODUCT_METADATA_MAP: Record<
  string,
  {
    step: string;
    size: string;
    keyActives: string;
    rating: number;
    reviewsCount: number;
    badge?: string;
    order: number;
  }
> = {
  "rice-water-amino-acid-face-wash": {
    step: "01",
    size: "150 ml",
    keyActives: "Rice Ferment + Amino Acids + Ceramide NP",
    rating: 4.9,
    reviewsCount: 148,
    badge: "Step 01 · Low-Foam",
    order: 1,
  },
  "pdrn-multi-peptide-glass-skin-serum": {
    step: "02",
    size: "30 ml",
    keyActives: "PDRN + Multi-Peptides + 4% Niacinamide",
    rating: 5.0,
    reviewsCount: 215,
    badge: "Step 02 · Glass Skin",
    order: 2,
  },
  "rice-ferment-ceramide-cloud-moisturizer": {
    step: "03",
    size: "50 g",
    keyActives: "Rice Ferment + Ceramide NP/AP/EOP + Squalane",
    rating: 4.9,
    reviewsCount: 182,
    badge: "Step 03 · Gel-Cream",
    order: 3,
  },
  "rice-ferment-ectoin-sunscreen-spf50": {
    step: "04",
    size: "50 ml",
    keyActives: "Broad Spectrum SPF 50+ PA++++ + Ectoin",
    rating: 4.9,
    reviewsCount: 264,
    badge: "Step 04 · Zero Cast",
    order: 4,
  },
  "the-complete-ozelis-ritual-box": {
    step: "Complete Ritual",
    size: "4 Full-Sized Essentials",
    keyActives: "Full 4-Step Barrier Protocol",
    rating: 5.0,
    reviewsCount: 412,
    badge: "Best Value Set",
    order: 5,
  },
};

export const FALLBACK_SKINCARE_PRODUCTS: SkincareProductCardData[] = [
  {
    id: "prod-1",
    name: "Rice Water & Amino Acid Barrier Face Wash",
    slug: "rice-water-amino-acid-face-wash",
    price: 549,
    comparePrice: 749,
    image: "/images/products/p-1.webp",
    categoryName: "Cleanse",
    badge: "Step 01 · Low-Foam",
    step: "01",
    size: "150 ml",
    keyActives: "Rice Ferment + Amino Acids + Ceramide NP",
    rating: 4.9,
    reviewsCount: 148,
    order: 1,
    stock: 150,
    isSoldOut: false,
  },
  {
    id: "prod-2",
    name: "PDRN & Multi-Peptide Glass Skin Face Serum",
    slug: "pdrn-multi-peptide-glass-skin-serum",
    price: 899,
    comparePrice: 1299,
    image: "/images/products/p-2.webp",
    categoryName: "Treat",
    badge: "Step 02 · Glass Skin",
    step: "02",
    size: "30 ml",
    keyActives: "PDRN + Multi-Peptides + 4% Niacinamide",
    rating: 5.0,
    reviewsCount: 215,
    order: 2,
    stock: 120,
    isSoldOut: false,
  },
  {
    id: "prod-3",
    name: "Rice Ferment & Ceramide Cloud Moisturizer",
    slug: "rice-ferment-ceramide-cloud-moisturizer",
    price: 749,
    comparePrice: 999,
    image: "/images/products/p-3.webp",
    categoryName: "Moisturise",
    badge: "Step 03 · Gel-Cream",
    step: "03",
    size: "50 g",
    keyActives: "Rice Ferment + Ceramide NP/AP/EOP + Squalane",
    rating: 4.9,
    reviewsCount: 182,
    order: 3,
    stock: 100,
    isSoldOut: false,
  },
  {
    id: "prod-4",
    name: "Rice Ferment & Ectoin Invisible Sunscreen SPF 50+ PA++++",
    slug: "rice-ferment-ectoin-sunscreen-spf50",
    price: 699,
    comparePrice: 899,
    image: "/images/products/p-4.webp",
    categoryName: "Protect",
    badge: "Step 04 · Zero Cast",
    step: "04",
    size: "50 ml",
    keyActives: "Broad Spectrum SPF 50+ PA++++ + Ectoin",
    rating: 4.9,
    reviewsCount: 264,
    order: 4,
    stock: 180,
    isSoldOut: false,
  },
];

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
      return FALLBACK_SKINCARE_PRODUCTS.slice(0, 4).map((p) => ({
        ...p,
        rating: 0,
        reviewsCount: 0,
      }));
    }

    const mapped = products.map((p) => {
      const cheapestVariant = p.variants[0];
      const stock = cheapestVariant ? cheapestVariant.stock : p.stock;
      const isSoldOut = stock <= 0;

      const meta = PRODUCT_METADATA_MAP[p.slug] || {
        step: p.stepLabel || "01",
        size: p.size || cheapestVariant?.size || "Regular",
        keyActives: "Rice Ferment, PDRN & Ceramides",
        rating: 0,
        reviewsCount: 0,
        badge: p.tags?.[0] || undefined,
        order: 99,
      };

      const dbRating = ratingsMap.get(p.slug);

      const primaryImage =
        p.transparentPng ||
        p.images[0]?.url ||
        FALLBACK_SKINCARE_PRODUCTS.find((f) => f.slug === p.slug)?.image ||
        "/images/products/ozelis-face-wash.webp";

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
        price: cheapestVariant?.price || p.price || 549,
        comparePrice: cheapestVariant?.mrp || p.mrp || 749,
        image: primaryImage,
        images: allImages,
        categoryName: p.category?.name || "Skincare",
        badge: isSoldOut ? "Sold Out" : meta.badge,
        step: meta.step,
        size: p.size || meta.size,
        keyActives: meta.keyActives,
        rating: dbRating?.rating || 0,
        reviewsCount: dbRating?.reviewsCount || 0,
        order: meta.order,
        stock,
        isSoldOut,
      };
    });

    return mapped.sort((a, b) => (a.order || 99) - (b.order || 99)).slice(0, 4);
  } catch (error) {
    console.error("Failed to load featured products from db, using fallback", error);
    return FALLBACK_SKINCARE_PRODUCTS.slice(0, 4).map((p) => ({
      ...p,
      rating: 0,
      reviewsCount: 0,
    }));
  }
}

export const getFeaturedProducts = unstable_cache(
  fetchFeaturedProducts,
  ["home-featured-products"],
  { revalidate: 300, tags: ["homepage", "products"] }
);

export const getHomePageData = unstable_cache(
  async () => {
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
  },
  ["home-page-data"],
  { revalidate: 300, tags: ["homepage", "products", "categories"] }
);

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
