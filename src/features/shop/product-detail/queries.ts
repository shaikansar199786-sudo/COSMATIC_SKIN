import { unstable_cache } from "next/cache";
import { db } from "@/lib/db";
import { notFound } from "next/navigation";
import { getProductRatingsMap } from "@/lib/reviews";

const OZELIS_PRODUCT_SLUGS = [
  "rice-water-amino-acid-face-wash",
  "pdrn-multi-peptide-glass-skin-serum",
  "rice-ferment-ceramide-cloud-moisturizer",
  "rice-ferment-ectoin-sunscreen-spf50",
  "the-complete-ozelis-ritual-box",
];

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
    step: "01-04",
    size: "Complete 4-Piece Box",
    keyActives: "Full 4-Step Barrier Protocol",
    rating: 5.0,
    reviewsCount: 310,
    badge: "Best Value Set",
    order: 5,
  },
};

const BUNDLE_PAIR_MAP: Record<string, string> = {
  "rice-water-amino-acid-face-wash": "pdrn-multi-peptide-glass-skin-serum",
  "pdrn-multi-peptide-glass-skin-serum": "rice-ferment-ceramide-cloud-moisturizer",
  "rice-ferment-ceramide-cloud-moisturizer": "rice-ferment-ectoin-sunscreen-spf50",
  "rice-ferment-ectoin-sunscreen-spf50": "rice-water-amino-acid-face-wash",
  "the-complete-ozelis-ritual-box": "pdrn-multi-peptide-glass-skin-serum",
};

async function fetchProductDetailData(slug: string) {
  const otherSlugs = OZELIS_PRODUCT_SLUGS.filter((s) => s !== slug);

  const [product, rawRelated, coupons, ratingsMap] = await Promise.all([
    db.product.findFirst({
      where: { slug, isActive: true, isSoftDeleted: false },
      select: {
        id: true,
        name: true,
        slug: true,
        description: true,
        brand: true,
        stepLabel: true,
        size: true,
        price: true,
        mrp: true,
        sku: true,
        stock: true,
        transparentPng: true,
        ingredients: true,
        howToUse: true,
        benefits: true,
        tags: true,
        seoTitle: true,
        seoDescription: true,
        isBundle: true,
        isActive: true,
        variants: {
          select: { id: true, size: true, color: true, sku: true, price: true, mrp: true, stock: true },
          orderBy: { price: "asc" },
        },
        images: {
          select: { id: true, url: true, alt: true, order: true, isPrimary: true },
          orderBy: { order: "asc" },
        },
        category: {
          select: { id: true, name: true, slug: true },
        },
      },
    }),
    db.product.findMany({
      where: {
        slug: { in: otherSlugs },
        isActive: true,
        isSoftDeleted: false,
      },
      select: {
        id: true,
        name: true,
        slug: true,
        stock: true,
        transparentPng: true,
        variants: {
          select: { id: true, size: true, color: true, price: true, mrp: true, stock: true },
          orderBy: { price: "asc" },
        },
        images: {
          select: { id: true, url: true, alt: true, isPrimary: true, order: true },
          orderBy: { order: "asc" },
        },
        category: {
          select: { name: true },
        },
      },
    }),
    db.coupon.findMany({
      where: { active: true, isInfluencer: false },
      select: { id: true, code: true, type: true, value: true, minOrder: true, maxDiscount: true },
      take: 3,
    }),
    getProductRatingsMap(),
  ]);

  if (!product) {
    return null;
  }

  const productRating = ratingsMap.get(product.slug);

  const relatedProducts = rawRelated
    .map((p) => {
      const meta = PRODUCT_METADATA_MAP[p.slug] || {
        step: "01",
        size: "Standard",
        keyActives: "Rice Ferment & Ceramides",
        rating: 0,
        reviewsCount: 0,
        badge: undefined,
        order: 99,
      };
      const relRating = ratingsMap.get(p.slug);
      const primaryImg = p.images.find((img) => img.isPrimary) || p.images[0];
      const variant = p.variants[0] || { price: 699, mrp: 999, stock: p.stock ?? 10 };
      const currentStock = variant.stock !== undefined ? variant.stock : (p.stock ?? 10);

      return {
        id: p.id,
        name: p.name,
        slug: p.slug,
        price: variant.price,
        comparePrice: variant.mrp,
        image: p.transparentPng || primaryImg?.url || "/images/products/ozelis-face-wash.webp",
        categoryName: p.category?.name || "Skincare",
        badge: meta.badge,
        step: meta.step,
        size: meta.size,
        keyActives: meta.keyActives,
        rating: relRating?.rating || 0,
        reviewsCount: relRating?.reviewsCount || 0,
        order: meta.order,
        stock: currentStock,
        isSoldOut: currentStock <= 0,
        variants: p.variants,
        images: p.images,
      };
    })
    .sort((a, b) => a.order - b.order)
    .slice(0, 4);

  const pairedSlug = BUNDLE_PAIR_MAP[slug] || otherSlugs[0];
  const rawBundle =
    rawRelated.find((p) => p.slug === pairedSlug) || rawRelated[0] || null;

  let bundleProduct = null;
  if (rawBundle) {
    const meta = PRODUCT_METADATA_MAP[rawBundle.slug] || {
      step: "02",
      size: "Standard",
      keyActives: "Rice Ferment & Ceramides",
      rating: 4.9,
      reviewsCount: 150,
    };
    const primaryImg =
      rawBundle.images.find((img) => img.isPrimary) || rawBundle.images[0];
    const variant = rawBundle.variants[0] || { price: 749, mrp: 999 };

    bundleProduct = {
      id: rawBundle.id,
      name: rawBundle.name,
      slug: rawBundle.slug,
      price: variant.price,
      comparePrice: variant.mrp,
      image: rawBundle.transparentPng || primaryImg?.url || "/images/products/ozelis-face-serum.webp",
      size: meta.size,
      variants: rawBundle.variants,
      images: rawBundle.images,
    };
  }

  return {
    product: {
      ...product,
      rating: productRating?.rating || 0,
      reviewsCount: productRating?.reviewsCount || 0,
    },
    relatedProducts,
    bundleProduct,
    coupons,
  };
}

export async function getProductDetailData(slug: string) {
  const data = await unstable_cache(
    () => fetchProductDetailData(slug),
    ["product-detail", slug],
    { revalidate: 300, tags: ["products", `product-${slug}`] }
  )();

  if (!data) {
    notFound();
  }

  return data;
}
