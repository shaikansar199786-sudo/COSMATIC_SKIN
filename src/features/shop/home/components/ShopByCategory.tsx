"use client";

import React, { useRef, useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { BLUR_DATA_URL } from "@/lib/utils";

export interface CategoryItem {
  id: string;
  name: string;
  slug: string;
  link: string;
  image: string;
  alt: string;
  isBestValue?: boolean;
}

const FALLBACK_CATEGORIES: CategoryItem[] = [
  {
    id: "cat-complete-sets",
    name: "COMPLETE SETS",
    slug: "complete-sets",
    link: "/products/the-complete-ozelis-ritual-box",
    image: "/images/categories/category-complete-sets.png",
    alt: "Complete Skincare Routine Gift Box Sets",
    isBestValue: true,
  },
  {
    id: "cat-cleanse",
    name: "CLEANSE",
    slug: "cleanse",
    link: "/products/rice-water-amino-acid-face-wash",
    image: "/images/categories/category-cleanse.png",
    alt: "Gentle Facial Cleansers and Face Washes",
  },
  {
    id: "cat-glow-hydration",
    name: "GLOW / HYDRATION",
    slug: "glow-hydration",
    link: "/products/pdrn-multi-peptide-glass-skin-serum",
    image: "/images/categories/category-glow-hydration.png",
    alt: "Hydrating Serums and Glass Skin Glow Treatments",
  },
  {
    id: "cat-barrier-repair",
    name: "BARRIER REPAIR",
    slug: "barrier-repair",
    link: "/products/rice-ferment-ceramide-cloud-moisturizer",
    image: "/images/categories/category-barrier-repair.png",
    alt: "Barrier Repair Creams and Ceramide Cloud Moisturizers",
  },
  {
    id: "cat-sun-protection",
    name: "SUN PROTECTION",
    slug: "sun-protection",
    link: "/products/rice-ferment-ectoin-sunscreen-spf50",
    image: "/images/categories/category-sun-protection.png",
    alt: "Broad Spectrum Sunscreens and Daily UV Protection",
  },
  {
    id: "cat-all-rituals",
    name: "ALL RITUALS",
    slug: "all-rituals",
    link: "/products",
    image: "/images/categories/category-complete-sets.png",
    alt: "Explore All OZELIS Botanical Skincare Rituals",
  },
];

interface ShopByCategoryProps {
  categories?: CategoryItem[];
  content?: any;
}

export function ShopByCategory({ categories, content }: ShopByCategoryProps) {
  const displayCategories =
    categories && categories.length > 0 ? categories : FALLBACK_CATEGORIES;
  const title = content?.title || "Shop by Category";

  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const checkScroll = () => {
    const el = scrollContainerRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 5);
    setCanScrollRight(el.scrollLeft < el.scrollWidth - el.clientWidth - 5);
  };

  useEffect(() => {
    checkScroll();
    window.addEventListener("resize", checkScroll);
    return () => window.removeEventListener("resize", checkScroll);
  }, [displayCategories]);

  const handleScroll = (dir: "left" | "right") => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const cardWidth = el.clientWidth / (window.innerWidth >= 1024 ? 6 : window.innerWidth >= 640 ? 3.5 : 2.4);
    el.scrollBy({
      left: dir === "left" ? -cardWidth * 2 : cardWidth * 2,
      behavior: "smooth",
    });
  };

  return (
    <section
      className="mx-auto max-w-[1240px] px-2 sm:px-4 space-y-2.5 sm:space-y-3 !my-2 sm:!my-4"
      aria-label="Shop by Category"
    >
      {/* Heading: Exact font family & size matching BESTSELLERS */}
      <div className="flex flex-col items-center text-center">
        <h2 className="font-heading text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-ink uppercase">
          {title}
        </h2>
        {content?.subtitle && (
          <p className="mt-1 text-xs sm:text-sm text-muted">
            {content.subtitle}
          </p>
        )}
      </div>

      {/* 6-Column Container with Smooth Horizontal Scroll & Floating Navigation Chevrons */}
      <div className="relative group/carousel">
        {/* Left Arrow Button */}
        {canScrollLeft && (
          <button
            type="button"
            onClick={() => handleScroll("left")}
            className="hidden md:flex absolute -left-2.5 top-1/2 -translate-y-1/2 z-20 h-7 w-7 items-center justify-center rounded-full bg-white/95 text-[#0F2A1D] border border-[#E8E2D9] shadow-md hover:bg-[#C9A24B] hover:text-white hover:border-[#C9A24B] transition-all active:scale-95"
            aria-label="Scroll categories left"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
        )}

        {/* Right Arrow Button */}
        {canScrollRight && (
          <button
            type="button"
            onClick={() => handleScroll("right")}
            className="hidden md:flex absolute -right-2.5 top-1/2 -translate-y-1/2 z-20 h-7 w-7 items-center justify-center rounded-full bg-white/95 text-[#0F2A1D] border border-[#E8E2D9] shadow-md hover:bg-[#C9A24B] hover:text-white hover:border-[#C9A24B] transition-all active:scale-95"
            aria-label="Scroll categories right"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        )}

        {/* Horizontal Track: 6 items visible across desktop (lg:basis-[calc((100%-40px)/6)]), smooth horizontal scroll for more */}
        <div
          ref={scrollContainerRef}
          onScroll={checkScroll}
          className="flex gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar snap-x snap-mandatory scroll-smooth py-0.5 px-0.5"
        >
          {displayCategories.map((cat) => (
            <Link
              key={cat.id}
              href={cat.link}
              prefetch={true}
              className="group relative flex flex-col shrink-0 snap-start bg-white border border-[#E8E8E8] rounded-lg overflow-hidden transition-all duration-300 hover:border-[#C9A24B] hover:shadow-sm basis-[calc((100%-8px)/2.4)] sm:basis-[calc((100%-16px)/3.5)] md:basis-[calc((100%-24px)/4.5)] lg:basis-[calc((100%-40px)/6)] min-w-[105px] lg:min-w-0"
              aria-label={`Shop ${cat.name}`}
            >
              {/* Gold "BEST VALUE" tag for Complete Sets */}
              {cat.isBestValue && (
                <div className="absolute top-1 left-1 z-10 bg-[#C9A24B] text-white text-[7px] font-bold tracking-wider px-1 py-0.2 uppercase rounded-[1px] shadow-xs">
                  BEST VALUE
                </div>
              )}

              {/* 1:1 square product image area: 100% flush, zero padding */}
              <div className="relative aspect-square w-full bg-[#FAF7F2] overflow-hidden border-b border-[#E8E8E8]">
                <Image
                  src={cat.image}
                  alt={cat.alt}
                  fill
                  loading="lazy"
                  quality={75}
                  placeholder="blur"
                  blurDataURL={BLUR_DATA_URL}
                  sizes="(max-width: 640px) 35vw, (max-width: 1024px) 25vw, 180px"
                  className="object-cover object-center p-0 transition-transform duration-500 ease-out group-hover:scale-105"
                />
              </div>

              {/* Ultra-compact label strip */}
              <div className="bg-white py-1.5 px-1 text-center flex items-center justify-center min-h-[28px]">
                <span className="font-heading text-[10px] sm:text-[11px] font-bold text-[#111111] uppercase tracking-wider transition-colors group-hover:text-[#C9A24B] truncate">
                  {cat.name}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
