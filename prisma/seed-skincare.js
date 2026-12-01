const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

const FOUR_CORE_PRODUCTS = [
  {
    name: "Rice Water & Amino Acid Barrier Face Wash",
    slug: "rice-water-amino-acid-face-wash",
    categoryName: "Cleanse",
    categorySlug: "cleanse",
    categoryDesc: "Low-foam gentle amino acid cleansers",
    price: 549,
    mrp: 749,
    size: "150 ml",
    color: "Soft Creamy Gel",
    image: "https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=800&q=80",
    badge: "Step 01 · Low-Foam",
    step: "01",
    keyActives: "Rice Ferment + Amino Acids + Ceramide NP",
    description: "A soft creamy gel, low-foam amino acid cleanser formulated for daily use and sensitive skin. Cleanses without stripping moisture or disrupting the skin barrier, leaving skin calmed, hydrated, and subtly brightened.",
    texture: "Soft creamy gel, low-foam, non-drying",
    ingredients: [
      "Rice Ferment Filtrate (Rice Water)",
      "Amino Acid Surfactants",
      "Centella Asiatica Extract",
      "Panthenol (Vitamin B5)",
      "Ceramide NP",
      "Beta-Glucan",
      "Allantoin",
      "Glycerin"
    ],
    benefits: ["Gentle Cleansing", "Deep Hydration", "Barrier Protection", "Brightening", "Soothing"],
    keywords: ["face wash", "cleanser", "rice water", "amino acid", "ceramide np", "sensitive skin", "gentle", "low foam"],
  },
  {
    name: "PDRN & Multi-Peptide Glass Skin Face Serum",
    slug: "pdrn-multi-peptide-glass-skin-serum",
    categoryName: "Treat",
    categorySlug: "treat",
    categoryDesc: "Concentrated active serums & rejuvenation treatments",
    price: 899,
    mrp: 1299,
    size: "30 ml",
    color: "Luminous Dew",
    image: "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=800&q=80",
    badge: "Step 02 · Glass Skin",
    step: "02",
    keyActives: "PDRN + Multi-Peptides + 4% Niacinamide",
    description: "A lightweight, fast-absorbing, non-sticky rejuvenating serum that imparts an instant luminous glass-skin finish. Infused with cosmetic-grade PDRN, multi-peptide complex, and rice ferment to promote cellular elasticity, repair damaged barriers, and fade dark spots.",
    texture: "Lightweight, fast-absorbing, non-sticky, glass-skin finish",
    ingredients: [
      "Cosmetic Grade PDRN",
      "Multi-Peptide Complex",
      "Rice Ferment Filtrate",
      "Ceramide Complex",
      "Ectoin",
      "Multi-Molecular Hyaluronic Acid",
      "Beta-Glucan",
      "Panthenol",
      "Adenosine",
      "Centella Asiatica Extract",
      "Niacinamide (4%)"
    ],
    benefits: ["Deep Hydration", "Radiant Brightening", "Barrier Repair", "Anti-Aging & Elasticity", "Skin Rejuvenation"],
    keywords: ["face serum", "pdrn", "peptides", "glass skin", "rice ferment", "niacinamide", "anti aging", "rejuvenation"],
  },
  {
    name: "Rice Ferment & Ceramide Cloud Moisturizer",
    slug: "rice-ferment-ceramide-cloud-moisturizer",
    categoryName: "Moisturise",
    categorySlug: "moisturise",
    categoryDesc: "Lightweight Korean lipid barrier cloud creams",
    price: 749,
    mrp: 999,
    size: "50 g",
    color: "Cloud Gel-Cream",
    image: "https://images.unsplash.com/photo-1601049541289-9b1b7bbbfe19?auto=format&fit=crop&w=800&q=80",
    badge: "Step 03 · Gel-Cream",
    step: "03",
    keyActives: "Rice Ferment + Ceramide NP/AP/EOP + Squalane",
    description: "A lightweight Korean gel-cream engineered specifically for the Indian climate. Absorbs rapidly with zero greasy residue while replenishing essential ceramides, cholesterol, and squalane for long-lasting hydration and a healthy radiant glow.",
    texture: "Lightweight Korean gel-cream, non-greasy, fast-absorbing",
    ingredients: [
      "Rice Ferment Filtrate",
      "Ceramide Complex (NP/AP/EOP)",
      "Cholesterol",
      "Essential Fatty Acids",
      "Plant Squalane",
      "Ectoin",
      "Panthenol",
      "Beta-Glucan",
      "Multi-Molecular Hyaluronic Acid",
      "Madecassoside"
    ],
    benefits: ["Long-Lasting Hydration", "Barrier Restoration", "Nourishing", "Smooth & Radiant Glow", "Zero Greasiness"],
    keywords: ["moisturizer", "gel cream", "ceramide", "rice ferment", "squalane", "ectoin", "korean skincare", "indian climate"],
  },
  {
    name: "Rice Ferment & Ectoin Invisible Sunscreen SPF 50+ PA++++",
    slug: "rice-ferment-ectoin-sunscreen-spf50",
    categoryName: "Protect",
    categorySlug: "protect",
    categoryDesc: "Broad spectrum high UV & blue light protection",
    price: 699,
    mrp: 899,
    size: "50 ml",
    color: "Invisible Fluid",
    image: "https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?auto=format&fit=crop&w=800&q=80",
    badge: "Step 04 · SPF 50+ PA++++",
    step: "04",
    keyActives: "Broad Spectrum UV + Rice Ferment + Ectoin",
    description: "Lightweight Korean-style invisible fluid sunscreen delivering broad-spectrum UVA and UVB protection. Water and sweat-resistant formula with zero white cast and zero greasy residue, fortified with Ceramides, Rice Water, and Ectoin.",
    texture: "Lightweight Korean-style invisible fluid, no white cast, non-greasy, sweat-resistant",
    ingredients: [
      "Broad-Spectrum UVA/UVB Filter System (SPF 50+ PA++++)",
      "Ceramide Complex",
      "Rice Ferment Filtrate",
      "Panthenol",
      "Ectoin",
      "Hyaluronic Acid"
    ],
    benefits: ["Broad-Spectrum SPF 50+ PA++++", "Zero White Cast", "Non-Greasy & Sweat-Resistant", "Barrier Shield", "Weightless Daily Wear"],
    keywords: ["sunscreen", "spf 50", "pa++++", "rice ferment", "ectoin", "no white cast", "korean sunscreen", "sweat resistant"],
  },
];

