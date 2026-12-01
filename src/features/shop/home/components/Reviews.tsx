"use client";

import React, { useRef, useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { Star, ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { Reveal } from "@/components/ui/Reveal";

interface CreatorReviewCard {
  id: string;
  creatorImage: string;
  headline: string;
  description: string;
  productName: string;
  productSlug: string;
  rating: number;
}

const CREATOR_REVIEWS: CreatorReviewCard[] = [
  {
    id: "creator-1",
    creatorImage: "/images/creators/creator-1.webp",
    headline: "Barrier lock without the heavy shine",
    description:
      "Pat onto slightly damp skin within 60 seconds of serum application for 24-hour ceramide hydration.",
    productName: "Rice Ferment & Ceramide Cloud Moisturizer",
    productSlug: "rice-ferment-ceramide-cloud-moisturizer",
    rating: 5,
  },
  {
    id: "creator-2",
    creatorImage: "/images/creators/creator-2.webp",
    headline: "Gentle low-foam pH 5.5 morning cleanse",
    description:
      "Lather in wet palms for 10 seconds to lift impurities without stripping your natural skin barrier.",
    productName: "Rice Water & Amino Acid Barrier Face Wash",
    productSlug: "rice-water-amino-acid-face-wash",
    rating: 5,
  },
  {
    id: "creator-3",
    creatorImage: "/images/creators/creator-3.webp",
    headline: "Press 3 drops for authentic glass-skin glow",
    description:
      "Cosmetic PDRN and multi-peptides calm post-acne marks and visibly plump uneven skin texture.",
    productName: "PDRN & Multi-Peptide Glass Skin Face Serum",
    productSlug: "pdrn-multi-peptide-glass-skin-serum",
    rating: 5,
  },
  {
    id: "creator-4",
    creatorImage: "/images/creators/creator-4.webp",
    headline: "Zero white cast in humid Indian weather",
    description:
      "Follow the two-finger rule; absorbs in 15 seconds with a breathable, non-pilling semi-matte finish.",
    productName: "Rice Ferment & Ectoin Invisible Sunscreen SPF 50+",
    productSlug: "rice-ferment-ectoin-sunscreen-spf50",
    rating: 5,
  },
  {
    id: "creator-5",
    creatorImage: "/images/creators/creator-5.webp",
    headline: "The 14-day 4-step barrier repair ritual",
    description:
      "Pair Steps 01 to 04 consistently AM & PM to restore depleted lipids and strengthen sensitive skin.",
    productName: "The Complete OZELIS Ritual Box",
    productSlug: "the-complete-ozelis-ritual-box",
    rating: 5,
  },
];

export function Reviews({ content }: { content?: any } = {}) {
  const reviews = content?.reviews && content.reviews.length > 0 ? content.reviews : CREATOR_REVIEWS;
  const title = content?.title || "Real Tips. Honest Reviews.";
  const subtitle = content?.subtitle || "Discover what's worth the hype and what truly works.";
  // Triple list for infinite circular carousel
  const displayReviews = React.useMemo(
    () => [...reviews, ...reviews, ...reviews],
    [reviews]
  );

  // Start with Card 4 (the girl with winged liner from screenshot) in the center
  const [activeIndex, setActiveIndex] = useState(8); // 5 + 3 = 8 (center set's card 4)
  const [cardWidth, setCardWidth] = useState(240);
  const [isPaused, setIsPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const autoScrollTimerRef = useRef<NodeJS.Timeout | null>(null);

  const gap = 16;

  const nextSlide = React.useCallback(() => {
    setActiveIndex((prev) => {
      const next = prev + 1;
      if (next >= 12) {
        return 7;
      }
      return next;
    });
  }, []);

  const prevSlide = React.useCallback(() => {
    setActiveIndex((prev) => {
      const p = prev - 1;
      if (p < 3) {
        return 8;
      }
      return p;
    });
  }, []);

  // Responsive card width calculation matching Fashion Colour layout
  useEffect(() => {
    const updateWidth = () => {
      if (typeof window === "undefined") return;
      if (window.innerWidth < 640) {
        setCardWidth(215);
      } else if (window.innerWidth < 1024) {
        setCardWidth(230);
      } else {
        setCardWidth(245);
      }
    };
    updateWidth();
    window.addEventListener("resize", updateWidth);
    return () => window.removeEventListener("resize", updateWidth);
  }, []);

  // Autoplay (Every 3.6s, pauses on hover / touch)
  useEffect(() => {
    if (isPaused) return;

    autoScrollTimerRef.current = setInterval(() => {
      nextSlide();
    }, 3600);

    return () => {
      if (autoScrollTimerRef.current) clearInterval(autoScrollTimerRef.current);
    };
  }, [isPaused, nextSlide]);

  // Mobile Touch Swipe Handling
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    setIsPaused(true);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const diff = touchStartX.current - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 35) {
      if (diff > 0) {
        nextSlide();
      } else {
        prevSlide();
      }
    }
    touchStartX.current = null;
    setTimeout(() => setIsPaused(false), 2000);
  };

  const trackTransform = `translateX(calc(50% - ${
    activeIndex * (cardWidth + gap) + cardWidth / 2
  }px))`;

  return (
    <section
      className="w-full space-y-4 sm:space-y-6 select-none overflow-hidden"
      aria-label="Real Tips. Honest Reviews."
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* 1. Centered Header */}
      <Reveal direction="up" duration={600}>
        <div className="flex flex-col items-center text-center space-y-1.5 max-w-7xl mx-auto px-4">
          <h2 className="font-heading text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-ink">
            {title}
          </h2>
          {subtitle && (
            <p className="text-xs sm:text-sm md:text-base text-muted font-normal">
              {subtitle}
            </p>
          )}
        </div>
      </Reveal>

      {/* 2. Fashion Colour Center-Mode Track with Center Card Elevation */}
      <Reveal direction="up" delay={150} duration={700}>
        <div className="relative w-full pt-6 sm:pt-8 pb-1 overflow-hidden group">
          {/* Floating Left Arrow Button */}
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              prevSlide();
            }}
            className="hidden sm:flex absolute left-4 md:left-8 top-1/2 -translate-y-1/2 z-40 h-10 w-10 md:h-12 md:w-12 items-center justify-center rounded-full bg-white/95 text-ink border border-gray-200 shadow-xl hover:bg-gray-50 hover:scale-105 active:scale-95 transition-all opacity-0 group-hover:opacity-100"
            aria-label="Previous review"
          >
            <ChevronLeft className="h-5 w-5 md:h-6 md:w-6" />
          </button>

          {/* Floating Right Arrow Button */}
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              nextSlide();
            }}
            className="hidden sm:flex absolute right-4 md:right-8 top-1/2 -translate-y-1/2 z-40 h-10 w-10 md:h-12 md:w-12 items-center justify-center rounded-full bg-white/95 text-ink border border-gray-200 shadow-xl hover:bg-gray-50 hover:scale-105 active:scale-95 transition-all opacity-0 group-hover:opacity-100"
            aria-label="Next review"
          >
            <ChevronRight className="h-5 w-5 md:h-6 md:w-6" />
          </button>

          {/* Sliding Track with GPU Acceleration */}
          <div
            className="flex transition-transform duration-600 ease-[cubic-bezier(0.25,1,0.5,1)] will-change-transform items-center"
            style={{
              transform: trackTransform,
              gap: `${gap}px`,
            }}
          >
            {displayReviews.map((rev, index) => {
              const isCenter = index === activeIndex;

              return (
                <div
                  key={`${rev.id}-${index}`}
                  onClick={() => setActiveIndex(index)}
                  style={{ width: `${cardWidth}px` }}
                  className={cn(
                    "shrink-0 rounded-2xl sm:rounded-3xl bg-white overflow-hidden flex flex-col justify-between text-center transition-all duration-500 cursor-pointer select-none",
                    isCenter
                      ? "-translate-y-3 sm:-translate-y-5 scale-[1.04] z-30 border-2 border-gold ring-4 ring-gold/20 shadow-[0_16px_40px_rgba(197,154,69,0.22)] opacity-100"
                      : "translate-y-0 scale-95 opacity-80 hover:opacity-100 z-10 border border-gold/20 shadow-sm"
                  )}
                >
                  {/* Creator Photo from Fashion Colour Reference (Flush Edge-to-Edge) */}
                  <div className="relative aspect-[1/1.1] w-full overflow-hidden bg-gray-50">
                    <Image
                      src={rev.creatorImage || rev.image || rev.authorImage || "/images/creators/creator-1.jpg"}
                      alt={rev.headline || rev.authorName || "Customer Review"}
                      fill
                      sizes="(max-width: 640px) 215px, 245px"
                      className="object-cover transition-transform duration-700 hover:scale-105"
                    />
                  </div>

                  {/* Card Content Area matching Fashion Colour Screenshot */}
                  <div className="p-3.5 sm:p-4 flex flex-col justify-between flex-1 space-y-2 bg-white">
                    <div className="space-y-1">
                      {/* Bold Headline */}
                      <h3 className="font-heading text-xs sm:text-[13px] font-bold text-ink leading-snug line-clamp-2 min-h-[2.4rem] flex items-center justify-center">
                        {rev.headline}
                      </h3>

                      {/* Description */}
                      <p className="text-[11px] text-muted leading-relaxed line-clamp-2 min-h-[2.1rem]">
                        {rev.description}
                      </p>
                    </div>

                    {/* 5 Gold Stars Rating */}
                    <div className="flex items-center justify-center gap-0.5 text-gold py-0.5">
                      {Array.from({ length: rev.rating }).map((_, i) => (
                        <Star key={i} className="h-3.5 w-3.5 fill-gold text-gold" />
                      ))}
                    </div>

                    {/* Product Name */}
                    <p className="text-[11px] font-semibold text-bronze-dark truncate px-1">
                      {rev.productName}
                    </p>

                    {/* "Shop Now" Pill Button - High-Contrast Luxury */}
                    <div className="pt-0.5">
                      <Link
                        href={`/products/${rev.productSlug}`}
                        onClick={(e) => {
                          if (!isCenter) {
                            e.preventDefault();
                            setActiveIndex(index);
                          }
                        }}
                        className={cn(
                          "inline-block w-full py-2 px-4 rounded-full text-xs font-bold tracking-wider uppercase shadow-xs transition-all duration-300 active:scale-95 cursor-pointer",
                          isCenter
                            ? "bg-[#122418] text-white hover:bg-gold hover:text-ink border border-gold/40 shadow-md scale-102"
                            : "bg-[#122418] text-white hover:bg-gold hover:text-ink border border-gold/30"
                        )}
                      >
                        Shop Now
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* 3. Pure Circle Pagination Indicators (Outside Below Track, No Inner Dot) */}
          <div className="flex items-center justify-center gap-2 pt-3">
            {reviews.map((_: any, idx: number) => (
              <button
                key={idx}
                type="button"
                onClick={() => setActiveIndex(5 + idx)}
                className={cn(
                  "h-2.5 w-2.5 rounded-full transition-all duration-300 cursor-pointer",
                  activeIndex % reviews.length === idx
                    ? "bg-moss scale-125 shadow-xs"
                    : "bg-line hover:bg-moss/50 hover:scale-110"
                )}
                aria-label={`Go to slide ${idx + 1}`}
              />
            ))}
          </div>
        </div>
      </Reveal>
    </section>
  );
}