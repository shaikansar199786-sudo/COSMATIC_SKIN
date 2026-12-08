export interface BlogSection {
  heading: string;
  body: string;
}

export interface BlogArticle {
  slug: string;
  title: string;
  excerpt: string;
  category: "Ingredient Science" | "Daily Ritual" | "Sun Care" | "Barrier Care";
  readTime: string;
  publishedAt: string;
  coverImage: string;
  author: string;
  keyTakeaways: string[];
  sections: BlogSection[];
  recommendedProduct: {
    name: string;
    slug: string;
    image: string;
    price: number;
    tagline: string;
  };
}

export const BLOG_CATEGORIES = [
  "All",
  "Ingredient Science",
  "Daily Ritual",
  "Sun Care",
  "Barrier Care",
] as const;

export const BLOG_ARTICLES: BlogArticle[] = [
  {
    slug: "why-rice-ferment-is-the-secret-to-glass-skin",
    title: "Why Rice Ferment Is the Secret to Weightless Glass Skin",
    excerpt:
      "Discover how centuries-old Asian rice fermentation breaks botanical nutrients into skin-compatible micro-molecules that brighten and hydrate without heaviness.",
    category: "Ingredient Science",
    readTime: "4 min read",
    publishedAt: "December 2026",
    coverImage: "/images/ozelis-k-beauty-banner.webp",
    author: "OZELIS Formulation Lab",
    keyTakeaways: [
      "Fermentation breaks down starches and proteins into smaller amino acids and inositol for faster absorption.",
      "Naturally supports skin barrier pH (5.5) while gently brightening dullness.",
      "Delivers dewy, non-sticky hydration ideal for humid Indian weather.",
    ],
    sections: [
      {
        heading: "What Makes Fermented Rice Water Different?",
        body: "Plain rice water has been used in East Asian beauty rituals for generations, but controlled bio-fermentation takes it a step further. During fermentation, natural enzymes break down complex molecules into amino acids, organic acids, and antioxidants like ferulic acid and inositol—allowing them to penetrate the upper epidermis smoothly without leaving a heavy film.",
      },
      {
        heading: "Why It Works So Well in Indian Humidity",
        body: "Thick, occlusive creams often trap sweat and trigger congestion in tropical climates. Rice ferment filtrate provides humectant-rich hydration that feels like water on contact, calming visible redness and refining uneven texture while keeping pores clear.",
      },
      {
        heading: "How to Pair It in Your Daily Routine",
        body: "Start with a low-foam pH 5.5 amino acid cleanser infused with rice water, then seal that hydration in with a ceramide-rich cloud moisturizer while skin is still slightly damp.",
      },
    ],
    recommendedProduct: {
      name: "Rice Water Amino Acid Face Wash",
      slug: "rice-water-amino-acid-face-wash",
      image: "/images/products/p-1.webp",
      price: 549,
      tagline: "Step 01 · Gentle pH 5.5 low-foam cleanser",
    },
  },
  {
    slug: "pdrn-explained-korean-cellular-repair-for-indian-skin",
    title: "PDRN Explained: Korean Cellular Repair for Resilient, Plump Skin",
    excerpt:
      "Once reserved for clinical Korean aesthetic treatments, cosmetic-grade PDRN is transforming daily serums—helping repair stressed skin barriers and fade post-acne marks.",
    category: "Ingredient Science",
    readTime: "5 min read",
    publishedAt: "November 2026",
    coverImage: "/images/products/p-2.webp",
    author: "OZELIS Formulation Lab",
    keyTakeaways: [
      "Cosmetic PDRN supports natural skin renewal, elasticity, and barrier recovery.",
      "Pairs synergistically with multi-peptides and 4% niacinamide for glass-skin clarity.",
      "Gentle enough for sensitive, post-blemish, and dehydrated skin.",
    ],
    sections: [
      {
        heading: "What Is Cosmetic PDRN?",
        body: "PDRN (Polydeoxyribonucleotide) is a celebrated bio-activator in Korean skincare science. In topical serums, it works alongside soothing humectants and peptides to visibly calm micro-stress, improve skin bounce, and support faster recovery after breakouts or UV exposure.",
      },
      {
        heading: "The Power of Combining PDRN + Multi-Peptides",
        body: "While PDRN focuses on cellular comfort and renewal, multi-peptides signal firmer-looking skin texture and 4% niacinamide helps visibly balance oil and brighten post-blemish marks. Together in a water-light serum, they create that plump, reflective 'glass skin' finish.",
      },
    ],
    recommendedProduct: {
      name: "PDRN & Multi-Peptide Face Serum",
      slug: "pdrn-multi-peptide-glass-skin-serum",
      image: "/images/products/p-2.webp",
      price: 899,
      tagline: "Step 02 · Cellular glow & barrier repair serum",
    },
  },
  {
    slug: "how-to-build-a-4-step-barrier-ritual-for-humid-weather",
    title: "How to Build a 4-Step Barrier Ritual for Humid Weather",
    excerpt:
      "You don't need a 10-step shelf to get healthy skin. Here is the exact AM & PM sequence that keeps your barrier calm, hydrated, and shine-free.",
    category: "Daily Ritual",
    readTime: "4 min read",
    publishedAt: "November 2026",
    coverImage: "/images/ozelis-cloud-cream-banner.webp",
    author: "OZELIS Skincare Concierge",
    keyTakeaways: [
      "Over-layering heavy products in humid weather can congest pores and weaken the barrier.",
      "Four purposeful steps—Cleanse, Treat, Moisturise, Protect—cover 100% of daily skin needs.",
      "Consistency over 14 days delivers visibly calmer, smoother skin.",
    ],
    sections: [
      {
        heading: "Morning (AM): Cleanse, Treat, Moisturise, Protect",
        body: "Begin with a gentle amino acid wash to remove overnight oil without stripping lipids. Press 3–4 drops of PDRN peptide serum onto damp skin, follow with a pea-sized layer of ceramide cloud cream, and finish with two fingers of invisible SPF 50+ sunscreen.",
      },
      {
        heading: "Evening (PM): Repair While You Sleep",
        body: "At night, cleanse away sunscreen and urban pollution, apply your PDRN serum to support overnight renewal, and lock everything in with your ceramide moisturizer so you wake up with soft, balanced skin.",
      },
    ],
    recommendedProduct: {
      name: "The Complete OZELIS Ritual Box",
      slug: "the-complete-ozelis-ritual-box",
      image: "/images/products/ozelis-gift-set.jpg",
      price: 2499,
      tagline: "All 4 full-sized essentials · Save 37%",
    },
  },
  {
    slug: "zero-white-cast-sunscreen-guide-for-indian-skin-tones",
    title: "The Zero White Cast Sunscreen Guide for Indian Skin Tones",
    excerpt:
      "Why traditional sunscreens leave a chalky cast or pill under makeup—and how modern fluid dispersion + Ectoin solves daily UV protection.",
    category: "Sun Care",
    readTime: "3 min read",
    publishedAt: "October 2026",
    coverImage: "/images/products/p-4.webp",
    author: "OZELIS Skincare Concierge",
    keyTakeaways: [
      "Always apply two full finger-lengths of SPF 50+ PA++++ for face and neck.",
      "Fluid emulsion textures absorb in under 15 seconds with zero chalky residue.",
      "Ectoin adds extra defense against heat stress and blue-light/pollution fatigue.",
    ],
    sections: [
      {
        heading: "Why White Cast Happens",
        body: "Older sunscreen bases rely on heavy waxes and poorly dispersed mineral particles that sit on top of melanin-rich skin, creating an ashy grey or purple cast. Modern Korean-style fluid emulsions suspend broad-spectrum filters evenly so they turn completely transparent on contact.",
      },
      {
        heading: "Why Ectoin Belongs in Your SPF",
        body: "Ectoin is an extremolyte molecule that binds water around skin cells, shielding them from heat, dryness, and environmental stress. Paired with rice ferment and SPF 50+ PA++++, it keeps skin calm even during peak afternoon commutes.",
      },
    ],
    recommendedProduct: {
      name: "Invisible Fluid Sunscreen SPF 50+",
      slug: "rice-ferment-ectoin-sunscreen-spf50",
      image: "/images/products/p-4.webp",
      price: 699,
      tagline: "Step 04 · Zero white cast PA++++ shield",
    },
  },
  {
    slug: "ceramides-vs-hyaluronic-acid-what-your-skin-barrier-needs",
    title: "Ceramides vs. Hyaluronic Acid: What Your Skin Barrier Actually Needs",
    excerpt:
      "Hyaluronic acid pulls water in, while ceramides lock it there. Learn why combining both in a cloud-cream texture transforms dehydrated skin.",
    category: "Barrier Care",
    readTime: "4 min read",
    publishedAt: "October 2026",
    coverImage: "/images/products/p-3.webp",
    author: "OZELIS Formulation Lab",
    keyTakeaways: [
      "Hyaluronic acid hydrates by drawing moisture into the epidermis.",
      "Ceramides (NP, AP, EOP) rebuild the mortar between skin cells to prevent moisture loss.",
      "Using both together prevents tightness without greasy occlusion.",
    ],
    sections: [
      {
        heading: "The Brick-and-Mortar Analogy",
        body: "Think of your skin barrier as a brick wall: skin cells are the bricks, and ceramides are the lipid mortar holding them together. When that mortar is depleted by harsh cleansers or AC dryness, water escapes rapidly—even if you apply hydrating serums.",
      },
      {
        heading: "Why 3 Essential Ceramides Matter",
        body: "Combining Ceramide NP, AP, and EOP alongside plant squalane and multi-molecular hyaluronic acid replenishes both water and lipids simultaneously, leaving skin bouncy, calm, and matte-dewy for 24 hours.",
      },
    ],
    recommendedProduct: {
      name: "Rice Ferment Ceramide Cloud Cream",
      slug: "rice-ferment-ceramide-cloud-moisturizer",
      image: "/images/products/p-3.webp",
      price: 749,
      tagline: "Step 03 · 24hr weightless barrier lock",
    },
  },
  {
    slug: "am-vs-pm-skincare-order-common-mistakes-to-avoid",
    title: "AM vs. PM Skincare Order: 5 Common Mistakes to Avoid",
    excerpt:
      "From applying serum on bone-dry skin to skipping cleanser in the morning—fix these five subtle habits for noticeably clearer skin.",
    category: "Daily Ritual",
    readTime: "4 min read",
    publishedAt: "September 2026",
    coverImage: "/images/ozelis-collection-banner.webp",
    author: "OZELIS Skincare Concierge",
    keyTakeaways: [
      "Always layer from thinnest (watery serum) to thickest (cloud cream & SPF).",
      "Apply hydrating serums on slightly damp skin within 60 seconds of cleansing.",
      "Never skip gentle cleansing at night—even if you only wore sunscreen.",
    ],
    sections: [
      {
        heading: "Mistake 1: Waiting Too Long After Cleansing",
        body: "Leaving your face bare for 5–10 minutes after washing lets surface water evaporate and leaves skin tight. Pat gently with a clean towel and apply your serum while skin is still slightly damp.",
      },
      {
        heading: "Mistake 2: Using Harsh Stripping Cleansers",
        body: "That 'squeaky clean' feeling actually means your natural pH 5.5 lipid barrier has been stripped. Switching to a low-foam amino acid cleanser keeps your skin soft and balanced from step one.",
      },
    ],
    recommendedProduct: {
      name: "Rice Water Amino Acid Face Wash",
      slug: "rice-water-amino-acid-face-wash",
      image: "/images/products/p-1.webp",
      price: 549,
      tagline: "Step 01 · Balanced pH 5.5 daily cleanser",
    },
  },
];

