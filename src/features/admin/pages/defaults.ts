import { siteConfig } from "@/lib/site";

export interface CmsSectionSeed {
  key: string;
  type: string;
  title: string;
  description: string;
  sortOrder: number;
  isVisible: boolean;
  data: Record<string, any>;
}

export interface CmsPageSeed {
  key: string;
  title: string;
  livePath: string;
  seoTitle: string;
  seoDescription: string;
  sections: CmsSectionSeed[];
}

export const DEFAULT_SITE_SETTINGS = {
  id: "default",
  brandName: siteConfig.name || "OZELIS",
  logo: "/images/ozelis-logo.webp",
  favicon: "/favicon.ico",
  supportEmail: siteConfig.company.email,
  helplinePhone: siteConfig.company.phone,
  whatsapp: siteConfig.company.phone,
  supportHours: siteConfig.company.supportHours,
  address: "OZELIS Botanicals, Bandra West, Mumbai 400050, India",
  socialLinks: {
    instagram: "https://instagram.com/ozelis.skincare",
    facebook: "https://facebook.com/ozelis.skincare",
    youtube: "",
  },
  announcementMessages: siteConfig.announcements,
  welcomeCouponCode: siteConfig.welcomeCouponCode,
  freeDeliveryLimit: siteConfig.freeDeliveryThreshold,
  codFee: siteConfig.codFee,
  prepaidDiscountPercent: siteConfig.prepaidDiscountPercent,
  walletTermsText:
    "Store credit is valid for future OZELIS orders only and cannot be withdrawn to bank/UPI.",
};

