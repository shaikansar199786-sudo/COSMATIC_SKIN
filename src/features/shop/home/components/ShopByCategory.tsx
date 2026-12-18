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

interface ShopByCategoryProps {
  categories?: CategoryItem[];
  content?: any;
}

export function ShopByCategory({ categories, content }: ShopByCategoryProps) {
  const displayCategories = Array.isArray(categories)
    ? categories.filter((c) => Boolean(c?.name && c?.image))
    : [];
  if (displayCategories.length === 0) return null;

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

      {/* Mobile Only: Continuous Marquee with Full Category Names */}
      <div className="md:hidden overflow-hidden -mx-4 px-4 py-1">
        <div className="flex w-max gap-2.5 pr-2.5 animate-marquee hover:[animation-play-state:paused] active:[animation-play-state:paused]">
          {[...displayCategories, ...displayCategories].map((cat, idx) => (
            <Link
              key={`${cat.id}-m-${idx}`}
              href={cat.link}
              prefetch={true}
              className="group relative flex flex-col shrink-0 overflow-hidden rounded-xl aspect-square w-[116px] shadow-soft"
              aria-label={`Shop ${cat.name}`}
            >
              <Image
                src={cat.image}
                alt={cat.alt}
                fill
                loading="lazy"
                quality={75}
                placeholder="blur"
                blurDataURL={BLUR_DATA_URL}
                sizes="120px"
                className="object-cover object-bottom transition-transform duration-500 ease-out group-hover:scale-105"
              />
              <div className="relative z-10 mx-1.5 mt-1.5 rounded-lg bg-white px-1.5 py-1 text-center shadow-sm">
                <span className="block font-heading text-[9px] leading-[1.2] font-extrabold uppercase tracking-wide text-ink whitespace-normal break-words">
                  {cat.name}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Tablet & Desktop: Compact 6-Column-Scale Category Row (Centered, Unchanged) */}
      <div className="hidden md:flex md:flex-wrap md:justify-center md:gap-4">
        {displayCategories.map((cat) => (
          <Link
            key={cat.id}
            href={cat.link}
            prefetch={true}
            className="group relative flex flex-col overflow-hidden rounded-2xl aspect-square md:w-[calc((100%-48px)/4)] lg:w-[calc((100%-80px)/6)] shadow-soft transition-all duration-300 hover:-translate-y-0.5 hover:shadow-card"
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
              sizes="(max-width: 1024px) 25vw, 18vw"
              className="object-cover object-bottom transition-transform duration-500 ease-out group-hover:scale-105"
            />

            {/* Floating White Pill Label at Top */}
            <div className="relative z-10 mx-2.5 mt-2.5 rounded-lg bg-white px-2 py-1 text-center shadow-sm">
              <span className="block font-heading text-[10px] font-extrabold uppercase tracking-wider text-ink truncate transition-colors group-hover:text-moss">
                {cat.name}
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
