import React from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Sparkles,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";
import { siteConfig } from "@/lib/site";
import { BLUR_DATA_URL } from "@/lib/utils";
import { getPublishedPage } from "@/lib/cms/queries";
import { getHomePageData } from "@/features/shop/home/queries";
import { FeaturedProducts } from "@/features/shop/home/components/FeaturedProducts";
import { Reveal } from "@/components/ui/Reveal";
import { AboutCompanyVideo } from "./AboutCompanyVideo";
import { ReasonsToTrust } from "./ReasonsToTrust";

export const revalidate = 300;

export const metadata = {
  title: `About Us | ${siteConfig.name} Luxury Botanical Skincare`,
  description:
    "Pure botanical skincare inspired by nature and backed by care. Discover OZELIS Rice Ferment, PDRN & Ceramide formulations calibrated for Indian skin.",
};

const BENEFITS_LIST = [
  {
    num: 1,
    title: "Nourishment & Deep Hydration",
    desc: "Crafted with safe, non-toxic bio-actives like Rice Ferment and Hyaluronic Acid that penetrate deeply, restoring moisture, softness, and a naturally healthy glass-skin glow.",
  },
  {
    num: 2,
    title: "Age-Defying & Barrier Care",
    desc: "Powered by cosmetic-grade PDRN, Multi-Peptides, and 3 Essential Ceramides that help soften fine lines, improve elasticity, and strengthen your skin barrier.",
  },
  {
    num: 3,
    title: "Gentle for Every Skin Type",
    desc: "Formulated without harsh chemicals, parabens, sulfates, or synthetic fragrances—ensuring calm, comfortable care even for sensitive and acne-prone Indian skin.",
  },
  {
    num: 4,
    title: "Botanical Glow Enhancement",
    desc: "Naturally refines skin texture, calms redness, and supports healthy cellular renewal for a smooth, radiant complexion without greasy residue.",
  },
  {
    num: 5,
    title: "Eco-Conscious & Cruelty-Free",
    desc: "Crafted with ethical practices, clean botanical sourcing, and 100% PETA-certified vegan standards that are kind to your skin and the environment.",
  },
];

const PHILOSOPHY_STATS = [
  { value: "pH 5.5", label: "Barrier-Balanced" },
  { value: "100%", label: "Vegan & Cruelty-Free" },
  { value: "4-Step", label: "Daily Glass-Skin Ritual" },
  { value: "0%", label: "White Cast & Parabens" },
];

