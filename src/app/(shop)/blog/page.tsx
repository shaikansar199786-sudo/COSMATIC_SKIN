import React from "react";
import Link from "next/link";
import Image from "next/image";
import { BookOpen } from "lucide-react";
import { siteConfig } from "@/lib/site";
import { BLUR_DATA_URL } from "@/lib/utils";
import { BlogListClient } from "./BlogListClient";

export const metadata = {
  title: `Skincare Journal & Blog | ${siteConfig.name} Luxury Botanicals`,
  description:
    "Explore ingredient deep-dives, Korean fermentation science, and 4-step daily skincare guides for Indian skin.",
};

export default function BlogPage() {
  return (
    <div className="bg-white text-ink space-y-12 sm:space-y-14 pb-12">
      {/* 1. Breadcrumb Hero */}
      <section className="relative overflow-hidden bg-moss-dark text-white border-b border-white/10">
        <Image
          src="/images/ozelis-k-beauty-banner.webp"
          alt="The OZELIS Skincare Journal"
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
            <BookOpen className="h-3 w-3 text-gold" />
            The OZELIS Journal
          </span>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold tracking-tight leading-[1.1] drop-shadow-sm">
            Botanical Science & Ritual Guides
          </h1>
          <p className="mt-3 max-w-2xl mx-auto text-xs sm:text-sm md:text-base text-mist/85 leading-relaxed">
            Evidence-based skincare insights on Rice Ferment, PDRN, Ceramides, and building a
            calm, resilient barrier in Indian weather.
          </p>
          <nav
            aria-label="Breadcrumb"
            className="mt-5 flex items-center justify-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-gold-light/90"
          >
            <Link href="/" prefetch={true} className="hover:text-white transition-colors">
              Home
            </Link>
            <span>/</span>
            <span className="text-gold-light">Blog</span>
          </nav>
        </div>
      </section>

      {/* 2. Interactive Filter & Article Grid */}
      <BlogListClient />
    </div>
  );
}

