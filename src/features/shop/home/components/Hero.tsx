"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn, BLUR_DATA_URL } from "@/lib/utils";

export function Hero({ content }: { content?: any } = {}) {
  const rawBanners = Array.isArray(content?.banners) ? content.banners : [];
  const banners = rawBanners.filter((b: any) =>
    Boolean(b?.desktopImage || b?.image || b?.mobileImage)
  );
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

  if (totalSlides === 0) return null;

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
            const desktopSrc = banner.desktopImage || banner.image || banner.mobileImage;
            const mobileSrc = banner.mobileImage || desktopSrc;
            const hasSeparateMobile = Boolean(
              banner.mobileImage && desktopSrc && banner.mobileImage !== desktopSrc
            );

            const renderMedia = (src: string, altText: string) => {
              const isVideo = /\.(mp4|webm|mov|m4v|ogg)(\?.*)?$/i.test(src);
              if (isVideo) {
                return (
                  <video
                    src={src}
                    poster={banner.posterUrl || undefined}
                    autoPlay
                    muted
                    loop
                    playsInline
                    preload="none"
                    onMouseEnter={(e) => {
                      e.currentTarget.play().catch(() => {});
                    }}
                    className="object-cover object-center w-full h-full"
                  />
                );
              }
              return (
                <Image
                  src={src}
                  alt={altText}
                  fill
                  priority={index === 0}
                  loading={index === 0 ? "eager" : "lazy"}
                  quality={75}
                  placeholder="blur"
                  blurDataURL={BLUR_DATA_URL}
                  sizes="100vw"
                  className="object-cover object-center w-full h-full"
                />
              );
            };

            return (
              <div
                key={banner.id || banner._id || banner.image || banner.desktopImage || `hero-banner-${index}`}
                className={cn(
                  "w-full shrink-0 relative overflow-hidden bg-[#FAF7F2]",
                  hasSeparateMobile
                    ? "aspect-[4/5] md:aspect-[3/1] md:max-h-[560px]"
                    : "aspect-[16/8] sm:aspect-[3/1] max-h-[560px]"
                )}
              >
                {/* Full Banner Media (Mobile & Desktop) */}
                {hasSeparateMobile ? (
                  <>
                    <div className="block md:hidden absolute inset-0">
                      {renderMedia(
                        mobileSrc,
                        banner.mobileAlt || banner.headline || banner.desktopAlt || "OZELIS Luxury Skincare"
                      )}
                    </div>
                    <div className="hidden md:block absolute inset-0">
                      {renderMedia(
                        desktopSrc,
                        banner.headline || banner.desktopAlt || "OZELIS Luxury Skincare"
                      )}
                    </div>
                  </>
                ) : (
                  renderMedia(
                    desktopSrc,
                    banner.headline || banner.desktopAlt || "OZELIS Luxury Skincare"
                  )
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
