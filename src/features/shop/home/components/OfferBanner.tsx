"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { Reveal } from "@/components/ui/Reveal";

const PROMO_BANNERS = [
  {
    id: "banner-free-gift",
    src: "/images/ozelis-free-gift-banner.webp",
    alt: "OZELIS - Your Free Gift Is Here! Select any OZELIS skincare product of your choice",
    link: "/products",
  },
  {
    id: "banner-collection",
    src: "/images/ozelis-collection-banner.webp",
    alt: "OZELIS Skincare Essentials Gift Box - Korean Inspired Skincare",
    link: "/products",
  },
];

export function OfferBanner() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const totalSlides = PROMO_BANNERS.length;

  const nextSlide = useCallback(() => {
    setCurrentSlide((prev) => (prev + 1) % totalSlides);
  }, [totalSlides]);

  const prevSlide = useCallback(() => {
    setCurrentSlide((prev) => (prev - 1 + totalSlides) % totalSlides);
  }, [totalSlides]);

  // Autoplay (every 4.5s, pauses on hover)
  useEffect(() => {
    if (isPaused) return;

    timerRef.current = setInterval(() => {
      nextSlide();
    }, 4500);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPaused, nextSlide]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const diff = touchStartX.current - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 40) {
      if (diff > 0) {
        nextSlide();
      } else {
        prevSlide();
      }
    }
    touchStartX.current = null;
  };

  return (
    <section
      className="w-full relative select-none !mt-3 sm:!mt-5 md:!mt-6"
      aria-label="OZELIS Promotional Banners"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <Reveal direction="up" duration={600}>
        {/* Full-Width Edge-to-Edge Slider Container */}
        <div className="relative w-full overflow-hidden bg-white border-y border-line/60 group">
          {/* Previous Arrow Button */}
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              prevSlide();
            }}
            className="hidden sm:flex absolute left-3 md:left-6 top-1/2 -translate-y-1/2 z-30 h-10 w-10 md:h-12 md:w-12 items-center justify-center rounded-full bg-white/90 backdrop-blur-md text-ink border border-line shadow-xl hover:bg-white hover:scale-105 active:scale-95 transition-all opacity-0 group-hover:opacity-100 cursor-pointer"
            aria-label="Previous banner"
          >
            <ChevronLeft className="h-5 w-5 md:h-6 md:w-6" />
          </button>

          {/* Next Arrow Button */}
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              nextSlide();
            }}
            className="hidden sm:flex absolute right-3 md:right-6 top-1/2 -translate-y-1/2 z-30 h-10 w-10 md:h-12 md:w-12 items-center justify-center rounded-full bg-white/90 backdrop-blur-md text-ink border border-line shadow-xl hover:bg-white hover:scale-105 active:scale-95 transition-all opacity-0 group-hover:opacity-100 cursor-pointer"
            aria-label="Next banner"
          >
            <ChevronRight className="h-5 w-5 md:h-6 md:w-6" />
          </button>

          {/* Pure Full-Width Banner Track */}
          <div
            className="flex w-full transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]"
            style={{ transform: `translateX(-${currentSlide * 100}%)` }}
          >
            {PROMO_BANNERS.map((banner, index) => (
              <div
                key={banner.id}
                className="w-full shrink-0 relative aspect-[1024/215] overflow-hidden"
              >
                <Link
                  href={banner.link}
                  className="block relative w-full h-full cursor-pointer"
                >
                  <Image
                    src={banner.src}
                    alt={banner.alt}
                    fill
                    sizes="100vw"
                    className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.01]"
                    priority={index === 0}
                  />
                </Link>
              </div>
            ))}
          </div>
        </div>

        {/* Pure Circle Pagination Indicators - Minimal top spacing */}
        <div className="flex items-center justify-center gap-2 pt-1.5 sm:pt-2">
          {PROMO_BANNERS.map((_, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setCurrentSlide(idx)}
              className={cn(
                "h-2.5 w-2.5 rounded-full transition-all duration-300 cursor-pointer",
                currentSlide === idx
                  ? "bg-moss scale-125 shadow-xs"
                  : "bg-line hover:bg-moss/50 hover:scale-110"
              )}
              aria-label={`Go to slide ${idx + 1}`}
            />
          ))}
        </div>
      </Reveal>
    </section>
  );
}