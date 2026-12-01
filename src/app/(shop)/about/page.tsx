import React from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Droplets,
  Sparkles,
  ShieldCheck,
  Send,
  ArrowRight,
} from "lucide-react";
import { siteConfig } from "@/lib/site";
import { BLUR_DATA_URL } from "@/lib/utils";
import { VipPerkNewsletter } from "./VipPerkNewsletter";

export const revalidate = 300;

export const metadata = {
  title: `About Us | ${siteConfig.name} Luxury Botanical Skincare`,
  description: `We want your skin to be nourished by the essence of nature. Pure botanical skincare inspired by nature and backed by care.`,
};

const STORY_FEATURES = [
  {
    icon: Droplets,
    title: "Cleanser & Serum",
    desc: `Healthy skin begins with gentle, barrier-safe care. At ${siteConfig.name}, our Rice Water Amino Acid Face Wash and PDRN Glass-Skin Serum are crafted with fermented botanicals, niacinamide, and soothing centella to purify pores, brighten tone, and support long-term barrier resilience—naturally and safely for all skin types.`,
  },
  {
    icon: Sparkles,
    title: "Face Cream",
    desc: `${siteConfig.name} Cloud Moisturizers are thoughtfully formulated using pure botanical extracts, plant squalane, and 3 essential ceramides. Each formula deeply nourishes, hydrates, and protects the skin while improving texture, glow, and elasticity—lightweight for Indian humidity and gentle for daily AM & PM use.`,
  },
  {
    icon: ShieldCheck,
    title: "Sun Protection",
    desc: `Daily UV defense without heaviness or white cast. Our Invisible Fluid Sunscreen SPF 50+ PA++++ pairs broad-spectrum protection with rice ferment and ectoin to shield against harsh Indian sun, heat, and urban pollution while keeping your skin calm and breathable.`,
  },
];

const BENEFITS_LIST = [
  {
    num: 1,
    title: "Nourishment & Hydration:",
    desc: "Crafted with safe, non-toxic bio-actives like Rice Ferment and Hyaluronic Acid that penetrate deeply, restoring moisture, softness, and a naturally healthy glass-skin glow.",
  },
  {
    num: 2,
    title: "Age-Defying & Barrier Care:",
    desc: "Powered by cosmetic-grade PDRN, Multi-Peptides, and 3 Essential Ceramides that help soften fine lines, improve elasticity, and strengthen your skin barrier.",
  },
  {
    num: 3,
    title: "Gentle for Every Skin Type:",
    desc: "Formulated without harsh chemicals, parabens, sulfates, or synthetic fragrances, ensuring calm, comfortable care even for sensitive and acne-prone Indian skin.",
  },
  {
    num: 4,
    title: "Botanical Glow Enhancement:",
    desc: "Naturally refines skin texture, calms redness, and supports healthy cellular renewal for a smooth, radiant complexion without greasy residue.",
  },
  {
    num: 5,
    title: "Eco-Conscious & Cruelty-Free:",
    desc: "Crafted with ethical practices, clean botanical sourcing, and 100% PETA-certified vegan standards that are kind to your skin and the environment.",
  },
];

