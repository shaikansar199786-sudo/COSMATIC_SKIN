"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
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

const NEW_CATEGORIES: CategoryItem[] = [
  {
    id: "cat-sun-protection",
    name: "SUN PROTECTION",
    slug: "sun-protection",
    link: "/products?category=sun-protection",
    image: "/images/categories/cat-sun-protection.webp",
    alt: "OZELIS Sun Protection",
  },
  {
    id: "cat-hydration-moisture",
    name: "HYDRATION & MOISTURE",
    slug: "hydration-moisture",
    link: "/products?category=hydration-moisture",
    image: "/images/categories/cat-hydration-moisture.webp",
    alt: "OZELIS Hydration & Moisture",
  },
  {
    id: "cat-face-cleansing",
    name: "FACE CLEANSING",
    slug: "face-cleansing",
    link: "/products?category=face-cleansing",
    image: "/images/categories/cat-face-cleansing.webp",
    alt: "OZELIS Face Cleansing",
  },
  {
    id: "cat-body-care",
    name: "BODY CARE",
    slug: "body-care",
    link: "/products?category=body-care",
    image: "/images/categories/cat-body-care.webp",
    alt: "OZELIS Body Care",
  },
  {
    id: "cat-new-trending",
    name: "NEW & TRENDING",
    slug: "new-trending",
    link: "/products?sort=newest",
    image: "/images/categories/cat-new-trending.webp",
    alt: "OZELIS New & Trending Skincare",
  },
];

interface ShopByCategoryProps {
  categories?: CategoryItem[];
  content?: any;
}

export function ShopByCategory({ categories, content }: ShopByCategoryProps) {
  const newSlugs = new Set(NEW_CATEGORIES.map((c) => c.slug));
  const hasNewCategories =
    Array.isArray(categories) &&
    categories.length === NEW_CATEGORIES.length &&
    categories.every((c) => newSlugs.has(c.slug));

  const displayCategories = hasNewCategories ? categories! : NEW_CATEGORIES;
  const title = content?.title || "SHOP BY CATEGORY.";

  return (
    <section
      className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-3 sm:space-y-4 !my-2 sm:!my-4"
      aria-label="Shop by Category"
    >
      {/* Centered Heading matching Reference */}
      <div className="flex flex-col items-center text-center">
        <h2 className="font-heading text-xl sm:text-2xl md:text-3xl font-bold tracking-tight text-ink uppercase">
          {title}
        </h2>
        {content?.subtitle && (
          <p className="mt-0.5 text-xs text-muted">{content.subtitle}</p>
        )}
      </div>

      {/* Compact 6-Column-Scale Category Row (Centered) */}
      <div className="flex flex-wrap justify-center gap-3 sm:gap-4">
        {displayCategories.map((cat) => (
          <Link
            key={cat.id}
            href={cat.link}
            prefetch={true}
            className="group relative flex flex-col overflow-hidden rounded-2xl aspect-square w-[calc((100%-12px)/2)] sm:w-[calc((100%-32px)/3)] md:w-[calc((100%-48px)/4)] lg:w-[calc((100%-80px)/6)] shadow-soft transition-all duration-300 hover:-translate-y-0.5 hover:shadow-card"
            aria-label={`Shop ${cat.name}`}
          >
            {/* Full-Bleed Solid-Backdrop Product Image (1:1 Square) */}
            <Image
              src={cat.image}
              alt={cat.alt}
              fill
              loading="lazy"
              quality={75}
              placeholder="blur"
              blurDataURL={BLUR_DATA_URL}
              sizes="(max-width: 640px) 48vw, (max-width: 1024px) 25vw, 18vw"
              className="object-cover object-bottom transition-transform duration-500 ease-out group-hover:scale-105"
            />

            {/* Floating White Pill Label at Top */}
            <div className="relative z-10 mx-2 mt-2 sm:mx-2.5 sm:mt-2.5 rounded-lg bg-white px-2 py-1 text-center shadow-sm">
              <span className="block font-heading text-[9px] sm:text-[10px] font-extrabold uppercase tracking-wider text-ink truncate transition-colors group-hover:text-moss">
                {cat.name}
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
