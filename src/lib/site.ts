// Site configuration, brand assets, banners, reels, and FAQ data for OZELIS

export interface HeroBanner {
  id: string;
  badge?: string;
  headline: string;
  tagline?: string;
  subtext: string;
  buttonText: string;
  buttonLink: string;
  secondaryButtonText?: string;
  secondaryButtonLink?: string;
  highlightPills?: string[];
  statBadge?: { value: string; label: string };
  rating?: string;
  mobileImage?: string;
  desktopImage?: string;
  productImage?: string;
}

export interface ReviewItem {
  id: string;
  author: string;
  location: string;
  rating: number;
  productName: string;
  skinType: string;
  comment: string;
  verified: boolean;
  productImage?: string;
  timeAgo?: string;
  initials?: string;
  realTip?: string;
  tipTag?: string;
  productSlug?: string;
}

export interface ProductVideoReel {
  id: string;
  step: string;
  title: string;
  productName: string;
  price: number;
  comparePrice: number;
  slug: string;
  poster: string;
  productImage: string;
  videoUrl?: string;
  duration: string;
  views: string;
  highlight: string;
  size: string;
  rating: number;
  reviewsCount: number;
  variants: string[];
  keyActives: string[];
}

export interface FAQItem {
  question: string;
  answer: string;
  category: "routine" | "ingredients" | "shipping";
}