export default async function AboutPage() {
  const [cmsAbout, homeData] = await Promise.all([
    getPublishedPage("about"),
    getHomePageData(),
  ]);
  const getSec = (key: string) =>
    (cmsAbout?.sections.find((s) => s.key === key)?.data || {}) as Record<string, any>;

  const heroData = getSec("about.hero");
  const benefitsData = getSec("about.benefits");

  const heroEyebrow = heroData.eyebrow || "Our Story & Science";
  const heroHeading = heroData.heading || "About Us";
  const heroSubtitle =
    heroData.subtitle ||
    "Pure botanical skincare inspired by nature and calibrated for Indian skin.";
  const heroImage = heroData.image || "/images/ozelis-k-beauty-banner.webp";
  const heroAlt = heroData.alt || "OZELIS Botanical Skincare";

  const benefitsHeading = benefitsData.heading || "Why Your Skin Loves OZELIS";
  const benefitsList =
    Array.isArray(benefitsData.benefits) && benefitsData.benefits.length > 0
      ? benefitsData.benefits.map((b: any, idx: number) => ({
          num: idx + 1,
          title: String(b.title || "").replace(/:$/, ""),
          desc: b.description || "",
        }))
      : BENEFITS_LIST;

  return (
    <div className="bg-white text-ink space-y-12 sm:space-y-16 pb-12">
      {/* 1. Breadcrumb Hero — Consistent with Contact & Storefront */}
      <section className="relative overflow-hidden bg-moss-dark text-white border-b border-white/10">
        <Image
          src={heroImage}
          alt={heroAlt}
          fill
          priority
          quality={75}
          placeholder="blur"
          blurDataURL={BLUR_DATA_URL}
          sizes="100vw"
          className="object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0E1C14]/90 via-[#132620]/80 to-[#0E1C14]/65" />

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 sm:py-20 text-center">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.2em] text-gold-light bg-gold/15 px-3.5 py-1 rounded-full border border-gold/30 mb-4">
            <Sparkles className="h-3 w-3 text-gold" />
            {heroEyebrow}
          </span>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold tracking-tight leading-[1.1] drop-shadow-sm">
            {heroHeading}
          </h1>
          <p className="mt-3 max-w-2xl mx-auto text-xs sm:text-sm md:text-base text-mist/85 leading-relaxed">
            {heroSubtitle}
          </p>
          <nav
            aria-label="Breadcrumb"
            className="mt-5 flex items-center justify-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-gold-light/90"
          >
            <Link href="/" prefetch={true} className="hover:text-white transition-colors">
              Home
            </Link>
            <span>/</span>
            <span className="text-gold-light">About Us</span>
          </nav>
        </div>
      </section>

      {/* 2. About the Company & Brand Story Video */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-center">
          {/* Left: Company Story & Stats */}
          <div className="lg:col-span-6 space-y-6">
            <Reveal direction="left" duration={600}>
              <div className="space-y-4">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.2em] text-gold-dark">
                  Welcome to {siteConfig.name}
                </span>
                <h2 className="font-heading text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-ink leading-[1.15]">
                  Welcome to {siteConfig.name} Botanicals
                </h2>
                <p className="text-xs sm:text-sm md:text-base text-ink/90 font-medium leading-relaxed">
                  We are delighted to welcome you to{" "}
                  <span className="font-semibold text-moss">{siteConfig.name}</span>. Rooted in
                  Asian fermentation and calibrated for the Indian climate, our skincare is crafted
                  to nourish, calm, and protect your skin barrier every single day.
                </p>
                <p className="text-xs sm:text-sm md:text-base text-muted leading-relaxed">
                  Whether you are starting your first skincare ritual or refining your daily
                  routine, every formula is pH 5.5 balanced, 100% vegan, and dermatologically
                  tested—giving your skin effortless, weightless radiance without stickiness.
                </p>
              </div>
            </Reveal>

            {/* 4-Metric Stat Strip */}
            <Reveal direction="up" delay={120} duration={600}>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                {PHILOSOPHY_STATS.map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-2xl border border-line bg-beige-50 p-3.5 text-center shadow-soft"
                  >
                    <p className="font-heading text-lg sm:text-xl font-extrabold text-moss tabular-nums">
                      {stat.value}
                    </p>
                    <p className="text-[11px] font-medium text-muted mt-0.5 leading-tight">
                      {stat.label}
                    </p>
                  </div>
                ))}
              </div>
            </Reveal>
          </div>

          {/* Right: Company Story Video */}
          <div className="lg:col-span-6">
            <Reveal direction="right" duration={650}>
              <AboutCompanyVideo
                videoUrl="/videos/reel-2.mp4"
                posterUrl="/images/ozelis-cloud-cream-banner.webp"
                badgeText="The OZELIS Botanical Studio"
              />
            </Reveal>
          </div>
        </div>
      </section>

      {/* 3. Benefits of Using OZELIS — Consistent with RoutineSteps Card Grid */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-line/80 bg-beige-50 p-6 sm:p-10 md:p-12 shadow-soft">
          <Reveal direction="up" duration={600}>
            <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-10 space-y-2.5">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.2em] text-gold-dark">
                <CheckCircle2 className="h-3.5 w-3.5 text-gold-dark" />
                The OZELIS Standard
              </span>
              <h2 className="font-heading text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-ink">
                {benefitsHeading}
              </h2>
              <p className="text-xs sm:text-sm text-muted leading-relaxed">
                Each product is carefully crafted using time-tested botanical ferments and clinical
                bio-actives—designed to nourish deeply while keeping skin calm and luminous.
              </p>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {benefitsList.map((item: any, idx: number) => (
              <Reveal key={item.num || idx} delay={idx * 90} duration={600} direction="up">
                <div className="h-full rounded-card border border-line bg-surface p-5 sm:p-6 shadow-soft hover:border-gold hover:shadow-card hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="font-heading text-2xl sm:text-3xl font-extrabold text-gold-dark tabular-nums">
                        {String(item.num).padStart(2, "0")}
                      </span>
                      <span className="h-2 w-2 rounded-full bg-gold" />
                    </div>
                    <h3 className="font-heading text-base sm:text-lg font-bold text-ink mb-2">
                      {item.title}
                    </h3>
                    <p className="text-xs sm:text-[13px] text-muted leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                </div>
              </Reveal>
            ))}

            {/* 6th Balanced CTA Card */}
            <Reveal delay={450} duration={600} direction="up">
              <div className="h-full rounded-card border border-gold/40 bg-gradient-to-br from-moss-dark to-moss p-5 sm:p-6 text-white shadow-soft flex flex-col justify-between">
                <div className="space-y-2">
                  <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-gold-light bg-gold/15 px-3 py-1 rounded-full border border-gold/30">
                    Complete Routine
                  </span>
                  <h3 className="font-heading text-lg sm:text-xl font-bold text-white pt-1">
                    Ready for the 4-Step Glass Skin Ritual?
                  </h3>
                  <p className="text-xs text-mist/85 leading-relaxed">
                    Save 37% with our complete ritual box—Cleanse, Treat, Moisturise, and Protect.
                  </p>
                </div>
                <div className="mt-5">
                  <Link
                    href="/products"
                    prefetch={true}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-gold px-5 py-3 text-xs font-bold text-moss-dark shadow-md hover:bg-gold-light transition-all"
                  >
                    <span>Shop All Products</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 4. Our Products */}
      <FeaturedProducts
        products={homeData.products}
        content={{ title: "Our Products", viewAllLink: "/products" }}
      />

      {/* 5. Reasons To Trust */}
      <ReasonsToTrust />
    </div>
  );
}
