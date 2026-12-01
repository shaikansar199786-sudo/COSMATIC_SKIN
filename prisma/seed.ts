import { PrismaClient } from "../src/generated/client";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Starting production seed...");

  // 1. Admin User
  const admin = await prisma.user.upsert({
    where: { email: "admin@ozelis.in" },
    update: {
      phone: "9999999999",
      role: "ADMIN",
      name: "OZELIS Admin",
    },
    create: {
      name: "OZELIS Admin",
      email: "admin@ozelis.in",
      phone: "9999999999",
      role: "ADMIN",
    },
  });
  console.log(`👤 Admin user ready: ${admin.email} (Phone: ${admin.phone})`);

  // 2. Seed 5 Skincare Categories for "Shop by Category"
  const categoriesData = [
    {
      name: "COMPLETE SETS",
      slug: "complete-sets",
      description: "Complete 4-step skincare routine gift box sets and value bundles",
      image: "/images/categories/category-complete-sets.png",
      link: "/products/the-complete-ozelis-ritual-box",
      badge: "BEST VALUE",
      order: 1,
      isVisible: true,
    },
    {
      name: "CLEANSE",
      slug: "cleanse",
      description: "Low-foam gentle amino acid cleansers and daily face washes",
      image: "/images/categories/category-cleanse.png",
      link: "/products/rice-water-amino-acid-face-wash",
      badge: null,
      order: 2,
      isVisible: true,
    },
    {
      name: "GLOW / HYDRATION",
      slug: "glow-hydration",
      description: "Concentrated active serums, PDRN & glass-skin glow treatments",
      image: "/images/categories/category-glow-hydration.png",
      link: "/products/pdrn-multi-peptide-glass-skin-serum",
      badge: null,
      order: 3,
      isVisible: true,
    },
    {
      name: "BARRIER REPAIR",
      slug: "barrier-repair",
      description: "Rice ferment & 5-ceramide cloud barrier repair creams",
      image: "/images/categories/category-barrier-repair.png",
      link: "/products/rice-ferment-ceramide-cloud-moisturizer",
      badge: null,
      order: 4,
      isVisible: true,
    },
    {
      name: "SUN PROTECTION",
      slug: "sun-protection",
      description: "Broad-spectrum invisible SPF 50+ PA++++ sunscreens with zero white cast",
      image: "/images/categories/category-sun-protection.png",
      link: "/products/rice-ferment-ectoin-sunscreen-spf50",
      badge: null,
      order: 5,
      isVisible: true,
    },
  ];

  const categoriesMap: Record<string, any> = {};
  for (const cat of categoriesData) {
    const category = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {
        name: cat.name,
        description: cat.description,
        image: cat.image,
        link: cat.link,
        badge: cat.badge,
        order: cat.order,
        isVisible: cat.isVisible,
      },
      create: cat,
    });
    categoriesMap[cat.slug] = category;
  }
  console.log(`📂 Seeded ${categoriesData.length} skincare categories`);

  // 3. Seed 5 OZELIS Products (4 Singles + 1 Gift Set Bundle)
  const skincareProducts = [
    {
      name: "Rice Water & Amino Acid Barrier Face Wash",
      slug: "rice-water-amino-acid-face-wash",
      categorySlug: "cleanse",
      stepLabel: "01 Cleanse",
      size: "150 ml",
      price: 549,
      mrp: 749,
      sku: "OZ-FW-150ML",
      stock: 150,
      lowStockThreshold: 10,
      transparentPng: "/images/categories/category-cleanse.png",
      images: ["/images/products/ozelis-face-wash.webp"],
      description: "Low-foam daily cleanser with fermented rice water and ceramides. Cleanses deeply without disrupting the skin barrier.",
      ingredients: "Fermented Rice Water (Oryza Sativa), Amino Acid Surfactants, Centella Asiatica Extract, Panthenol (Vitamin B5), Ceramide NP, Glycerin",
      howToUse: "Dispense 1-2 pumps onto damp hands. Gently massage onto face in circular motions for 60 seconds. Rinse with lukewarm water and pat dry.",
      benefits: "Gentle low-foam amino cleansing, preserves natural lipid moisture, strengthens barrier, eliminates excess sebum without stripping.",
      tags: ["Best Seller", "New"],
      seoTitle: "Rice Water Amino Acid Face Wash | Gentle Barrier Cleanser | OZELIS",
      seoDescription: "Low-foam daily cleanser with fermented rice water and ceramides. Cleanses deeply without disrupting the skin barrier.",
      isBundle: false,
    },
    {
      name: "PDRN & Multi-Peptide Glass Skin Face Serum",
      slug: "pdrn-multi-peptide-glass-skin-serum",
      categorySlug: "glow-hydration",
      stepLabel: "02 Treat",
      size: "30 ml",
      price: 899,
      mrp: 1299,
      sku: "OZ-SRM-30ML",
      stock: 120,
      lowStockThreshold: 10,
      transparentPng: "/images/categories/category-glow-hydration.png",
      images: ["/images/products/ozelis-face-serum.webp"],
      description: "Rejuvenating serum with cosmetic-grade PDRN, multi-peptide complex, and rice ferment for a dewy glass-skin finish.",
      ingredients: "Cosmetic PDRN (Polydeoxyribonucleotide), Multi-Peptide Complex, Fermented Rice Water, 4% Niacinamide, Ceramide Complex (NP, AP, EOP), Hyaluronic Acid",
      howToUse: "Apply 3-4 drops directly onto freshly cleansed skin morning and evening. Gently press and pat into cheeks and forehead until fully absorbed.",
      benefits: "Cellular bio-repair, stimulates natural collagen synthesis, fades post-acne marks, delivers authentic dewy Korean glass-skin glow.",
      tags: ["Best Seller"],
      seoTitle: "PDRN & Multi-Peptide Face Serum | Glass Skin Cellular Repair | OZELIS",
      seoDescription: "Rejuvenating serum with cosmetic-grade PDRN, multi-peptide complex, and rice ferment for a dewy glass-skin finish.",
      isBundle: false,
    },
    {
      name: "Rice Ferment Ceramide Cloud Moisturizer",
      slug: "rice-ferment-ceramide-cloud-moisturizer",
      categorySlug: "barrier-repair",
      stepLabel: "03 Moisturise",
      size: "50 g",
      price: 749,
      mrp: 999,
      sku: "OZ-MST-50G",
      stock: 100,
      lowStockThreshold: 8,
      transparentPng: "/images/categories/category-barrier-repair.png",
      images: ["/images/products/ozelis-moisturizer.webp"],
      description: "Featherlight cloud cream with 5 essential ceramides and rice ferment to lock in 72-hour deep moisture.",
      ingredients: "Fermented Rice Water, 5 Essential Bio-Identical Ceramides (NP, AP, AS, NS, EOP), Plant Squalane, Ectoin, Madecassoside, Multi-Molecular Hyaluronic Acid",
      howToUse: "Warm a nickel-sized amount between clean fingertips. Smooth across face and neck in upward motions until the gel-cream absorbs completely.",
      benefits: "Weightless 72-hour barrier hydration, instant redness calming, strengthens stratum corneum without pore-clogging shine.",
      tags: ["Best Seller"],
      seoTitle: "Rice Ferment Ceramide Cloud Moisturizer | 72H Barrier Cream | OZELIS",
      seoDescription: "Featherlight cloud cream with 5 essential ceramides and rice ferment to lock in 72-hour deep moisture.",
      isBundle: false,
    },
    {
      name: "Rice Ferment Ectoin Invisible Sunscreen SPF 50+",
      slug: "rice-ferment-ectoin-sunscreen-spf50",
      categorySlug: "sun-protection",
      stepLabel: "04 Protect",
      size: "50 ml",
      price: 699,
      mrp: 899,
      sku: "OZ-SUN-50G",
      stock: 180,
      lowStockThreshold: 15,
      transparentPng: "/images/categories/category-sun-protection.png",
      images: ["/images/products/ozelis-sunscreen.webp"],
      description: "Broad-spectrum PA++++ sunscreen with Ectoin and fermented rice water. Non-comedogenic, zero white cast.",
      ingredients: "Broad Spectrum UV Filters (SPF 50+ PA++++), Fermented Rice Water, Ectoin, Ceramide NP, Panthenol, Hyaluronic Acid",
      howToUse: "Dispense two finger lengths evenly across face, neck, and ears 15 minutes before sun exposure. Reapply every 2-3 hours during outdoor activities.",
      benefits: "Ultra-fluid invisible shield, zero white cast on all Indian skin tones, non-greasy semi-matte finish, anti-pollution protection.",
      tags: ["Best Seller", "New"],
      seoTitle: "Invisible Fluid Sunscreen SPF 50+ PA++++ | Zero White Cast | OZELIS",
      seoDescription: "Broad-spectrum PA++++ sunscreen with Ectoin and fermented rice water. Non-comedogenic, zero white cast.",
      isBundle: false,
    },
    {
      name: "The Complete OZELIS Ritual Box",
      slug: "the-complete-ozelis-ritual-box",
      categorySlug: "complete-sets",
      stepLabel: "Complete Ritual",
      size: "4 Full-Sized Essentials",
      price: 2499,
      mrp: 3946,
      sku: "OZ-BOX-4PC",
      stock: 60,
      lowStockThreshold: 5,
      transparentPng: "/images/categories/category-complete-sets.png",
      images: ["/images/products/ozelis-gift-set.jpg"],
      description: "The complete 4-piece botanical barrier protocol. Cleanse, treat, moisturise, and protect in one gold-embossed deluxe gift set.",
      ingredients: "Complete 4-piece ritual: Rice Water Amino Acid Cleanser (150ml) + PDRN Glass Skin Serum (30ml) + Ceramide Cloud Cream (50g) + Invisible Sunscreen SPF 50+ (50ml)",
      howToUse: "Follow the 4-step ritual morning & evening. Step 1 Cleanse -> Step 2 Treat -> Step 3 Moisturise -> Step 4 Protect (AM).",
      benefits: "Complete 4-Step Barrier Protocol, clinically calibrated to restore lipid health in 14 days, saves 37% off individual item prices.",
      tags: ["Best Seller", "New"],
      seoTitle: "The Complete OZELIS Ritual Box | 4-Piece Barrier Protocol Set",
      seoDescription: "The complete 4-piece botanical ritual box. Cleanse, treat, moisturise, and protect in one gold-embossed gift set.",
      isBundle: true,
    },
  ];

  const createdProductsMap: Record<string, any> = {};

  for (const prod of skincareProducts) {
    const category = categoriesMap[prod.categorySlug];
    const product = await prisma.product.upsert({
      where: { slug: prod.slug },
      update: {
        name: prod.name,
        description: prod.description,
        stepLabel: prod.stepLabel,
        size: prod.size,
        price: prod.price,
        mrp: prod.mrp,
        sku: prod.sku,
        stock: prod.stock,
        lowStockThreshold: prod.lowStockThreshold,
        transparentPng: prod.transparentPng,
        ingredients: prod.ingredients,
        howToUse: prod.howToUse,
        benefits: prod.benefits,
        tags: prod.tags,
        seoTitle: prod.seoTitle,
        seoDescription: prod.seoDescription,
        isBundle: prod.isBundle,
        categoryId: category.id,
        isActive: true,
        isSoftDeleted: false,
      },
      create: {
        name: prod.name,
        slug: prod.slug,
        description: prod.description,
        stepLabel: prod.stepLabel,
        size: prod.size,
        price: prod.price,
        mrp: prod.mrp,
        sku: prod.sku,
        stock: prod.stock,
        lowStockThreshold: prod.lowStockThreshold,
        transparentPng: prod.transparentPng,
        ingredients: prod.ingredients,
        howToUse: prod.howToUse,
        benefits: prod.benefits,
        tags: prod.tags,
        seoTitle: prod.seoTitle,
        seoDescription: prod.seoDescription,
        isBundle: prod.isBundle,
        categoryId: category.id,
        brand: "OZELIS",
        isActive: true,
        isSoftDeleted: false,
      },
    });

    createdProductsMap[prod.slug] = product;

    // Seed or update variant
    await prisma.productVariant.upsert({
      where: { sku: prod.sku },
      update: {
        price: prod.price,
        mrp: prod.mrp,
        stock: prod.stock,
        lowStockThreshold: prod.lowStockThreshold,
        size: prod.size,
      },
      create: {
        productId: product.id,
        sku: prod.sku,
        size: prod.size,
        color: "Standard",
        price: prod.price,
        mrp: prod.mrp,
        stock: prod.stock,
        lowStockThreshold: prod.lowStockThreshold,
      },
    });

    // Seed product images
    for (let i = 0; i < prod.images.length; i++) {
      const imgUrl = prod.images[i];
      const existingImg = await prisma.productImage.findFirst({
        where: { productId: product.id, url: imgUrl },
      });
      if (!existingImg) {
        await prisma.productImage.create({
          data: {
            productId: product.id,
            url: imgUrl,
            isPrimary: i === 0,
            order: i,
            alt: prod.name,
          },
        });
      }
    }
  }

  // 4. Link Bundle Items for "The Complete OZELIS Ritual Box"
  const bundleProduct = createdProductsMap["the-complete-ozelis-ritual-box"];
  if (bundleProduct) {
    const childSlugs = [
      "rice-water-amino-acid-face-wash",
      "pdrn-multi-peptide-glass-skin-serum",
      "rice-ferment-ceramide-cloud-moisturizer",
      "rice-ferment-ectoin-sunscreen-spf50",
    ];

    for (const childSlug of childSlugs) {
      const childProd = createdProductsMap[childSlug];
      if (childProd) {
        const existingBundleItem = await prisma.productBundleItem.findFirst({
          where: {
            bundleId: bundleProduct.id,
            childId: childProd.id,
          },
        });
        if (!existingBundleItem) {
          await prisma.productBundleItem.create({
            data: {
              bundleId: bundleProduct.id,
              childId: childProd.id,
              quantity: 1,
            },
          });
        }
      }
    }
    console.log("🎁 Seeded bundle items for Complete OZELIS Ritual Box");
  }

  console.log(`✨ Seeded ${skincareProducts.length} core OZELIS skincare products with full catalog attributes`);

  // 5. Seed Required Coupons: FIRST10 and WELCOME50
  const coupon1 = await prisma.coupon.upsert({
    where: { code: "FIRST10" },
    update: {
      type: "PERCENT",
      value: 10,
      minOrder: 0,
      maxDiscount: 150,
      active: true,
      perUserLimit: 1,
      discountType: "PERCENTAGE",
      discountValue: 10,
    },
    create: {
      code: "FIRST10",
      type: "PERCENT",
      value: 10,
      minOrder: 0,
      maxDiscount: 150,
      active: true,
      perUserLimit: 1,
      discountType: "PERCENTAGE",
      discountValue: 10,
    },
  });

  const coupon2 = await prisma.coupon.upsert({
    where: { code: "WELCOME50" },
    update: {
      type: "FLAT",
      value: 50,
      minOrder: 499,
      maxDiscount: 50,
      active: true,
      perUserLimit: 1,
      discountType: "FIXED",
      discountValue: 50,
    },
    create: {
      code: "WELCOME50",
      type: "FLAT",
      value: 50,
      minOrder: 499,
      maxDiscount: 50,
      active: true,
      perUserLimit: 1,
      discountType: "FIXED",
      discountValue: 50,
    },
  });
  console.log(`🎟️ Required coupons seeded: ${coupon1.code} (10%, max Rs.150) and ${coupon2.code} (flat Rs.50, min Rs.499)`);

  console.log("✅ Seed completed successfully!");
}

main()
  .catch((e) => {
    console.error("❌ Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