async function seedFourCoreProducts() {
  console.log("🌾 Seeding 4 Premium Skincare Products...");

  // Deactivate any other products
  await prisma.product.updateMany({
    data: { isActive: false },
  });

  for (const item of FOUR_CORE_PRODUCTS) {
    // 1. Upsert Category
    const category = await prisma.category.upsert({
      where: { slug: item.categorySlug },
      update: {
        name: item.categoryName,
        description: item.categoryDesc,
      },
      create: {
        name: item.categoryName,
        slug: item.categorySlug,
        description: item.categoryDesc,
      },
    });

    // 2. Upsert Product
    const product = await prisma.product.upsert({
      where: { slug: item.slug },
      update: {
        name: item.name,
        description: item.description,
        categoryId: category.id,
        brand: "VANA",
        keywords: item.keywords,
        isActive: true,
      },
      create: {
        name: item.name,
        slug: item.slug,
        description: item.description,
        categoryId: category.id,
        brand: "VANA",
        keywords: item.keywords,
        isActive: true,
      },
    });

    // 3. Upsert Primary Image
    await prisma.productImage.deleteMany({
      where: { productId: product.id },
    });
    await prisma.productImage.create({
      data: {
        productId: product.id,
        url: item.image,
        alt: item.name,
        isPrimary: true,
      },
    });

    // 4. Upsert Variant
    await prisma.productVariant.deleteMany({
      where: { productId: product.id },
    });
    await prisma.productVariant.create({
      data: {
        productId: product.id,
        sku: `VANA-${item.categorySlug.toUpperCase()}-${item.size.replace(/\s+/g, "")}`,
        size: item.size,
        color: item.color,
        price: item.price,
        mrp: item.mrp,
        stock: 100,
        lowStockThreshold: 10,
      },
    });

    console.log(`✓ Seeded: ${item.name} (${item.size}) - ₹${item.price}`);
  }

  console.log("✨ All 4 Premium Skincare Products successfully seeded into database!");
}

seedFourCoreProducts()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