export const siteConfig = {
  name: "OZELIS",
  tagline: "Luxury Botanical Skincare powered by Rice Ferment, PDRN & Ceramides.",
  welcomeCouponCode: "FIRST10",
  freeDeliveryThreshold: 499,
  shippingFee: 49,
  codFee: 40,
  prepaidDiscountPercent: 10,
  lowStockDefault: 5,
  announcement: "Free delivery above ₹499 • Use code FIRST10 for 10% off • Cash on delivery available",
  announcements: [
    "FREE DELIVERY ABOVE ₹499",
    "USE CODE: FIRST10 FOR EXTRA 10% OFF",
    "CASH ON DELIVERY (COD) AVAILABLE",
    "DERMATOLOGIST TESTED • 100% CLEAN BOTANICALS",
    "SAVE ON THE COMPLETE RITUAL BOX",
  ],
  logo: "/images/ozelis-logo.webp",

  company: {
    name: "OZELIS BOTANICALS PRIVATE LIMITED",
    tradeName: "OZELIS Luxury Botanical Formulations",
    address: "Tower B, Level 8, Prestige Tech Park, Marathahalli-Sarjapur Outer Ring Road, Bengaluru, Karnataka 560103, India",
    email: "care@ozelis.in",
    phone: "+91 98765 43210",
    gstin: "29AABCO1234F1Z5",
    cin: "U24246KA2024PTC189021",
    supportHours: "Mon–Sat, 9:00 AM – 7:00 PM IST",
  },

  // 1. Hero Banner (OZELIS Luxury Single Static Banner)
  heroBanners: [
    {
      id: "banner-ceramide-cloud-cream",
      badge: "Deep Barrier Hydration",
      headline: "Rice Ferment Ceramide Cloud Cream",
      tagline: "Weightless 24-Hour Moisture Lock",
      subtext: "A breathable cloud melt powered by Plant Squalane, Madecassoside, and Multi-Molecular Hyaluronic Acid. Calms redness and repairs damaged skin overnight.",
      buttonText: "Shop Cloud Cream",
      buttonLink: "/products/rice-ferment-ceramide-cloud-moisturizer",
      secondaryButtonText: "View Collection",
      secondaryButtonLink: "/products",
      desktopImage: "/images/ozelis-cloud-cream-banner.webp",
      mobileImage: "/images/ozelis-cloud-cream-banner.webp",
      productImage: "/images/ozelis-cloud-cream-banner.webp",
    },
  ] as HeroBanner[],

  // 2. Trust Strip items
  trustItems: [
    {
      title: "Dermatologist Tested",
      desc: "Gentle for sensitive & acne-prone Indian skin",
    },
    {
      title: "Clean Bio-Actives",
      desc: "Rice ferment, PDRN & ceramides, no parabens",
    },
    {
      title: "Free Delivery Above ₹499",
      desc: "Cash on delivery available nationwide",
    },
    {
      title: "7-Day Easy Returns",
      desc: "Hassle-free doorstep collection across India",
    },
  ],

  // 3. Shoppable Video Reels (Sugar Cosmetics & Foxtale style Bestsellers)
  videoReels: [
    {
      id: "reel-1",
      step: "01 Cleanse",
      title: "Creamy Low-Foam Cleanse",
      productName: "Rice Water Amino Acid Face Wash",
      price: 549,
      comparePrice: 749,
      slug: "rice-water-amino-acid-face-wash",
      poster: "/images/products/p-1.webp",
      productImage: "/images/products/p-1.webp",
      videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-woman-washing-her-face-with-water-in-the-morning-42616-large.mp4",
      duration: "0:15",
      views: "18.4k",
      highlight: "Gentle low-foam amino cleansing",
      size: "100 ml / 3.4 fl. oz.",
      rating: 4.9,
      reviewsCount: 148,
      variants: [
        "100 ml - Daily Ritual",
        "200 ml - Value Pack",
        "50 ml - Travel Pack",
      ],
      keyActives: [
        "Rice Ferment Filtrate",
        "Amino Acid Surfactants",
        "Centella Asiatica",
        "Panthenol (Vitamin B5)",
        "Ceramide NP",
      ],
    },
    {
      id: "reel-2",
      step: "02 Treat",
      title: "The Glass Skin Drop",
      productName: "PDRN & Multi-Peptide Face Serum",
      price: 899,
      comparePrice: 1299,
      slug: "pdrn-multi-peptide-glass-skin-serum",
      poster: "/images/products/p-2.webp",
      productImage: "/images/products/p-2.webp",
      videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-woman-applying-moisturizer-on-her-face-42617-large.mp4",
      duration: "0:20",
      views: "34.1k",
      highlight: "Dewy, glass-skin cellular repair",
      size: "30 ml / 1.0 fl. oz.",
      rating: 5.0,
      reviewsCount: 215,
      variants: [
        "30 ml - Glass Dropper",
        "50 ml - Jumbo Glow Edition",
        "15 ml - Discovery Vial",
      ],
      keyActives: [
        "Cosmetic PDRN",
        "Multi-Peptide Complex",
        "Rice Ferment Filtrate",
        "Ceramide Complex",
        "4% Niacinamide",
      ],
    },
    {
      id: "reel-3",
      step: "03 Moisturise",
      title: "Korean Cloud Melt",
      productName: "Rice Ferment Ceramide Cloud Cream",
      price: 749,
      comparePrice: 999,
      slug: "rice-ferment-ceramide-cloud-moisturizer",
      poster: "/images/products/p-3.webp",
      productImage: "/images/products/p-3.webp",
      videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-applying-face-cream-slow-motion-42621-large.mp4",
      duration: "0:18",
      views: "27.8k",
      highlight: "Instant 24hr barrier lock without grease",
      size: "50 g / 1.7 oz.",
      rating: 4.9,
      reviewsCount: 182,
      variants: [
        "50 g - Daily Cloud Tub",
        "100 g - Eco Refill Pod",
        "30 g - Travel Jar",
      ],
      keyActives: [
        "Rice Ferment Filtrate",
        "Ceramide NP/AP/EOP",
        "Plant Squalane",
        "Ectoin & Madecassoside",
        "Multi-Molecular Hyaluronic Acid",
      ],
    },
    {
      id: "reel-4",
      step: "04 Protect",
      title: "Zero White Cast Shield",
      productName: "Invisible Fluid Sunscreen SPF 50+",
      price: 699,
      comparePrice: 899,
      slug: "rice-ferment-ectoin-sunscreen-spf50",
      poster: "/images/products/p-4.webp",
      productImage: "/images/products/p-4.webp",
      videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-woman-massaging-her-face-gently-42619-large.mp4",
      duration: "0:22",
      views: "42.9k",
      highlight: "Ultra-fluid invisible shield with zero white cast",
      size: "50 ml / 1.7 fl. oz.",
      rating: 4.9,
      reviewsCount: 264,
      variants: [
        "50 ml - Ultra-Fluid Shield",
        "100 ml - Duo Saver Pack",
        "30 ml - Pocket SPF Tube",
      ],
      keyActives: [
        "Broad Spectrum SPF 50+ PA++++",
        "Rice Ferment Filtrate",
        "Ectoin",
        "Ceramide NP",
        "Panthenol (Vitamin B5)",
      ],
    },
    {
      id: "reel-5",
      step: "Complete Ritual",
      title: "The 4-Piece Barrier Protocol",
      productName: "The Complete OZELIS Ritual Box",
      price: 2499,
      comparePrice: 3946,
      slug: "rice-water-amino-acid-face-wash",
      poster: "/images/products/ozelis-gift-set.jpg",
      productImage: "/images/products/ozelis-gift-set.jpg",
      videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-woman-applying-moisturizer-on-her-face-42617-large.mp4",
      duration: "0:28",
      views: "58.2k",
      highlight: "Save 37% • Includes all 4 full-sized essentials",
      size: "4 Full-Sized Essentials",
      rating: 5.0,
      reviewsCount: 412,
      variants: [
        "Complete 4-Piece Box",
        "Routine Box + Free Velvet Pouch",
      ],
      keyActives: [
        "Rice Ferment",
        "PDRN",
        "Multi-Peptides",
        "Ceramides",
        "SPF 50+ PA++++",
      ],
    },
  ] as ProductVideoReel[],

  // 4. Welcome Offer
  welcomeOffer: {
    badge: "Special Welcome Gift",
    title: "Get 10% off on your first OZELIS ritual",
    subtext: "Use code at checkout. Valid on orders above ₹499.",
    code: "FIRST10",
    buttonText: "Shop the Routine",
    buttonLink: "/products",
  },

  // 5. Frequently Asked Questions (FAQ Section)
  faqs: [
    {
      question: "What makes the OZELIS 4-Step Barrier Protocol unique?",
      answer:
        "Unlike Western skincare formulated for cold dry weather, OZELIS products are calibrated specifically for Indian climate (high humidity, heat, and intense UV exposure). We combine Asian fermented rice water, restorative PDRN, and bio-identical ceramides into weightless, fast-absorbing textures that will never clog pores or feel sticky.",
      category: "routine",
    },
    {
      question: "Are OZELIS products suitable for sensitive or acne-prone skin?",
      answer:
        "Yes, 100%. All four products are dermatologically tested, non-comedogenic, and fragrance-free. Our face wash uses ultra-gentle amino acid surfactants (pH 5.5), while our serum and cream contain Centella Asiatica, Panthenol, and Madecassoside to actively calm flare-ups and redness.",
      category: "ingredients",
    },
    {
      question: "Does the SPF 50+ sunscreen leave any white cast on Indian skin tones?",
      answer:
        "None at all. Our Invisible Fluid Sunscreen SPF 50+ PA++++ is formulated with modern Korean-style fluid dispersion that absorbs within seconds, leaving a completely invisible, semi-matte finish with zero white cast and zero greasy residue on all skin tones.",
      category: "routine",
    },
    {
      question: "What is cosmetic-grade PDRN and how does it benefit my skin?",
      answer:
        "PDRN (Polydeoxyribonucleotide) is a celebrated cellular bio-activator in Korean medical aesthetics. It encourages natural collagen renewal, enhances cellular elasticity, and speeds up barrier healing, helping you achieve a smooth, plumper 'glass skin' finish.",
      category: "ingredients",
    },
    {
      question: "In what order should I use the 4 products?",
      answer:
        "Morning (AM): Step 01 Cleanse → Step 02 PDRN Serum → Step 03 Cloud Moisturizer → Step 04 Invisible Sunscreen SPF 50+.\nNight (PM): Step 01 Cleanse → Step 02 PDRN Serum → Step 03 Cloud Moisturizer.",
      category: "routine",
    },
    {
      question: "How long does shipping take and is Cash on Delivery (COD) available?",
      answer:
        "Orders placed before 2:00 PM IST are dispatched on the same business day. Delivery takes 2 to 4 business days across India. Free shipping is provided on all orders above ₹499, and Cash on Delivery (COD) is available at all serviceable pin codes.",
      category: "shipping",
    },
  ] as FAQItem[],

  // 6. Real Tips. Honest Reviews. (Fashion Colour inspired expert & consumer reviews)
  reviews: [
    {
      id: "rev-1",
      author: "Ananya Iyer",
      location: "Bengaluru",
      rating: 5,
      productName: "Rice Ferment & Ceramide Cloud Moisturizer",
      productSlug: "rice-ferment-ceramide-cloud-moisturizer",
      skinType: "Combination / Sensitive Skin",
      tipTag: "BARRIER PRO TIP",
      realTip: "Pat onto slightly damp skin within 60 seconds of serum application for maximum 24h ceramide barrier lock without shine.",
      comment:
        "Finally a luxury moisturizer that hydrates deeply without turning shiny in Bangalore humidity. The Korean gel-cream texture sinks in within seconds and keeps my barrier calm all day.",
      verified: true,
      timeAgo: "2 days ago",
      initials: "AI",
      productImage: "/images/products/ozelis-moisturizer.webp",
    },
    {
      id: "rev-2",
      author: "Pooja Deshmukh",
      location: "Mumbai",
      rating: 5,
      productName: "Rice Ferment & Ectoin Invisible Sunscreen SPF 50+",
      productSlug: "rice-ferment-ectoin-invisible-sunscreen",
      skinType: "Oily / Acne-Prone Skin",
      tipTag: "SUNCARE TIP",
      realTip: "Follow the two-finger rule. Absorbs in 15 seconds with zero white cast and zero pilling under primer or foundation.",
      comment:
        "Zero white cast on wheatish Indian skin and does not melt off in the humid Mumbai train rush. Leaves an invisible velvety finish that does not pill under makeup.",
      verified: true,
      timeAgo: "5 days ago",
      initials: "PD",
      productImage: "/images/products/ozelis-sunscreen.webp",
    },
    {
      id: "rev-3",
      author: "Kavita Rao",
      location: "Hyderabad",
      rating: 5,
      productName: "Rice Water & Amino Acid Barrier Face Wash",
      productSlug: "rice-water-amino-acid-face-wash",
      skinType: "Dry / Sensitive Skin",
      tipTag: "CLEANSING TIP",
      realTip: "Lather in wet palms for 10 seconds before massaging. The low-foam amino acid matrix cleanses impurities without stripping natural lipids.",
      comment:
        "A true low-foam amino acid cleanser. Leaves skin feeling velvety soft and nourished instead of squeaky clean and stripped. Amazing for morning wash.",
      verified: true,
      timeAgo: "1 week ago",
      initials: "KR",
      productImage: "/images/products/ozelis-face-wash.webp",
    },
    {
      id: "rev-4",
      author: "Rhea Sen",
      location: "Kolkata",
      rating: 5,
      productName: "PDRN & Multi-Peptide Glass Skin Face Serum",
      productSlug: "pdrn-multi-peptide-glass-skin-serum",
      skinType: "Uneven Texture / Post-Acne",
      tipTag: "GLASS-SKIN TIP",
      realTip: "Press (don't rub) 3-4 drops across cheeks and forehead for that authentic K-Beauty glass-skin radiance and faster mark repair.",
      comment:
        "Gives an actual glass-skin glow without feeling sticky. My acne marks have faded noticeably in three weeks. Easily the best serum I have used this year.",
      verified: true,
      timeAgo: "1 week ago",
      initials: "RS",
      productImage: "/images/products/ozelis-face-serum.webp",
    },
    {
      id: "rev-5",
      author: "Dr. Meera Kapoor",
      location: "New Delhi",
      rating: 5,
      productName: "The Complete OZELIS 4-Piece Ritual Box",
      productSlug: "rice-water-amino-acid-face-wash",
      skinType: "Dehydrated / Barrier Repair",
      tipTag: "DERMATOLOGIST TIP",
      realTip: "Pair Steps 01 to 04 consistently AM & PM. Barrier lipids require 14 continuous days of bio-compatible ceramide and PDRN nourishment to fully regenerate.",
      comment:
        "The harmony between the rice water cleanser, PDRN serum, and cloud cream is remarkable. My dry patches disappeared within 10 days of consistent AM/PM use.",
      verified: true,
      timeAgo: "2 weeks ago",
      initials: "MK",
      productImage: "/images/products/ozelis-gift-set.jpg",
    },
  ] as ReviewItem[],
};
