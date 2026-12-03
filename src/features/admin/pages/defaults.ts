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
        description: "Main full-width banner slides with title, button, and optional schedule.",
        sortOrder: 2,
        isVisible: true,
        data: {
          banners: [
            {
              id: "hero-1",
              title: "Glass Skin, Calmly Built",
              subtitle: "Rice-ferment & ceramide formulations crafted for humid Indian weather.",
              badge: "4-Step Ritual",
              buttonText: "Shop the Ritual",
              link: "/products",
              desktopImage: "/images/hero/ozelis-hero-desktop.webp",
              desktopAlt: "OZELIS 4-step botanical skincare ritual",
              mobileImage: "/images/hero/ozelis-hero-mobile.webp",
              mobileAlt: "OZELIS botanical skincare bottle",
              sortOrder: 0,
              startsAt: null,
              endsAt: null,
            },
          ],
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
          heading: "Shop by Category",
          subheading: "Build your daily ritual step by step",
          items: [
            {
              id: "cat-1",
              categorySlug: "cleanse",
              label: "Cleanse",
              image: "/images/categories/category-cleanse.png",
              alt: "OZELIS Rice Water Face Wash",
              badge: "",
              link: "/products?category=cleanse",
              sortOrder: 0,
            },
            {
              id: "cat-2",
              categorySlug: "glow-hydration",
              label: "Treat & Glow",
              image: "/images/categories/category-serum.png",
              alt: "OZELIS PDRN Glass Skin Serum",
              badge: "Bestseller",
              link: "/products?category=glow-hydration",
              sortOrder: 1,
            },
            {
              id: "cat-3",
              categorySlug: "barrier-repair",
              label: "Moisturise",
              image: "/images/categories/category-moisturizer.png",
              alt: "OZELIS Ceramide Cloud Moisturizer",
              badge: "",
              link: "/products?category=barrier-repair",
              sortOrder: 2,
            },
            {
              id: "cat-4",
              categorySlug: "sun-protection",
              label: "Sunscreen",
              image: "/images/categories/category-sunscreen.png",
              alt: "OZELIS Invisible Sunscreen SPF 50+",
              badge: "",
              link: "/products?category=sun-protection",
              sortOrder: 3,
            },
            {
              id: "cat-5",
              categorySlug: "complete-sets",
              label: "Complete Sets",
              image: "/images/categories/category-sets.png",
              alt: "OZELIS Complete 4-Step Ritual Box",
              badge: "Best Value",
              link: "/products?category=complete-sets",
              sortOrder: 4,
            },
          ],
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
          heading: "Core Formulations",
          subheading: "Four purposeful steps for balanced, luminous skin.",
          mode: "automatic",
          productSlugs: [],
          ctaLabel: "Shop all products",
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
          heading: "Curated Ritual Sets",
          subheading: "Save more when you layer the complete routine.",
          mode: "automatic",
          productSlugs: ["complete-ritual-box"],
          ctaLabel: "View ritual box",
          ctaLink: "/products/complete-ritual-box",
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
          eyebrow: "Our Philosophy",
          heading: "Gentle actives, zero barrier compromise",
          body: "OZELIS pairs fermented rice filtrate with clinical ceramides and peptides in lightweight textures that sink in cleanly without greasiness or white cast.",
          image: "/images/products/ozelis-face-serum.webp",
          alt: "OZELIS PDRN serum formulation",
          ctaLabel: "Read our story",
          ctaLink: "/about",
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
          heading: "Customer Favorites",
          subheading: "Repeatedly reordered across India.",
          mode: "automatic",
          productSlugs: [],
          ctaLabel: "Explore bestsellers",
          ctaLink: "/products",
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
          heading: "The 4-Step Glass Skin Routine",
          subheading: "Simple enough to stay consistent every single day.",
          steps: [
            {
              id: "step-1",
              stepNumber: "01",
              title: "Cleanse",
              description: "Low-foam Rice Water & Amino Acid Face Wash clears pores without stripping.",
              productSlug: "rice-water-amino-acid-face-wash",
              image: "/images/products/ozelis-face-wash.webp",
              alt: "Step 01 Cleanse",
            },
            {
              id: "step-2",
              stepNumber: "02",
              title: "Treat",
              description: "PDRN & Multi-Peptide Serum targets dullness and fine dehydration lines.",
              productSlug: "pdrn-multi-peptide-glass-skin-serum",
              image: "/images/products/ozelis-face-serum.webp",
              alt: "Step 02 Treat",
            },
            {
              id: "step-3",
              stepNumber: "03",
              title: "Moisturise",
              description: "Rice Ferment & Ceramide Cloud Moisturizer seals hydration cleanly.",
              productSlug: "rice-ferment-ceramide-cloud-moisturizer",
              image: "/images/products/ozelis-moisturizer.webp",
              alt: "Step 03 Moisturise",
            },
            {
              id: "step-4",
              stepNumber: "04",
              title: "Protect",
              description: "Invisible Sunscreen SPF 50+ PA++++ leaves zero white cast.",
              productSlug: "rice-ferment-ectoin-sunscreen-spf50",
              image: "/images/products/ozelis-sunscreen.webp",
              alt: "Step 04 Protect",
            },
          ],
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
          subheading: "Everything you need to know before starting your ritual.",
          items: [
            {
              id: "faq-1",
              question: "Are OZELIS products suitable for sensitive or acne-prone skin?",
              answer: "Yes. Every formulation is fragrance-free, alcohol-free, and tested to support the skin barrier without clogging pores.",
            },
            {
              id: "faq-2",
              question: "Does the SPF 50+ sunscreen leave a white cast?",
              answer: "No. Our Rice Ferment Invisible Sunscreen blends completely clear on all Indian skin tones.",
            },
            {
              id: "faq-3",
              question: "How long does delivery take?",
              answer: "Orders dispatch within 24 hours and typically arrive in 2–5 business days across India.",
            },
          ],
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
          heading: "Real Skin, Real Tips",
          subheading: "How our community layers OZELIS every day.",
          items: [
            {
              id: "rev-1",
              author: "Ananya R.",
              role: "Mumbai",
              quote: "Applying the PDRN serum on damp skin after the amino cleanser gave me noticeable bounce in two weeks.",
              productName: "PDRN & Multi-Peptide Face Serum",
              rating: 5,
            },
            {
              id: "rev-2",
              author: "Meera K.",
              role: "Bengaluru",
              quote: "Finally a ceramide moisturizer that feels like water in humid weather.",
              productName: "Rice Ferment Cloud Moisturizer",
              rating: 5,
            },
          ],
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
          heading: "Calm, clinical skincare built for real climates",
          subtitle: "We combine traditional rice fermentation with modern barrier science.",
          image: "/images/products/ozelis-face-serum.webp",
          alt: "OZELIS skincare laboratory formulation",
        },
      },
      {
        key: "about.pillars",
        type: "about_pillars",
        title: "Three Pillars",
        description: "Three core formulation pillars shown on About Us.",
        sortOrder: 2,
        isVisible: true,
        data: {
          heading: "Our Three Pillars",
          pillars: [
            {
              id: "pil-1",
              title: "Fermented Botanicals",
              text: "Bio-available rice filtrate rich in amino acids and antioxidants.",
              image: "/images/products/ozelis-face-wash.webp",
              alt: "Fermented botanicals",
            },
            {
              id: "pil-2",
              title: "Barrier-First Actives",
              text: "Ceramides, ectoin, and peptides calibrated at gentle daily strengths.",
              image: "/images/products/ozelis-moisturizer.webp",
              alt: "Barrier-first actives",
            },
            {
              id: "pil-3",
              title: "Weightless Textures",
              text: "Zero heavy waxes, zero white cast, comfortable in Indian humidity.",
              image: "/images/products/ozelis-sunscreen.webp",
              alt: "Weightless textures",
            },
          ],
        },
      },
      {
        key: "about.benefits",
        type: "about_benefits",
        title: "Benefits List",
        description: "Key customer commitments and standards.",
        sortOrder: 3,
        isVisible: true,
        data: {
          heading: "Why OZELIS",
          benefits: [
            {
              id: "ben-1",
              title: "Dermatologically Tested",
              description: "Patch-tested across sensitive and combination skin types.",
            },
            {
              id: "ben-2",
              title: "100% Fragrance-Free",
              description: "No essential oils or synthetic perfumes that irritate barriers.",
            },
          ],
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

