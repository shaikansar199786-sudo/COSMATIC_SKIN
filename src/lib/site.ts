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
  announcement: "Use code FIRST10 for 10% off",
  announcements: [
    "USE CODE: FIRST10 FOR 10% OFF",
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

  // 1. Hero Banner (populated from Admin CMS)
  heroBanners: [] as HeroBanner[],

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

  // 3. Shoppable Video Reels (populated from Admin CMS)
  videoReels: [] as ProductVideoReel[],

  // 4. Welcome Offer
  welcomeOffer: {
    badge: "Special Welcome Gift",
    title: "Get 10% off on your first OZELIS ritual",
    subtext: "Use code at checkout. Valid on orders above ₹499.",
    code: "FIRST10",
    buttonText: "Shop the Routine",
    buttonLink: "/products",
  },

  // 5. Frequently Asked Questions (populated from Admin CMS)
  faqs: [] as FAQItem[],

  // 6. Real Tips. Honest Reviews. (populated from Admin CMS)
  reviews: [] as ReviewItem[],
};
