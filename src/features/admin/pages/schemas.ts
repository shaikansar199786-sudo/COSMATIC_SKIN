import { z } from "zod";

/**
 * Strip dangerous script tags, inline event handlers, and javascript: URIs.
 */
export function sanitizeRichHtml(html: string): string {
  return html
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "")
    .replace(/<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi, "")
    .replace(/\son\w+\s*=\s*(['"]).*?\1/gi, "")
    .replace(/\son\w+\s*=\s*[^\s>]+/gi, "")
    .replace(/javascript:/gi, "");
}

const LinkItemSchema = z.object({
  label: z.string().min(1, "Link label is required").max(80),
  href: z.string().min(1, "Link URL is required").max(300),
});

export const AnnouncementSectionSchema = z.object({
  messages: z
    .array(
      z.object({
        id: z.string().optional(),
        text: z.string().min(1, "Announcement text is required").max(160),
        link: z.string().max(300).optional().default(""),
      })
    )
    .min(1, "At least one announcement message is required"),
});

export const HeroBannerItemSchema = z.object({
  id: z.string().optional(),
  title: z.string().max(120).optional().default(""),
  subtitle: z.string().max(260).optional().default(""),
  badge: z.string().max(50).optional().default(""),
  buttonText: z.string().max(40).optional().default(""),
  link: z.string().max(300).optional().default(""),
  desktopImage: z.string().optional().default(""),
  desktopAlt: z.string().max(160).optional().default(""),
  mobileImage: z.string().optional().default(""),
  mobileAlt: z.string().max(160).optional().default(""),
  sortOrder: z.number().int().min(0).default(0),
  startsAt: z.string().nullable().optional(),
  endsAt: z.string().nullable().optional(),
});

export const HeroSectionSchema = z.object({
  banners: z.array(HeroBannerItemSchema).optional().default([]),
});

export const CategoriesSectionSchema = z.object({
  heading: z.string().max(100).optional().default(""),
  subheading: z.string().max(200).optional().default(""),
  items: z.array(
    z.object({
      id: z.string().optional(),
      categorySlug: z.string().optional().default(""),
      label: z.string().max(60).optional().default(""),
      image: z.string().optional().default(""),
      alt: z.string().max(160).optional().default(""),
      badge: z.string().max(40).optional().default(""),
      link: z.string().max(300).optional().default(""),
      sortOrder: z.number().int().min(0).default(0),
    })
  ).optional().default([]),
});

export const ProductPickerSectionSchema = z.object({
  heading: z.string().max(100).optional().default(""),
  subheading: z.string().max(240).optional().default(""),
  mode: z.enum(["automatic", "manual"]).default("automatic"),
  productSlugs: z.array(z.string()).default([]),
  ctaLabel: z.string().max(50).optional().default("Shop all"),
  ctaLink: z.string().max(300).optional().default("/products"),
  combos: z.array(z.record(z.string(), z.any())).optional(),
  reels: z.array(z.record(z.string(), z.any())).optional(),
});

export const StorySectionSchema = z.object({
  eyebrow: z.string().max(60).optional().default(""),
  heading: z.string().max(120).optional().default(""),
  body: z.string().max(1200).optional().default(""),
  image: z.string().optional().default(""),
  alt: z.string().max(160).optional().default(""),
  videoUrl: z.string().max(400).optional().default(""),
  ctaLabel: z.string().max(50).optional().default(""),
  ctaLink: z.string().max(300).optional().default(""),
  highlights: z.array(z.string().max(120)).optional(),
});

export const RoutineSectionSchema = z.object({
  heading: z.string().max(120).optional().default(""),
  subheading: z.string().max(240).optional().default(""),
  steps: z.array(
    z.object({
      id: z.string().optional(),
      stepNumber: z.string().max(10).optional().default(""),
      title: z.string().max(80).optional().default(""),
      description: z.string().max(240).optional().default(""),
      productSlug: z.string().optional().default(""),
      image: z.string().optional().default(""),
      alt: z.string().max(160).optional().default(""),
    })
  ).optional().default([]),
});

export const FaqSectionSchema = z.object({
  heading: z.string().max(120).optional().default(""),
  subheading: z.string().max(240).optional().default(""),
  items: z.array(
    z.object({
      id: z.string().optional(),
      question: z.string().max(200).optional().default(""),
      answer: z.string().max(1000).optional().default(""),
    })
  ).optional().default([]),
});

export const ReviewsSectionSchema = z.object({
  heading: z.string().max(120).optional().default(""),
  subheading: z.string().max(240).optional().default(""),
  items: z.array(
    z.object({
      id: z.string().optional(),
      creatorImage: z.string().optional().default(""),
      headline: z.string().max(160).optional().default(""),
      description: z.string().max(500).optional().default(""),
      author: z.string().max(80).optional().default(""),
      role: z.string().max(80).optional().default(""),
      quote: z.string().max(500).optional().default(""),
      productName: z.string().max(100).optional().default(""),
      productSlug: z.string().max(160).optional().default(""),
      rating: z.coerce.number().int().min(1).max(5).default(5),
    })
  ).optional().default([]),
});

export const NewsletterSectionSchema = z.object({
  heading: z.string().min(1).max(120),
  subheading: z.string().max(260).optional().default(""),
  buttonText: z.string().min(1).max(40).default("Subscribe"),
  perkText: z.string().max(160).optional().default(""),
});

export const AboutHeroSchema = z.object({
  eyebrow: z.string().max(60).optional().default("About OZELIS"),
  heading: z.string().min(1).max(140),
  subtitle: z.string().max(400).optional().default(""),
  image: z.string().min(1),
  alt: z.string().min(1).max(160),
});

export const AboutPillarsSchema = z.object({
  heading: z.string().min(1).max(120),
  pillars: z.array(
    z.object({
      id: z.string().optional(),
      title: z.string().min(1).max(80),
      text: z.string().min(1).max(400),
      image: z.string().min(1),
      alt: z.string().min(1).max(160),
    })
  ),
});

export const AboutStorySchema = z.object({
  eyebrow: z.string().max(80).optional().default(""),
  heading: z.string().min(1).max(160),
  paragraph1: z.string().max(1000).optional().default(""),
  paragraph2: z.string().max(1000).optional().default(""),
  stats: z
    .array(
      z.object({
        value: z.string().max(40),
        label: z.string().max(80),
      })
    )
    .optional()
    .default([]),
  videoUrl: z.string().max(500).optional().default(""),
  posterUrl: z.string().max(500).optional().default(""),
  badgeText: z.string().max(100).optional().default(""),
});

export const AboutBenefitsSchema = z.object({
  eyebrow: z.string().max(80).optional().default(""),
  heading: z.string().min(1).max(120),
  subtitle: z.string().max(400).optional().default(""),
  benefits: z.array(
    z.object({
      id: z.string().optional(),
      title: z.string().min(1).max(100),
      description: z.string().min(1).max(300),
    })
  ),
  ctaBadge: z.string().max(80).optional().default(""),
  ctaHeading: z.string().max(140).optional().default(""),
  ctaDescription: z.string().max(300).optional().default(""),
  ctaLabel: z.string().max(60).optional().default(""),
  ctaLink: z.string().max(200).optional().default(""),
});

export const ContactInfoSchema = z.object({
  heading: z.string().min(1).max(120),
  intro: z.string().max(400).optional().default(""),
  topics: z.array(z.string().min(1).max(80)).min(1),
  destinationNote: z.string().max(200).optional().default("Messages are saved to Admin Messages"),
});

export const ProductsConfigSchema = z.object({
  heading: z.string().min(1).max(120),
  introText: z.string().max(300).optional().default(""),
  showFilters: z.boolean().default(true),
  defaultSort: z.enum(["featured", "newest", "price_asc", "price_desc"]).default("featured"),
});

export const CheckoutConfigSchema = z.object({
  offerBannerText: z.string().max(200).optional().default(""),
  codNote: z.string().max(240).optional().default(""),
  trustBadges: z.array(z.string().min(1).max(80)).default([]),
});

export const WalletConfigSchema = z.object({
  heading: z.string().min(1).max(120),
  introText: z.string().max(300).optional().default(""),
  offerCards: z.array(
    z.object({
      id: z.string().optional(),
      title: z.string().min(1).max(80),
      description: z.string().min(1).max(200),
      code: z.string().max(40).optional().default(""),
    })
  ),
});

export const PolicyRichTextSchema = z.object({
  heading: z.string().min(1).max(140),
  lastUpdated: z.string().min(1).max(60),
  contentHtml: z
    .string()
    .min(1, "Policy content is required")
    .transform((v) => sanitizeRichHtml(v)),
});

export const HeaderNavSchema = z.object({
  menuLinks: z.array(LinkItemSchema).min(1),
  showSearch: z.boolean().default(true),
  showWishlist: z.boolean().default(true),
});

export const FooterLayoutSchema = z.object({
  tagline: z.string().min(1).max(240),
  copyright: z.string().min(1).max(160),
  columns: z.array(
    z.object({
      id: z.string().optional(),
      title: z.string().min(1).max(60),
      links: z.array(LinkItemSchema),
    })
  ),
  showSocialIcons: z.boolean().default(true),
  paymentLabels: z.array(z.string().min(1).max(40)).default(["UPI", "Cards", "Netbanking", "COD"]),
});

export const SiteSettingsSchema = z.object({
  brandName: z.string().min(1, "Brand name is required").max(80),
  logo: z.string().min(1, "Logo URL is required"),
  favicon: z.string().min(1, "Favicon URL is required"),
  supportEmail: z.string().email("Valid email required"),
  helplinePhone: z.string().min(5, "Phone number is required").max(40),
  whatsapp: z.string().min(5, "WhatsApp number is required").max(40),
  supportHours: z.string().min(2).max(120),
  address: z.string().min(3).max(300),
  socialLinks: z.object({
    instagram: z.string().max(300).optional().default(""),
    facebook: z.string().max(300).optional().default(""),
    youtube: z.string().max(300).optional().default(""),
  }),
  announcementMessages: z.array(z.string().min(1).max(160)).min(1),
  welcomeCouponCode: z.string().min(2).max(40),
  freeDeliveryLimit: z.coerce.number().min(0).max(50000),
  codFee: z.coerce.number().min(0).max(2000),
  prepaidDiscountPercent: z.coerce.number().min(0).max(50),
  refundSpeed: z.enum(["NORMAL", "INSTANT"]).optional().default("NORMAL"),
  walletBonusPercent: z.coerce.number().min(0).max(50).optional().default(0),
  walletCreditExpiryDays: z.preprocess(
    (v) => (v === "" || v === null || v === undefined ? null : Number(v)),
    z.number().int().min(1).max(3650).nullable().optional()
  ),
  walletTermsText: z
    .string()
    .trim()
    .min(5)
    .max(500)
    .optional()
    .default(
      "Store credit is valid for future OZELIS orders only and cannot be withdrawn to bank/UPI."
    ),
});

export const OfferCategoriesSchema = z.object({
  items: z
    .array(
      z.object({
        id: z.string().optional(),
        label: z.string().max(60).optional().default(""),
        offerText: z.string().max(60).optional().default(""),
        image: z.string().optional().default(""),
        alt: z.string().max(160).optional().default(""),
        link: z.string().max(300).optional().default(""),
      })
    )
    .optional()
    .default([]),
});

export const OfferBannerGroupSchema = z.object({
  heading: z.string().max(120).optional().default(""),
  banners: z
    .array(
      z.object({
        id: z.string().optional(),
        image: z.string().optional().default(""),
        alt: z.string().max(160).optional().default(""),
        link: z.string().max(300).optional().default(""),
      })
    )
    .optional()
    .default([]),
});

export const SECTION_SCHEMAS: Record<string, z.ZodTypeAny> = {
  announcement: AnnouncementSectionSchema,
  hero: HeroSectionSchema,
  categories: CategoriesSectionSchema,
  products: ProductPickerSectionSchema,
  combo: ProductPickerSectionSchema,
  bestsellers: ProductPickerSectionSchema,
  story: StorySectionSchema,
  routine: RoutineSectionSchema,
  faq: FaqSectionSchema,
  reviews: ReviewsSectionSchema,
  newsletter: NewsletterSectionSchema,
  about_hero: AboutHeroSchema,
  about_story: AboutStorySchema,
  about_pillars: AboutPillarsSchema,
  about_benefits: AboutBenefitsSchema,
  offer_categories: OfferCategoriesSchema,
  offer_banner_row: OfferBannerGroupSchema,
  offer_banner_grid: OfferBannerGroupSchema,
  contact_info: ContactInfoSchema,
  products_config: ProductsConfigSchema,
  checkout_config: CheckoutConfigSchema,
  wallet_config: WalletConfigSchema,
  policy_richtext: PolicyRichTextSchema,
  header_nav: HeaderNavSchema,
  footer_layout: FooterLayoutSchema,
};

export function validateSectionData(type: string, data: unknown) {
  const schema = SECTION_SCHEMAS[type];
  if (!schema) {
    return z.record(z.string(), z.any()).safeParse(data);
  }
  return schema.safeParse(data);
}