export const CMS_PAGE_SEEDS: CmsPageSeed[] = [
  {
    key: "home",
    title: "Home",
    livePath: "/",
    seoTitle: "OZELIS | Botanical Glass-Skin Skincare",
    seoDescription: "Clean, rice-ferment and ceramide skincare rituals crafted for Indian skin.",
    sections: [
      {
        key: "home.announcement",
        type: "announcement",
        title: "Announcement Bar",
        description: "Scrolling offer messages shown at the very top of the site.",
        sortOrder: 1,
        isVisible: true,
        data: {
          messages: siteConfig.announcements.map((text, idx) => ({
            id: `ann-${idx + 1}`,
            text,
            link: "/products",
          })),
        },
      },
      {
        key: "home.hero",
        type: "hero",
        title: "Hero Banners",
        description: "Main full-width banner slides shown at the top of the Home page.",
        sortOrder: 2,
        isVisible: true,
        data: {
          banners: [],
        },
      },
      {
        key: "home.categories",
        type: "categories",
        title: "Shop by Category",
        description: "Circular category cards shown below the hero banner.",
        sortOrder: 3,
        isVisible: true,
        data: {
          heading: "SHOP BY CATEGORY.",
          subheading: "",
          items: [],
        },
      },
      {
        key: "home.products",
        type: "products",
        title: "Core Products",
        description: "Featured daily skincare formulations.",
        sortOrder: 4,
        isVisible: true,
        data: {
          heading: "Our Products",
          subheading: "",
          mode: "automatic",
          productSlugs: [],
          ctaLabel: "View All",
          ctaLink: "/products",
        },
      },
      {
        key: "home.combo",
        type: "combo",
        title: "Combo Collection",
        description: "Value ritual boxes and gift sets.",
        sortOrder: 5,
        isVisible: true,
        data: {
          heading: "COMBO COLLECTION",
          subheading: "",
          mode: "automatic",
          productSlugs: [],
          ctaLabel: "",
          ctaLink: "",
          combos: [],
        },
      },
      {
        key: "home.story",
        type: "story",
        title: "Brand Story",
        description: "Our botanical philosophy section.",
        sortOrder: 6,
        isVisible: true,
        data: {
          eyebrow: "",
          heading: "",
          body: "",
          image: "",
          alt: "",
          videoUrl: "",
          ctaLabel: "",
          ctaLink: "",
          highlights: [],
        },
      },
      {
        key: "home.bestsellers",
        type: "bestsellers",
        title: "Bestsellers",
        description: "Most loved products on the storefront.",
        sortOrder: 7,
        isVisible: true,
        data: {
          heading: "BESTSELLERS",
          subheading: "",
          mode: "automatic",
          productSlugs: [],
          ctaLabel: "Explore bestsellers",
          ctaLink: "/products",
          reels: [],
        },
      },
      {
        key: "home.routine",
        type: "routine",
        title: "4-Step Routine",
        description: "Morning and evening layering guide.",
        sortOrder: 8,
        isVisible: true,
        data: {
          heading: "",
          subheading: "",
          steps: [],
        },
      },
      {
        key: "home.faq",
        type: "faq",
        title: "FAQ",
        description: "Common questions shown on the homepage.",
        sortOrder: 9,
        isVisible: true,
        data: {
          heading: "Frequently Asked Questions",
          subheading: "",
          items: [],
        },
      },
      {
        key: "home.reviews",
        type: "reviews",
        title: "Real Tips & Reviews",
        description: "Skincare tips and verified community testimonials.",
        sortOrder: 10,
        isVisible: true,
        data: {
          heading: "Real Tips. Honest Reviews.",
          subheading: "",
          items: [],
        },
      },
      {
        key: "home.newsletter",
        type: "newsletter",
        title: "Newsletter Box",
        description: "Email signup box with welcome offer.",
        sortOrder: 11,
        isVisible: true,
        data: {
          heading: "Join the OZELIS Ritual Club",
          subheading: `Get skincare guides and ${siteConfig.welcomeCouponCode} for 10% off your first order.`,
          buttonText: "Join Now",
          perkText: `Use code ${siteConfig.welcomeCouponCode} at checkout`,
        },
      },
    ],
  },
  {
    key: "about",
    title: "About Us",
    livePath: "/about",
    seoTitle: "About OZELIS | Our Story & Formulation Pillars",
    seoDescription: "Learn about OZELIS botanical science and clean formulation standards.",
    sections: [
      {
        key: "about.hero",
        type: "about_hero",
        title: "About Hero",
        description: "Top banner on the About Us page.",
        sortOrder: 1,
        isVisible: true,
        data: {
          eyebrow: "About OZELIS",
          heading: "About Us",
          subtitle: "PURE BOTANICAL SKINCARE INSPIRED BY NATURE AND BACKED BY CARE",
          image: "/images/ozelis-k-beauty-banner.webp",
          alt: "OZELIS Botanical Skincare",
        },
      },
      {
        key: "about.story",
        type: "about_story",
        title: "Company Story & Video",
        description: "Brand story, key stats, and studio video on About Us.",
        sortOrder: 2,
        isVisible: true,
        data: {
          eyebrow: `Welcome to ${siteConfig.name}`,
          heading: `Welcome to ${siteConfig.name} Botanicals`,
          paragraph1: `We are delighted to welcome you to ${siteConfig.name}. Rooted in Asian fermentation and calibrated for the Indian climate, our skincare is crafted to nourish, calm, and protect your skin barrier every single day.`,
          paragraph2:
            "Whether you are starting your first skincare ritual or refining your daily routine, every formula is pH 5.5 balanced, 100% vegan, and dermatologically tested—giving your skin effortless, weightless radiance without stickiness.",
          stats: [
            { value: "pH 5.5", label: "Barrier-Balanced" },
            { value: "100%", label: "Vegan & Cruelty-Free" },
            { value: "4-Step", label: "Daily Glass-Skin Ritual" },
            { value: "0%", label: "White Cast & Parabens" },
          ],
          videoUrl: "/videos/reel-2.mp4",
          posterUrl: "/images/ozelis-cloud-cream-banner.webp",
          badgeText: `The ${siteConfig.name} Botanical Studio`,
        },
      },
      {
        key: "about.pillars",
        type: "about_pillars",
        title: "Three Pillars",
        description: "Three core formulation pillars shown on About Us.",
        sortOrder: 3,
        isVisible: true,
        data: {
          heading: "PURE BOTANICAL SKINCARE INSPIRED BY NATURE AND BACKED BY CARE",
          pillars: [
            {
              id: "pil-1",
              title: "Cleanser & Serum",
              text: `Healthy skin begins with gentle, barrier-safe care. At ${siteConfig.name}, our Rice Water Amino Acid Face Wash and PDRN Glass-Skin Serum are crafted with fermented botanicals, niacinamide, and soothing centella to purify pores, brighten tone, and support long-term barrier resilience—naturally and safely for all skin types.`,
              image: "/images/products/p-2.webp",
              alt: "OZELIS PDRN & Multi-Peptide Glass Skin Face Serum",
            },
            {
              id: "pil-2",
              title: "Face Cream",
              text: `${siteConfig.name} Cloud Moisturizers are thoughtfully formulated using pure botanical extracts, plant squalane, and 3 essential ceramides. Each formula deeply nourishes, hydrates, and protects the skin while improving texture, glow, and elasticity—lightweight for Indian humidity and gentle for daily AM & PM use.`,
              image: "/images/products/p-3.webp",
              alt: "OZELIS Rice Ferment Ceramide Cloud Moisturizer",
            },
            {
              id: "pil-3",
              title: "Sun Protection",
              text: "Daily UV defense without heaviness or white cast. Our Invisible Fluid Sunscreen SPF 50+ PA++++ pairs broad-spectrum protection with rice ferment and ectoin to shield against harsh Indian sun, heat, and urban pollution while keeping your skin calm and breathable.",
              image: "/images/products/p-4.webp",
              alt: "OZELIS Invisible Sunscreen SPF 50+",
            },
          ],
        },
      },
      {
        key: "about.benefits",
        type: "about_benefits",
        title: "Benefits List",
        description: "Key customer commitments and standards.",
        sortOrder: 4,
        isVisible: true,
        data: {
          eyebrow: "The OZELIS Standard",
          heading: "Why Your Skin Loves OZELIS",
          subtitle:
            "Each product is carefully crafted using time-tested botanical ferments and clinical bio-actives—designed to nourish deeply while keeping skin calm and luminous.",
          benefits: [
            {
              id: "ben-1",
              title: "Nourishment & Hydration",
              description: "Crafted with safe, non-toxic bio-actives like Rice Ferment and Hyaluronic Acid that penetrate deeply, restoring moisture, softness, and a naturally healthy glass-skin glow.",
            },
            {
              id: "ben-2",
              title: "Age-Defying & Barrier Care",
              description: "Powered by cosmetic-grade PDRN, Multi-Peptides, and 3 Essential Ceramides that help soften fine lines, improve elasticity, and strengthen your skin barrier.",
            },
            {
              id: "ben-3",
              title: "Gentle for Every Skin Type",
              description: "Formulated without harsh chemicals, parabens, sulfates, or synthetic fragrances, ensuring calm, comfortable care even for sensitive and acne-prone Indian skin.",
            },
            {
              id: "ben-4",
              title: "Botanical Glow Enhancement",
              description: "Naturally refines skin texture, calms redness, and supports healthy cellular renewal for a smooth, radiant complexion without greasy residue.",
            },
            {
              id: "ben-5",
              title: "Eco-Conscious & Cruelty-Free",
              description: "Crafted with ethical practices, clean botanical sourcing, and 100% PETA-certified vegan standards that are kind to your skin and the environment.",
            },
          ],
          ctaBadge: "Complete Routine",
          ctaHeading: "Ready for the 4-Step Glass Skin Ritual?",
          ctaDescription:
            "Save 37% with our complete ritual box—Cleanse, Treat, Moisturise, and Protect.",
          ctaLabel: "Shop All Products",
          ctaLink: "/products",
        },
      },
      {
        key: "about.newsletter",
        type: "newsletter",
        title: "VIP Signup Box",
        description: "Newsletter perk box at the bottom of About Us.",
        sortOrder: 4,
        isVisible: true,
        data: {
          heading: "Unlock Your Welcome Perk",
          subheading: `Subscribe for formulation launches and use ${siteConfig.welcomeCouponCode} for 10% off.`,
          buttonText: "Claim Offer",
          perkText: `Code: ${siteConfig.welcomeCouponCode}`,
        },
      },
    ],
  },
  {
    key: "contact",
    title: "Contact",
    livePath: "/contact",
    seoTitle: "Contact Us | OZELIS Support",
    seoDescription: "Reach OZELIS skincare advisors by email, phone, or contact form.",
    sections: [
      {
        key: "contact.info",
        type: "contact_info",
        title: "Contact Page Details & Topics",
        description: "Intro text, topic options, and where contact messages are stored.",
        sortOrder: 1,
        isVisible: true,
        data: {
          heading: "We're here to help",
          intro: "Questions about your routine, order tracking, or ingredients? Send us a message below.",
          topics: ["Order & Delivery", "Skincare Routine Advice", "Returns & Refunds", "Bulk / Gifting"],
          destinationNote: "All contact submissions are saved to the database (Message table).",
        },
      },
    ],
  },
  {
    key: "products",
    title: "Products Page",
    livePath: "/products",
    seoTitle: "Shop All Skincare | OZELIS",
    seoDescription: "Explore OZELIS cleansers, serums, moisturizers, sunscreens, and ritual sets.",
    sections: [
      {
        key: "products.config",
        type: "products_config",
        title: "Catalog Page Header & Filters",
        description: "Controls the Products listing title, intro, filter visibility, and default sort.",
        sortOrder: 1,
        isVisible: true,
        data: {
          heading: "All Formulations",
          introText: "Clean, barrier-supporting daily skincare crafted for glass skin.",
          showFilters: true,
          defaultSort: "featured",
        },
      },
    ],
  },
  {
    key: "checkout",
    title: "Checkout & Wallet",
    livePath: "/checkout",
    seoTitle: "Checkout & Wallet | OZELIS",
    seoDescription: "Secure checkout and OZELIS wallet offers.",
    sections: [
      {
        key: "checkout.config",
        type: "checkout_config",
        title: "Checkout Offer & Trust Text",
        description: "Offer text, COD note, and trust badges shown at checkout.",
        sortOrder: 1,
        isVisible: true,
        data: {
          offerBannerText: "Pay online via UPI, Card, or Netbanking for extra prepaid savings.",
          codNote: "Cash on Delivery includes a small courier handling fee.",
          trustBadges: [
            "Secure, encrypted payments",
            "Easy 7-day returns",
            "Thoughtfully packed, delivered with care",
          ],
        },
      },
      {
        key: "wallet.config",
        type: "wallet_config",
        title: "Wallet Offer Cards",
        description: "Heading, intro, and offer cards displayed on the customer Wallet page.",
        sortOrder: 2,
        isVisible: true,
        data: {
          heading: "Your Rewards & Offers",
          introText: "Save on every ritual with welcome and prepaid savings.",
          offerCards: [
            {
              id: "wal-1",
              title: "Welcome Offer (10% OFF)",
              description: "Applies to your order at checkout.",
              code: siteConfig.welcomeCouponCode,
            },
            {
              id: "wal-2",
              title: "Free Express Delivery",
              description: `Unlocked automatically on orders above ₹${siteConfig.freeDeliveryThreshold}.`,
              code: "",
            },
          ],
        },
      },
    ],
  },
  {
    key: "policies",
    title: "Policies (Shipping, Returns, Privacy, Terms, FAQ)",
    livePath: "/shipping-policy",
    seoTitle: "Store Policies | OZELIS",
    seoDescription: "Shipping, Returns, Privacy Policy, Terms of Use, and FAQ.",
    sections: [
      {
        key: "policies.shipping",
        type: "policy_richtext",
        title: "Shipping Policy",
        description: "Shown on /shipping-policy.",
        sortOrder: 1,
        isVisible: true,
        data: {
          heading: "Shipping Policy",
          lastUpdated: "December 2026",
          contentHtml: "<p>Orders are dispatched within 24–48 business hours. Free delivery is available above ₹499 across India.</p>",
        },
      },
      {
        key: "policies.returns",
        type: "policy_richtext",
        title: "Returns & Refund Policy",
        description: "Shown on /refund-policy.",
        sortOrder: 2,
        isVisible: true,
        data: {
          heading: "Returns & Refund Policy",
          lastUpdated: "December 2026",
          contentHtml: "<p>Unused, unopened products are eligible for return within 7 days of delivery. Damaged items are replaced immediately.</p>",
        },
      },
      {
        key: "policies.privacy",
        type: "policy_richtext",
        title: "Privacy Policy",
        description: "Shown on /privacy.",
        sortOrder: 3,
        isVisible: true,
        data: {
          heading: "Privacy Policy",
          lastUpdated: "December 2026",
          contentHtml: "<p>OZELIS collects only the information needed to fulfill your orders and support your account securely.</p>",
        },
      },
      {
        key: "policies.terms",
        type: "policy_richtext",
        title: "Terms & Conditions",
        description: "Shown on /terms.",
        sortOrder: 4,
        isVisible: true,
        data: {
          heading: "Terms of Use",
          lastUpdated: "December 2026",
          contentHtml: "<p>By placing an order on OZELIS, you agree to our standard terms of service and pricing policies.</p>",
        },
      },
      {
        key: "policies.faq",
        type: "faq",
        title: "FAQ Page Questions",
        description: "Shown on /faq.",
        sortOrder: 5,
        isVisible: true,
        data: {
          heading: "Frequently Asked Questions",
          subheading: "Answers about our formulas, shipping, and orders.",
          items: [
            {
              id: "pfaq-1",
              question: "How do I track my order?",
              answer: "Visit the Track Order page and enter your order number or phone number.",
            },
          ],
        },
      },
    ],
  },
  {
    key: "offers",
    title: "Offers Page",
    livePath: "/offers",
    seoTitle: "Offers & Deals | OZELIS",
    seoDescription: "Explore live coupon codes, prepaid savings, and curated skincare deals.",
    sections: [
      {
        key: "offers.categories",
        type: "offer_categories",
        title: "Offer Categories Strip",
        description: "Circular category icons with offer text shown at the top of the Offers page.",
        sortOrder: 0,
        isVisible: true,
        data: {
          items: [],
        },
      },
      {
        key: "offers.hero",
        type: "hero",
        title: "Offer Banners",
        description: "Sliding banner carousel shown at the top of the Offers page.",
        sortOrder: 1,
        isVisible: true,
        data: {
          banners: [],
        },
      },
      {
        key: "offers.featured_strips",
        type: "offer_banner_row",
        title: "Horizontal Offer Banners",
        description: "Horizontal scrollable wide banner cards.",
        sortOrder: 2,
        isVisible: true,
        data: {
          heading: "",
          banners: [],
        },
      },
      {
        key: "offers.seasonal_grid",
        type: "offer_banner_grid",
        title: "Popular This Season Banners",
        description: "2-column wide banner cards shown below the horizontal row.",
        sortOrder: 3,
        isVisible: true,
        data: {
          heading: "",
          banners: [],
        },
      },
    ],
  },
  {
    key: "header-footer",
    title: "Header & Footer",
    livePath: "/",
    seoTitle: "Header & Footer Navigation | OZELIS",
    seoDescription: "Storefront top navigation links and footer columns.",
    sections: [
      {
        key: "header.nav",
        type: "header_nav",
        title: "Header Navigation",
        description: "Top menu links and utility icons.",
        sortOrder: 1,
        isVisible: true,
        data: {
          menuLinks: [
            { label: "Shop All", href: "/products" },
            { label: "Cleanse", href: "/products?category=cleanse" },
            { label: "Serums", href: "/products?category=glow-hydration" },
            { label: "Ritual Sets", href: "/products?category=complete-sets" },
            { label: "About", href: "/about" },
          ],
          showSearch: true,
          showWishlist: true,
        },
      },
      {
        key: "footer.layout",
        type: "footer_layout",
        title: "Footer Columns & Copyright",
        description: "Footer tagline, columns, social & payment icons, copyright.",
        sortOrder: 2,
        isVisible: true,
        data: {
          tagline: "Calm, barrier-first botanical skincare crafted for daily luminescence.",
          copyright: `© ${new Date().getFullYear()} OZELIS Botanicals. All rights reserved.`,
          columns: [
            {
              id: "fcol-1",
              title: "Shop",
              links: [
                { label: "All Formulations", href: "/products" },
                { label: "4-Step Ritual Box", href: "/products/complete-ritual-box" },
                { label: "About OZELIS", href: "/about" },
              ],
            },
            {
              id: "fcol-2",
              title: "Care",
              links: [
                { label: "Contact Us", href: "/contact" },
                { label: "Track Order", href: "/track-order" },
                { label: "Shipping Policy", href: "/shipping-policy" },
                { label: "Returns & Refunds", href: "/refund-policy" },
              ],
            },
          ],
          showSocialIcons: true,
          paymentLabels: ["UPI", "Visa / Mastercard", "Netbanking", "Cash on Delivery"],
        },
      },
    ],
  },
];

export const ALL_PAGE_KEYS = CMS_PAGE_SEEDS.map((p) => p.key);

