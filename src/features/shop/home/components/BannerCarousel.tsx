"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

export interface BannerItem {
  id: string;
  title?: string | null;
  image: string;
  mobileImage: string;
  link: string;
  order: number;
}

interface BannerCarouselProps {
  banners: BannerItem[];
  autoplayInterval?: number;
}

// Low-quality placeholder for smooth blurred loading
const BLUR_PLACEHOLDER =
  "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA0IDMiPjxyZWN0IHdpZHRoPSI0IiBoZWlnaHQ9IjMiIGZpbGw9IiNlOWU1ZTEiLz48L3N2Zz4=";

export function BannerCarousel({
  banners,
  autoplayInterval = 5000,
}: BannerCarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const touchEndX = useRef<number | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const nextSlide = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % (banners.length || 1));
  }, [banners.length]);

  const prevSlide = useCallback(() => {
    setCurrentIndex(
      (prev) => (prev - 1 + banners.length) % (banners.length || 1)
    );
  }, [banners.length]);

  // Autoplay with pause on touch / hover
  useEffect(() => {
    if (!banners.length || isPaused) return;
    timerRef.current = setInterval(nextSlide, autoplayInterval);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [banners.length, isPaused, autoplayInterval, nextSlide]);

  // Touch swipe support (mobile-first 360-430px)
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    setIsPaused(true);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    touchEndX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = () => {
    if (touchStartX.current !== null && touchEndX.current !== null) {
      const diff = touchStartX.current - touchEndX.current;
      if (diff > 45) {
        nextSlide(); // Swiped left -> next
      } else if (diff < -45) {
        prevSlide(); // Swiped right -> prev
      }
    }
    touchStartX.current = null;
    touchEndX.current = null;
    setIsPaused(false);
  };

  // Keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowLeft") prevSlide();
    if (e.key === "ArrowRight") nextSlide();
  };

  if (!banners || banners.length === 0) return null;

  return (
    <div
      className="relative w-full overflow-hidden rounded-2xl bg-canvas"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      onKeyDown={handleKeyDown}
      tabIndex={0}
      role="region"
      aria-label="Image Banner Carousel"
    >
      {/* Fixed aspect-ratio container prevents Cumulative Layout Shift (CLS)
          Mobile: 4:5 aspect ratio
          Desktop (md+): 21:9 aspect ratio */}
      <div className="relative w-full aspect-[4/5] md:aspect-[21/9]">
        {banners.map((banner, index) => {
          const isActive = index === currentIndex;
          const isFirst = index === 0;

          return (
            <div
              key={banner.id || banner.image || `carousel-banner-${index}`}
              className={`absolute inset-0 transition-opacity duration-700 ease-out ${
                isActive ? "opacity-100 z-10" : "opacity-0 z-0 pointer-events-none"
              }`}
            >
              <Link
                href={banner.link || "/products"}
                className="block relative h-full w-full"
                tabIndex={isActive ? 0 : -1}
              >
                {/* Mobile Image (4:5) */}
                <div className="block md:hidden relative h-full w-full">
                  <Image
                    src={banner.mobileImage || banner.image}
                    alt={banner.title || "Promotional banner"}
                    fill
                    priority={isFirst}
                    loading={isFirst ? undefined : "lazy"}
                    placeholder="blur"
                    blurDataURL={BLUR_PLACEHOLDER}
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="object-cover"
                  />
                </div>

                {/* Desktop Image (21:9) */}
                <div className="hidden md:block relative h-full w-full">
                  <Image
                    src={banner.image}
                    alt={banner.title || "Promotional banner"}
                    fill
                    priority={isFirst}
                    loading={isFirst ? undefined : "lazy"}
                    placeholder="blur"
                    blurDataURL={BLUR_PLACEHOLDER}
                    sizes="100vw"
                    className="object-cover"
                  />
                </div>

                {/* Overlay vignette with title */}
                {banner.title && (
                  <div className="absolute inset-0 bg-gradient-to-t from-ink/60 via-transparent to-transparent flex items-end p-6 md:p-12">
                    <div className="text-white">
                      <span className="text-[11px] font-semibold tracking-widest uppercase bg-white/20 backdrop-blur-md px-3 py-1 rounded-full">
                        Featured Collection
                      </span>
                      <h2 className="font-heading text-2xl md:text-4xl font-bold mt-2">
                        {banner.title}
                      </h2>
                    </div>
                  </div>
                )}
              </Link>
            </div>
          );
        })}
      </div>

      {/* Prev / Next arrows (desktop hover) */}
      <button
        onClick={prevSlide}
        className="hidden md:flex absolute left-4 top-1/2 -translate-y-1/2 z-20 h-10 w-10 items-center justify-center rounded-full bg-surface/80 text-ink shadow-soft hover:bg-surface active:scale-95 transition-all"
        aria-label="Previous slide"
      >
        <ChevronLeft className="h-5 w-5" />
      </button>

      <button
        onClick={nextSlide}
        className="hidden md:flex absolute right-4 top-1/2 -translate-y-1/2 z-20 h-10 w-10 items-center justify-center rounded-full bg-surface/80 text-ink shadow-soft hover:bg-surface active:scale-95 transition-all"
        aria-label="Next slide"
      >
        <ChevronRight className="h-5 w-5" />
      </button>

      {/* Dots Indicator */}
      <div className="absolute bottom-3 left-0 right-0 z-20 flex justify-center gap-1.5">
        {banners.map((_, idx) => (
          <button
            key={idx}
            onClick={() => setCurrentIndex(idx)}
            className={`h-1.5 rounded-full transition-all duration-300 ${
              idx === currentIndex
                ? "w-6 bg-brand"
                : "w-1.5 bg-surface/60 hover:bg-surface"
            }`}
            aria-label={`Go to slide ${idx + 1}`}
          />
        ))}
      </div>
    </div>
  );
}

