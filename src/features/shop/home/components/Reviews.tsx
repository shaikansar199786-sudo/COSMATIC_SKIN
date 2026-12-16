"use client";

import React, { useRef, useState, useEffect, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { Star, ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { Reveal } from "@/components/ui/Reveal";

export function Reviews({ content }: { content?: any } = {}) {
  const reviews = React.useMemo<any[]>(
    () => (Array.isArray(content?.reviews) ? content.reviews : []),
    [content?.reviews]
  );
  const title = content?.title || "Real Tips. Honest Reviews.";
  const subtitle = content?.subtitle || "";
  const len: number = reviews.length;

  const containerRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const offsetRef = useRef<number>(0);
  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number | null>(null);
  const touchStartX = useRef<number | null>(null);

  const [cardWidth, setCardWidth] = useState(240);
  const [containerWidth, setContainerWidth] = useState(1280);
  const [isPaused, setIsPaused] = useState(false);

  const gap = 16;

  useEffect(() => {
    const updateSizes = () => {
      if (typeof window === "undefined") return;
      if (window.innerWidth < 640) {
        setCardWidth(215);
      } else if (window.innerWidth < 1024) {
        setCardWidth(230);
      } else {
        setCardWidth(245);
      }
      if (containerRef.current) {
        setContainerWidth(containerRef.current.clientWidth);
      } else {
        setContainerWidth(window.innerWidth);
      }
    };
    updateSizes();
    window.addEventListener("resize", updateSizes);
    return () => window.removeEventListener("resize", updateSizes);
  }, []);

  const singleSetWidth = len * (cardWidth + gap);
  const shouldScroll = len > 1 && singleSetWidth > containerWidth;

  const applyTransform = useCallback(() => {
    if (trackRef.current) {
      trackRef.current.style.transform = `translate3d(-${offsetRef.current}px, 0, 0)`;
    }
  }, []);

  useEffect(() => {
    if (!shouldScroll) {
      offsetRef.current = 0;
      if (trackRef.current) {
        trackRef.current.style.transform = "translate3d(0px, 0, 0)";
      }
      return;
    }

    const speedPxPerSec = 38;
    lastTimeRef.current = null;

    const tick = (now: number) => {
      if (lastTimeRef.current !== null && !isPaused) {
        const dt = (now - lastTimeRef.current) / 1000;
        offsetRef.current = (offsetRef.current + speedPxPerSec * dt) % singleSetWidth;
        applyTransform();
      }
      lastTimeRef.current = now;
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [shouldScroll, isPaused, singleSetWidth, applyTransform]);

  const stepBy = (delta: number) => {
    if (!shouldScroll || singleSetWidth <= 0) return;
    offsetRef.current = (offsetRef.current + delta + singleSetWidth) % singleSetWidth;
    applyTransform();
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    setIsPaused(true);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current !== null) {
      const diff = touchStartX.current - e.changedTouches[0].clientX;
      if (Math.abs(diff) > 35) {
        stepBy(diff > 0 ? cardWidth + gap : -(cardWidth + gap));
      }
    }
    touchStartX.current = null;
    setTimeout(() => setIsPaused(false), 1500);
  };

  if (len === 0) return null;

  const displayReviews = shouldScroll ? [...reviews, ...reviews] : reviews;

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

      {/* 2. Continuous Scrolling Track */}
      <Reveal direction="up" delay={150} duration={700}>
        <div ref={containerRef} className="relative w-full pt-4 sm:pt-6 pb-2 overflow-hidden group">
          {shouldScroll && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  stepBy(-(cardWidth + gap));
                }}
                className="hidden sm:flex absolute left-4 md:left-8 top-1/2 -translate-y-1/2 z-40 h-10 w-10 md:h-12 md:w-12 items-center justify-center rounded-full bg-white/95 text-ink border border-gray-200 shadow-xl hover:bg-gray-50 hover:scale-105 active:scale-95 transition-all opacity-0 group-hover:opacity-100"
                aria-label="Previous review"
              >
                <ChevronLeft className="h-5 w-5 md:h-6 md:w-6" />
              </button>

              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  stepBy(cardWidth + gap);
                }}
                className="hidden sm:flex absolute right-4 md:right-8 top-1/2 -translate-y-1/2 z-40 h-10 w-10 md:h-12 md:w-12 items-center justify-center rounded-full bg-white/95 text-ink border border-gray-200 shadow-xl hover:bg-gray-50 hover:scale-105 active:scale-95 transition-all opacity-0 group-hover:opacity-100"
                aria-label="Next review"
              >
                <ChevronRight className="h-5 w-5 md:h-6 md:w-6" />
              </button>
            </>
          )}

          <div
            ref={trackRef}
            className={cn(
              "flex will-change-transform items-stretch",
              !shouldScroll && "justify-center px-4"
            )}
            style={{ gap: `${gap}px` }}
          >
            {displayReviews.map((rev, index) => (
              <div
                key={`${rev.id || "rev"}-${index}`}
                style={{ width: `${cardWidth}px` }}
                className="shrink-0 rounded-2xl sm:rounded-3xl bg-white overflow-hidden flex flex-col justify-between text-center border border-gold/25 shadow-soft hover:border-gold hover:shadow-card transition-all duration-300 select-none"
              >
                <div className="relative aspect-[1/1.1] w-full overflow-hidden bg-gray-50">
                  {(rev.creatorImage || rev.image || rev.authorImage) && (
                    <Image
                      src={rev.creatorImage || rev.image || rev.authorImage}
                      alt={rev.headline || rev.authorName || "Customer Review"}
                      fill
                      sizes="(max-width: 640px) 215px, 245px"
                      className="object-cover transition-transform duration-700 hover:scale-105"
                    />
                  )}
                </div>

                <div className="p-3.5 sm:p-4 flex flex-col justify-between flex-1 space-y-2 bg-white">
                  <div className="space-y-1">
                    <h3 className="font-heading text-xs sm:text-[13px] font-bold text-ink leading-snug line-clamp-2 min-h-[2.4rem] flex items-center justify-center">
                      {rev.headline}
                    </h3>
                    <p className="text-[11px] text-muted leading-relaxed line-clamp-2 min-h-[2.1rem]">
                      {rev.description}
                    </p>
                  </div>

                  <div className="flex items-center justify-center gap-0.5 text-gold py-0.5">
                    {Array.from({ length: rev.rating || 5 }).map((_, i) => (
                      <Star key={i} className="h-3.5 w-3.5 fill-gold text-gold" />
                    ))}
                  </div>

                  {rev.productName && (
                    <p className="text-[11px] font-semibold text-bronze-dark truncate px-1">
                      {rev.productName}
                    </p>
                  )}

                  <div className="pt-0.5">
                    <Link
                      href={`/products/${rev.productSlug || "products"}`}
                      className="inline-block w-full py-2 px-4 rounded-full text-xs font-bold tracking-wider uppercase shadow-xs transition-all duration-300 active:scale-95 cursor-pointer bg-[#122418] text-white hover:bg-gold hover:text-ink border border-gold/40"
                    >
                      Shop Now
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </Reveal>
    </section>
  );
}
