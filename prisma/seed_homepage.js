const { PrismaClient } = require("../src/generated/client2");
const db = new PrismaClient();

async function main() {
  console.log("Seeding HomepageSections, Banners, Reels, FAQs, Reviews, SiteSettings, and Pages...");

  // 1. SiteSettings
  const defaultSettings = [
    { key: "company_name", value: "OZELIS BOTANICALS PRIVATE LIMITED", type: "STRING", group: "GENERAL", label: "Company Name" },
    { key: "company_address", value: "Plot No. 42, Hitech City, Madhapur, Hyderabad, Telangana 500081", type: "STRING", group: "GENERAL", label: "Registered Address" },
    { key: "company_gstin", value: "36AAFCO0000A1Z5", type: "STRING", group: "GENERAL", label: "GSTIN Number" },
    { key: "support_email", value: "care@ozelis.com", type: "STRING", group: "CONTACT", label: "Support Email" },
    { key: "support_phone", value: "+91 98765 43210", type: "STRING", group: "CONTACT", label: "Support Phone" },
    { key: "support_whatsapp", value: "+91 98765 43210", type: "STRING", group: "CONTACT", label: "WhatsApp Support" },
    { key: "free_shipping_threshold", value: "499", type: "NUMBER", group: "SHIPPING", label: "Free Shipping Threshold (₹)" },
    { key: "shipping_charge", value: "49", type: "NUMBER", group: "SHIPPING", label: "Standard Shipping Charge (₹)" },
    { key: "cod_fee", value: "40", type: "NUMBER", group: "SHIPPING", label: "Cash on Delivery Fee (₹)" },
    { key: "prepaid_discount_percent", value: "5", type: "NUMBER", group: "PAYMENTS", label: "Extra Prepaid Discount (%)" },
  ];

  for (const s of defaultSettings) {
    await db.siteSetting.upsert({
      where: { key: s.key },
      update: s,
      create: s,
    });
  }

  // 2. Pages (About, Contact, Privacy, Terms, Shipping, Refund)
  const defaultPages = [
    {
      slug: "about",
      title: "About OZELIS",
      contentHtml: "<h2>Rooted in Botanical Harmony</h2><p>OZELIS was founded on the philosophy that true skin radiance begins with biological balance. Crafted with rice ferment, bio-identical ceramides, and cosmetic-grade PDRN, our rituals nurture and defend your skin mantle.</p>",
    },
    {
      slug: "contact",
      title: "Contact Us",
      contentHtml: "<h2>We'd love to hear from you</h2><p>Email: care@ozelis.com</p><p>Phone: +91 98765 43210</p><p>Hours: Mon - Sat, 10:00 AM - 7:00 PM IST</p>",
    },
    {
      slug: "privacy",
      title: "Privacy Policy",
      contentHtml: "<h2>Privacy Policy</h2><p>Your privacy is important to us. We collect your phone number and address strictly to fulfill your orders and deliver your skin rituals securely.</p>",
    },
    {
      slug: "terms",
      title: "Terms and Conditions",
      contentHtml: "<h2>Terms & Conditions</h2><p>By accessing or ordering from OZELIS, you agree to our terms of service, payment methods, and standard fulfillment protocols.</p>",
    },
    {
      slug: "shipping",
      title: "Shipping & Delivery Policy",
      contentHtml: "<h2>Fast, Insured Pan-India Shipping</h2><p>All orders above ₹499 qualify for Free Express Shipping. Standard delivery takes 3 to 5 business days across Indian metros.</p>",
    },
    {
      slug: "refund",
      title: "Refund & Cancellation Policy",
      contentHtml: "<h2>Customer Guarantee</h2><p>We accept cancellation before the order is dispatched. Damaged or defective items are replaced with no questions asked within 48 hours of delivery.</p>",
    },
  ];

  for (const p of defaultPages) {
    await db.page.upsert({
      where: { slug: p.slug },
      update: p,
      create: p,
    });
  }

  // 3. Homepage Sections
  const sections = [
    {
      key: "announcement",
      type: "ANNOUNCEMENT",
      name: "Announcement Bar",
      sortOrder: 1,
      isVisible: true,
      contentJson: {
        messages: [
          "COMPLIMENTARY SHIPPING ON ORDERS ABOVE ₹499",
          "USE CODE FIRST10 FOR 10% OFF YOUR FIRST ORDER",
          "K-BEAUTY FORMULATIONS CALIBRATED FOR INDIAN CLIMATE"
        ],
        enabled: true,
      },
    },
    {
      key: "header",
      type: "HEADER",
      name: "Main Header & Navigation",
      sortOrder: 2,
      isVisible: true,
      contentJson: {
        logoText: "OZELIS",
        menuItems: [
          { label: "Shop All", link: "/products" },
          { label: "Cleanse", link: "/products?category=cleanse" },
          { label: "Treat", link: "/products?category=glow-hydration" },
          { label: "Moisturise", link: "/products?category=barrier-repair" },
          { label: "Protect", link: "/products?category=sun-protection" },
        ],
      },
    },
    {
      key: "hero",
      type: "HERO",
      name: "Hero Carousel",
      sortOrder: 3,
      isVisible: true,
      contentJson: {
        banners: [
          {
            headline: "Rice Ferment Ceramide Cloud Cream",
            subheadline: "Deep Cellular Hydration for Glass Skin",
            image: "/images/ozelis-cloud-cream-banner.jpg",
            mobileImage: "/images/ozelis-cloud-cream-banner.jpg",
            link: "/products/rice-ferment-ceramide-cloud-moisturizer",
            ctaText: "Discover Ritual",
          },
          {
            headline: "PDRN Multi-Peptide Glass Skin Serum",
            subheadline: "Rebuild Skin Barrier in 14 Days",
            image: "/images/ozelis-serum-banner.jpg",
            mobileImage: "/images/ozelis-serum-banner.jpg",
            link: "/products/pdrn-multi-peptide-glass-skin-serum",
            ctaText: "Explore Serum",
          },
        ],
      },
    },
    {
      key: "categories",
      type: "CATEGORIES",
      name: "Shop By Category Circles",
      sortOrder: 4,
      isVisible: true,
      contentJson: {
        title: "Shop by Category",
        subtitle: "Targeted Formulations for Indian Skin",
      },
    },
    {
      key: "products",
      type: "PRODUCTS",
      name: "Our Products Grid",
      sortOrder: 5,
      isVisible: true,
      contentJson: {
        title: "Our Products",
        subtitle: "High Potency Barrier First Formulations",
        viewAllLink: "/products",
        productSlugs: [
          "rice-water-amino-acid-face-wash",
          "pdrn-multi-peptide-glass-skin-serum",
          "rice-ferment-ceramide-cloud-moisturizer",
          "rice-ferment-ectoin-sunscreen-spf50"
        ],
      },
    },
    {
      key: "story",
      type: "STORY",
      name: "Brand Philosophy & Video",
      sortOrder: 6,
      isVisible: true,
      contentJson: {
        headline: "Empowering Skin, Naturally Calibrated",
        paragraph: "At OZELIS, we believe true radiance is rooted in biological harmony. Our mission is to create high-potency, barrier-first formulas powered by Rice Ferment, cosmetic-grade PDRN, and bio-identical Ceramides.",
        videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-woman-applying-face-cream-in-a-mirror-41484-large.mp4",
        posterUrl: "/images/ozelis-cloud-cream-banner.jpg",
      },
    },
    {
      key: "reels",
      type: "REELS",
      name: "Shoppable Video Reels (BESTSELLERS)",
      sortOrder: 7,
      isVisible: true,
      contentJson: {
        title: "BESTSELLERS",
        subtitle: "Watch, Learn & Shop the Routine",
      },
    },
    {
      key: "routine",
      type: "ROUTINE",
      name: "4-Step Routine Protocol",
      sortOrder: 8,
      isVisible: true,
      contentJson: {
        title: "How the 4 pieces work together",
        steps: [
          { step: "01", title: "Cleanse", time: "Daily AM / PM", product: "Rice Water & Amino Acid Face Wash", slug: "rice-water-amino-acid-face-wash", desc: "Low-foam amino acid gel cleanses impurities without disrupting acidic mantle." },
          { step: "02", title: "Treat", time: "Daily AM / PM", product: "PDRN & Multi-Peptide Face Serum", slug: "pdrn-multi-peptide-glass-skin-serum", desc: "PDRN and 4% niacinamide deliver cellular repair and luminous glass skin." },
          { step: "03", title: "Moisturise", time: "Daily AM / PM", product: "Rice Ferment & Ceramide Cloud Cream", slug: "rice-ferment-ceramide-cloud-moisturizer", desc: "Lightweight gel-cream with 3 essential ceramides for 24hr moisture lock." },
          { step: "04", title: "Protect", time: "Daily AM", product: "Rice Ferment & Ectoin SPF 50+", slug: "rice-ferment-ectoin-sunscreen-spf50", desc: "Invisible broad spectrum mineral fluid with zero white cast." }
        ],
      },
    },
    {
      key: "banners",
      type: "BANNERS",
      name: "Promotional Banner Grid",
      sortOrder: 9,
      isVisible: true,
      contentJson: {
        title: "The Complete OZELIS Ritual",
        cards: [
          { title: "The 4-Step Barrier Ritual", image: "/images/ozelis-cloud-cream-banner.jpg", link: "/products/the-complete-ozelis-ritual-box" },
          { title: "Glass Skin Protocol", image: "/images/ozelis-serum-banner.jpg", link: "/products/pdrn-multi-peptide-glass-skin-serum" }
        ],
      },
    },
    {
      key: "faq",
      type: "FAQ",
      name: "Frequently Asked Questions",
      sortOrder: 10,
      isVisible: true,
      contentJson: {
        title: "Frequently Asked Questions",
        items: [
          { q: "Is OZELIS suitable for sensitive and acne-prone skin?", a: "Yes. All our products are dermatologically formulated, fragrance-free, and calibrated to respect the natural 5.5 skin mantle." },
          { q: "When will I see visible results?", a: "Most users notice enhanced barrier hydration within 48 hours, and luminous glass skin clarity within 14 to 21 days of daily ritual." },
          { q: "How long does shipping take?", a: "Metro orders arrive within 2-3 business days, while the rest of India receives delivery in 3-5 business days." }
        ],
      },
    },
    {
      key: "reviews",
      type: "REVIEWS",
      name: "Creator & Customer Reviews",
      sortOrder: 11,
      isVisible: true,
      contentJson: {
        title: "Real Tips. Honest Reviews.",
        subtitle: "Discover what's worth the hype and what truly works.",
      },
    },
    {
      key: "footer",
      type: "FOOTER",
      name: "Footer Section",
      sortOrder: 12,
      isVisible: true,
      contentJson: {
        aboutText: "OZELIS delivers high-potency, barrier-first Korean skincare formulations scientifically calibrated for the Indian climate.",
        supportPhone: "+91 98765 43210",
        supportEmail: "care@ozelis.com",
        copyright: "© 2026 OZELIS BOTANICALS. All rights reserved.",
      },
    },
  ];

  for (const s of sections) {
    await db.homepageSection.upsert({
      where: { key: s.key },
      update: {
        name: s.name,
        type: s.type,
        sortOrder: s.sortOrder,
        isVisible: s.isVisible,
        contentJson: s.contentJson,
      },
      create: {
        key: s.key,
        name: s.name,
        type: s.type,
        sortOrder: s.sortOrder,
        isVisible: s.isVisible,
        contentJson: s.contentJson,
      },
    });
  }

  console.log("Seeding complete!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