export default function AboutPage() {
  return (
    <div className="bg-[#F5F3EE] text-ink">
      {/* 1. Breadcrumb Hero with Background Image & Overlay */}
      <section className="relative overflow-hidden bg-[#132620] text-white border-b border-white/10">
        <Image
          src="/images/ozelis-k-beauty-banner.webp"
          alt="OZELIS Botanical Skincare"
          fill
          priority
          quality={75}
          placeholder="blur"
          blurDataURL={BLUR_DATA_URL}
          sizes="100vw"
          className="object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0E1C14]/90 via-[#132620]/75 to-[#0E1C14]/65" />

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 sm:py-20 text-center">
          <h1 className="font-serif text-3xl sm:text-5xl font-bold tracking-tight leading-[1.1] drop-shadow-sm">
            About Us
          </h1>
          <nav aria-label="Breadcrumb" className="mt-3 flex items-center justify-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-gold-light/90">
            <Link href="/" prefetch={true} className="hover:text-white transition-colors">
              Home
            </Link>
            <span>/</span>
            <span className="text-gold-light">About Us</span>
          </nav>
        </div>
      </section>

      {/* 2. Dark Forest Green Section (Matching Screenshot 1) */}
      <section className="w-full bg-[#162B24] text-white py-14 sm:py-20 lg:py-24 overflow-hidden">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            {/* Left Column: Uppercase Serif Heading + Icon Feature Rows + ORDER NOW Pill */}
            <div className="lg:col-span-7 space-y-6">
              <h2 className="font-serif text-2xl sm:text-3xl md:text-4xl font-bold uppercase tracking-wide leading-[1.2] text-white">
                PURE BOTANICAL SKINCARE INSPIRED BY NATURE AND BACKED BY CARE
              </h2>

              <div className="space-y-6 pt-2">
                {STORY_FEATURES.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div key={item.title} className="flex items-start gap-4 sm:gap-5">
                      <div className="flex h-16 w-16 sm:h-[72px] sm:w-[72px] shrink-0 items-center justify-center rounded-full bg-white/[0.06] border border-white/15 text-white shadow-inner">
                        <Icon className="h-7 w-7 sm:h-8 sm:w-8 stroke-[1.5]" />
                      </div>
                      <div className="space-y-1.5">
                        <h3 className="font-serif text-lg sm:text-xl font-semibold text-white">
                          {item.title}
                        </h3>
                        <p className="text-xs sm:text-[13px] text-white/75 leading-relaxed">
                          {item.desc}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* ORDER NOW Pill Button with Circular Icon Badge */}
              <div className="pt-4 flex justify-start lg:justify-end">
                <Link
                  href="/products"
                  prefetch={true}
                  className="group inline-flex items-center gap-3 rounded-full bg-white text-[#162B24] pr-7 pl-1.5 py-1.5 text-xs font-bold uppercase tracking-widest shadow-lg hover:bg-gold-light transition-all"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-full border border-[#162B24]/20 bg-[#F5F3EE] text-[#162B24] group-hover:bg-[#162B24] group-hover:text-white transition-colors">
                    <Send className="h-4 w-4" />
                  </span>
                  <span>ORDER NOW</span>
                </Link>
              </div>
            </div>

            {/* Right Column: Two Staggered Oval / Cylinder Product Images */}
            <div className="lg:col-span-5 flex flex-col items-center lg:items-end gap-6">
              <div className="relative w-64 sm:w-72 md:w-80 aspect-[3/4.2] rounded-full overflow-hidden border-2 border-white/20 bg-[#D9DCD6] shadow-2xl">
                <Image
                  src="/images/products/p-2.webp"
                  alt="OZELIS PDRN & Multi-Peptide Glass Skin Face Serum"
                  fill
                  priority
                  quality={75}
                  placeholder="blur"
                  blurDataURL={BLUR_DATA_URL}
                  sizes="(max-width: 768px) 260px, 320px"
                  className="object-cover object-center"
                />
              </div>

              <div className="relative w-44 sm:w-52 aspect-[3/3.8] rounded-full overflow-hidden border-2 border-white/20 bg-[#D9DCD6] shadow-2xl lg:-mt-14 lg:mr-6 self-end">
                <Image
                  src="/images/products/p-3.webp"
                  alt="OZELIS Rice Ferment Ceramide Cloud Moisturizer"
                  fill
                  loading="lazy"
                  quality={75}
                  placeholder="blur"
                  blurDataURL={BLUR_DATA_URL}
                  sizes="220px"
                  className="object-cover object-center"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Benefits Of Using Our Products + Floating Circular Thumbnails + 4-Pill Row (Matching Screenshot 2) */}
      <section className="relative w-full bg-[#F5F3EE] py-16 sm:py-24 overflow-hidden">
        <div className="relative mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          {/* Floating Small Circular Product/Skincare Thumbnails (Desktop/Tablet) */}
          <div className="hidden md:block pointer-events-none">
            <div className="absolute -top-4 left-4 h-16 w-16 rounded-full overflow-hidden border-2 border-white shadow-md">
              <Image
                src="/images/products/p-1.webp"
                alt="Face Wash"
                fill
                loading="lazy"
                quality={75}
                sizes="64px"
                className="object-cover"
              />
            </div>
            <div className="absolute top-0 right-6 h-14 w-14 rounded-full overflow-hidden border-2 border-white shadow-md">
              <Image
                src="/images/products/p-3.webp"
                alt="Cloud Cream"
                fill
                loading="lazy"
                quality={75}
                sizes="56px"
                className="object-cover"
              />
            </div>
            <div className="absolute top-44 left-0 h-20 w-20 rounded-full overflow-hidden border-2 border-white shadow-md bg-white">
              <Image
                src="/images/products/p-2.webp"
                alt="PDRN Serum"
                fill
                loading="lazy"
                quality={75}
                sizes="80px"
                className="object-cover"
              />
            </div>
            <div className="absolute top-48 right-0 h-20 w-20 rounded-full overflow-hidden border-2 border-white shadow-md bg-white">
              <Image
                src="/images/products/p-4.webp"
                alt="Sunscreen SPF 50+"
                fill
                loading="lazy"
                quality={75}
                sizes="80px"
                className="object-cover"
              />
            </div>
          </div>

          {/* Centered Title & Subtitle */}
          <div className="text-center max-w-xl mx-auto space-y-3 mb-10 sm:mb-12">
            <h2 className="font-serif text-3xl sm:text-4xl md:text-[42px] font-bold uppercase tracking-tight leading-[1.15] text-[#162B24]">
              BENEFITS OF USING
              <br />
              OUR PRODUCTS
            </h2>
            <p className="text-xs sm:text-sm text-[#162B24]/75 leading-relaxed">
              Each product is carefully crafted using time-tested botanical ferments and clinical bio-actives, designed to nourish your skin deeply while keeping it healthy, calm, and naturally glowing.
            </p>
          </div>

          {/* Stacked Numbered Pill List (1 to 5) */}
          <div className="max-w-2xl mx-auto space-y-3.5">
            {BENEFITS_LIST.map((item) => (
              <div
                key={item.num}
                className="flex items-center gap-3.5 sm:gap-4 rounded-full bg-[#E2E4DE] px-3 sm:px-4 py-2.5 sm:py-3 shadow-xs border border-[#D4D8CF]"
              >
                <span className="flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-full bg-[#162B24] text-white text-xs sm:text-sm font-bold tabular-nums">
                  {item.num}
                </span>
                <p className="text-[11px] sm:text-xs text-[#162B24]/90 leading-snug pr-2">
                  <strong className="font-bold text-[#162B24]">{item.title}</strong>{" "}
                  {item.desc}
                </p>
              </div>
            ))}
          </div>

          {/* 4-Pill Horizontal Row: NATURE | POWERED | SKIN | CARE */}
          <div className="mt-14 sm:mt-16 grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {/* Pill 1: NATURE (Photo) */}
            <Link
              href="/products/rice-water-amino-acid-face-wash"
              prefetch={true}
              className="group relative h-28 sm:h-32 rounded-full overflow-hidden flex items-center justify-center shadow-soft"
            >
              <Image
                src="/images/creators/creator-3.webp"
                alt="Nature"
                fill
                loading="lazy"
                quality={75}
                placeholder="blur"
                blurDataURL={BLUR_DATA_URL}
                sizes="(max-width: 1024px) 50vw, 25vw"
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-[#162B24]/45" />
              <span className="relative z-10 font-serif text-xl sm:text-2xl font-bold uppercase tracking-wider text-white">
                NATURE
              </span>
            </Link>

            {/* Pill 2: POWERED (Deep Forest Green) */}
            <Link
              href="/products/pdrn-multi-peptide-glass-skin-serum"
              prefetch={true}
              className="group h-28 sm:h-32 rounded-full bg-[#162B24] hover:bg-[#1E3A30] flex items-center justify-center shadow-soft transition-colors"
            >
              <span className="font-serif text-xl sm:text-2xl font-bold uppercase tracking-wider text-white">
                POWERED
              </span>
            </Link>

            {/* Pill 3: SKIN (Muted Sage Green) */}
            <Link
              href="/products/rice-ferment-ceramide-cloud-moisturizer"
              prefetch={true}
              className="group h-28 sm:h-32 rounded-full bg-[#627C69] hover:bg-[#536B59] flex items-center justify-center shadow-soft transition-colors"
            >
              <span className="font-serif text-xl sm:text-2xl font-bold uppercase tracking-wider text-white">
                SKIN
              </span>
            </Link>

            {/* Pill 4: CARE (Warm Photo) */}
            <Link
              href="/products/rice-ferment-ectoin-sunscreen-spf50"
              prefetch={true}
              className="group relative h-28 sm:h-32 rounded-full overflow-hidden flex items-center justify-center shadow-soft"
            >
              <Image
                src="/images/creators/creator-4.webp"
                alt="Care"
                fill
                loading="lazy"
                quality={75}
                placeholder="blur"
                blurDataURL={BLUR_DATA_URL}
                sizes="(max-width: 1024px) 50vw, 25vw"
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-[#8C6A43]/40" />
              <span className="relative z-10 font-serif text-xl sm:text-2xl font-bold uppercase tracking-wider text-white">
                CARE
              </span>
            </Link>
          </div>
        </div>
      </section>

      {/* 4. VIP Perk Newsletter */}
      <div className="bg-white py-6">
        <VipPerkNewsletter />
      </div>
    </div>
  );
}
