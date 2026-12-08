"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { siteConfig } from "@/lib/site";
import { cn, BLUR_DATA_URL } from "@/lib/utils";

export function Hero({ content }: { content?: any } = {}) {
  const banners = content?.banners && content.banners.length > 0 ? content.banners : siteConfig.heroBanners;
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const touchStartX = useRef<number | null>(null);

  const totalSlides = banners.length;

  const nextSlide = useCallback(() => {
    setCurrentSlide((prev) => (prev + 1) % totalSlides);
  }, [totalSlides]);

  const prevSlide = useCallback(() => {
    setCurrentSlide((prev) => (prev - 1 + totalSlides) % totalSlides);
  }, [totalSlides]);

  // Autoplay timer (every 6s) if multiple slides
  useEffect(() => {
    if (isPaused || totalSlides <= 1) return;

    timerRef.current = setInterval(() => {
      nextSlide();
    }, 6000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPaused, nextSlide, totalSlides]);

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

  const handleSecondaryClick = (e: React.MouseEvent, link?: string) => {
    if (link && link.startsWith("#")) {
      e.preventDefault();
      e.stopPropagation();
      const targetId = link.slice(1);
      const el = document.getElementById(targetId) || document.getElementById("bestsellers");
      if (el) {
        el.scrollIntoView({ behavior: "smooth" });
      }
    }
  };

  return (
    <section
      className="w-full relative select-none bg-white overflow-hidden border-b border-line/60"
      aria-label="OZELIS Featured Banner"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <div className="relative w-full max-w-[1920px] mx-auto overflow-hidden">
        <div
          className="flex w-full transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]"
          style={{ transform: `translateX(-${currentSlide * 100}%)` }}
        >
          {banners.map((banner: any, index: number) => {
            const mediaSrc =
              banner.desktopImage || banner.image || "/images/ozelis-cloud-cream-banner.webp";
            const isVideo = /\.(mp4|webm|mov|m4v|ogg)(\?.*)?$/i.test(mediaSrc);

            return (
              <div
                key={banner.id || banner._id || banner.image || banner.desktopImage || `hero-banner-${index}`}
                className="w-full shrink-0 relative aspect-[3/1] max-h-[560px] overflow-hidden bg-[#FAF7F2]"
              >
                {/* Full Banner Media (Video or Image) */}
                {isVideo ? (
                  <video
                    src={mediaSrc}
                    poster={banner.posterUrl || "/images/ozelis-cloud-cream-banner.webp"}
                    muted
                    loop
                    playsInline
                    preload="none"
                    onMouseEnter={(e) => {
                      e.currentTarget.play().catch(() => {});
                    }}
                    className="object-cover object-center w-full h-full"
                  />
                ) : (
                  <Image
                    src={mediaSrc}
                    alt={banner.headline || banner.desktopAlt || "OZELIS Luxury Skincare"}
                    fill
                    priority={index === 0}
                    loading={index === 0 ? "eager" : "lazy"}
                    quality={75}
                    placeholder="blur"
                    blurDataURL={BLUR_DATA_URL}
                    sizes="100vw"
                    className="object-cover object-center w-full h-full"
                  />
                )}

                {/* Entire Banner Clickable Link */}
                <Link
                  href={banner.buttonLink || banner.link || "/products"}
                  className="absolute inset-0 z-10 cursor-pointer"
                  aria-label={banner.headline || "Explore Collection"}
                >
                  <span className="sr-only">Shop {banner.headline}</span>
                </Link>
              </div>
            );
          })}
        </div>

        {/* Previous & Next Arrows (Only if multiple slides) */}
        {totalSlides > 1 && (
          <>
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                prevSlide();
              }}
              className="hidden sm:flex absolute left-3 md:left-6 top-1/2 -translate-y-1/2 z-20 h-10 w-10 md:h-12 md:w-12 items-center justify-center rounded-full bg-white/90 backdrop-blur-md text-ink border border-line hover:border-gold hover:bg-white shadow-lg transition-all duration-300 opacity-80 hover:opacity-100 hover:scale-105"
              aria-label="Previous slide"
            >
              <ChevronLeft className="h-5 w-5 md:h-6 md:w-6" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                nextSlide();
              }}
              className="hidden sm:flex absolute right-3 md:right-6 top-1/2 -translate-y-1/2 z-20 h-10 w-10 md:h-12 md:w-12 items-center justify-center rounded-full bg-white/90 backdrop-blur-md text-ink border border-line hover:border-gold hover:bg-white shadow-lg transition-all duration-300 opacity-80 hover:opacity-100 hover:scale-105"
              aria-label="Next slide"
            >
              <ChevronRight className="h-5 w-5 md:h-6 md:w-6" />
            </button>

            {/* Pagination Indicators with Glass Backdrop */}
            <div className="absolute bottom-2.5 sm:bottom-3 inset-x-0 z-20 flex items-center justify-center pointer-events-none">
              <div className="flex items-center gap-2 bg-black/25 backdrop-blur-md px-3 py-1 rounded-full pointer-events-auto shadow-xs border border-white/20">
                {banners.map((_: any, idx: number) => {
                  const isActive = currentSlide === idx;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setCurrentSlide(idx)}
                      className={cn(
                        "h-2 rounded-full transition-all duration-300 cursor-pointer",
                        isActive ? "w-6 bg-gold-light shadow-xs" : "w-2 bg-white/60 hover:bg-white"
                      )}
                      aria-label={`Go to slide ${idx + 1}`}
                    />
                  );
                })}
              </div>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
