"use client";

import React, { useState, useRef, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  X,
  ChevronLeft,
  ChevronRight,
  ShoppingBag,
  Check,
  Star,
  Sparkles,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";
import { siteConfig, ProductVideoReel } from "@/lib/site";
import { formatPrice, cn, BLUR_DATA_URL } from "@/lib/utils";
import { useToast } from "@/components/ui/Toast";
import { Reveal } from "@/components/ui/Reveal";
import { useCart } from "@/context/CartContext";

interface ReelCardProps {
  reel: ProductVideoReel;
  onSelect: (reel: ProductVideoReel) => void;
}

function ReelCard({ reel, onSelect }: ReelCardProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isHovered, setIsHovered] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const playPromiseRef = useRef<Promise<void> | null>(null);

  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsVisible(entry.isIntersecting);
      },
      { threshold: 0.6 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (isVisible || isHovered) {
      video.defaultMuted = true;
      video.muted = true;
      const promise = video.play();
      if (promise !== undefined) {
        playPromiseRef.current = promise;
        promise.catch(() => {});
      }
    } else {
      video.pause();
    }
  }, [isVisible, isHovered]);

  const handleMouseEnter = () => {
    setIsHovered(true);
    const video = videoRef.current;
    if (!video) return;
    video.defaultMuted = true;
    video.muted = true;
    try {
      const promise = video.play();
      if (promise !== undefined) {
        playPromiseRef.current = promise;
        promise.catch(() => {
          // Safe catch for rapid hover moves or autoplay restrictions
        });
      }
    } catch (err) {}
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    const video = videoRef.current;
    if (!video) return;
    if (playPromiseRef.current) {
      playPromiseRef.current
        .then(() => {
          video.pause();
          video.currentTime = 0;
        })
        .catch(() => {
          video.pause();
        });
    } else {
      video.pause();
      video.currentTime = 0;
    }
  };

  return (
    <div
      ref={cardRef}
      onClick={() => onSelect(reel)}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onTouchStart={handleMouseEnter}
      onTouchEnd={() => setTimeout(handleMouseLeave, 3000)}
      className="group/card relative shrink-0 w-[54vw] sm:w-[185px] md:w-[205px] lg:w-[225px] aspect-[9/13.5] rounded-2xl overflow-hidden bg-black cursor-pointer shadow-soft hover:shadow-card transition-all duration-300 hover:-translate-y-1 border border-line select-none"
    >
      {/* Background Video: Lazy loaded on viewport entry, autoplays only when visible */}
      {reel.videoUrl ? (
        <video
          ref={videoRef}
          src={isVisible || isHovered ? reel.videoUrl : undefined}
          poster={reel.poster}
          muted
          loop
          playsInline
          preload="none"
          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover/card:scale-105"
        />
      ) : (
        <Image
          src={reel.poster}
          alt={reel.title}
          fill
          loading="lazy"
          quality={75}
          placeholder="blur"
          blurDataURL={BLUR_DATA_URL}
          sizes="(max-width: 640px) 55vw, 225px"
          className="object-cover transition-transform duration-700 ease-out group-hover/card:scale-105 opacity-95"
        />
      )}

      {/* Dark Gradient Overlay for Crisp Text Contrast */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-black/30 pointer-events-none" />

      {/* Top Step Badge */}
      <div className="absolute top-2.5 left-2.5 z-10">
        <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider bg-moss/85 text-gold-light border border-gold/40 backdrop-blur-md px-2 py-0.5 rounded-full shadow-xs">
          {reel.step}
        </span>
      </div>

      {/* Central Semi-Transparent Circular Play Icon (Fades out when hovered and playing) */}
      <div
        className={cn(
          "absolute inset-0 flex items-center justify-center z-10 transition-opacity duration-300 pointer-events-none",
          isHovered ? "opacity-0" : "opacity-100"
        )}
      >
        <div className="flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-full bg-white/40 backdrop-blur-md text-white border border-white/60 shadow-lg group-hover/card:scale-110 group-hover/card:bg-white/60 transition-all duration-300">
          <Play className="h-5 w-5 fill-white ml-0.5 text-white" />
        </div>
      </div>

      {/* Bottom Product Overlay Bar */}
      <div className="absolute bottom-2.5 inset-x-2.5 z-10 flex items-center gap-2">
        {/* Mini Square Pack-Shot Image Badge */}
        <div className="h-9 w-9 sm:h-10 sm:w-10 rounded-lg bg-white p-0.5 flex items-center justify-center shrink-0 shadow-md border border-white/40 overflow-hidden">
          <div className="relative h-full w-full">
            <Image
              src={reel.productImage || reel.poster}
              alt={reel.productName}
              fill
              sizes="40px"
              className="object-cover rounded-md"
            />
          </div>
        </div>

        {/* Product Name & Pricing */}
        <div className="flex-1 min-w-0 text-white">
          <h3 className="font-heading text-[11px] sm:text-xs font-bold truncate leading-tight drop-shadow-sm">
            {reel.productName}
          </h3>
          <div className="flex items-center gap-1.5 mt-0.5">
            {reel.comparePrice && (
              <span className="text-[10px] text-white/75 line-through tabular-nums">
                Rs. {reel.comparePrice}.00
              </span>
            )}
            <span className="text-[11px] sm:text-xs font-bold text-white tabular-nums drop-shadow-sm">
              Rs. {reel.price}.00
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ProductVideos({ content }: { content?: any } = {}) {
  const { success } = useToast();
  const { addItem } = useCart();
  const reels = content?.reels && content.reels.length > 0 ? content.reels : siteConfig.videoReels;
  const sectionTitle = content?.title || "BESTSELLERS";
  const sectionSubtitle = content?.subtitle || "Watch, Learn & Shop the Routine";
  // Double the list so desktop & widescreen views have seamless continuous scrolling content
  const displayReels = React.useMemo(
    () => [...reels, ...reels.map((r: any) => ({ ...r, id: `${r.id}-dup` }))],
    [reels]
  );

  const carouselRef = useRef<HTMLDivElement | null>(null);
  const modalVideoRef = useRef<HTMLVideoElement | null>(null);
  const autoScrollTimerRef = useRef<NodeJS.Timeout | null>(null);

  const [activeReel, setActiveReel] = useState<ProductVideoReel | null>(null);
  const [selectedVariant, setSelectedVariant] = useState<string>("");
  const [quantity, setQuantity] = useState<number>(1);
  const [isModalPlaying, setIsModalPlaying] = useState<boolean>(true);
  const [isModalMuted, setIsModalMuted] = useState<boolean>(true);
  const [addedReelId, setAddedReelId] = useState<string | null>(null);
  const [activeScrollIdx, setActiveScrollIdx] = useState<number>(0);
  const [isPaused, setIsPaused] = useState<boolean>(false);

  // When activeReel opens, set default selected variant
  useEffect(() => {
    if (activeReel) {
      setSelectedVariant(activeReel.variants?.[0] || activeReel.size || "");
      setQuantity(1);
      setIsModalPlaying(true);
      // Prevent body scroll when modal is open
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "auto";
    }
    return () => {
      document.body.style.overflow = "auto";
    };
  }, [activeReel]);

  // Automatic Scroller (Every 3.2s, pauses on hover, touch, or active modal)
  useEffect(() => {
    if (isPaused || activeReel) return;

    autoScrollTimerRef.current = setInterval(() => {
      if (!carouselRef.current) return;
      const el = carouselRef.current;
      const cardWidth = 240; // updated compact card width + gap
      const maxScroll = el.scrollWidth - el.clientWidth;

      if (el.scrollLeft >= maxScroll - 15) {
        el.scrollTo({ left: 0, behavior: "smooth" });
      } else {
        el.scrollBy({ left: cardWidth, behavior: "smooth" });
      }
    }, 3200);

    return () => {
      if (autoScrollTimerRef.current) clearInterval(autoScrollTimerRef.current);
    };
  }, [isPaused, activeReel]);

  // Handle scroll arrows
  const scroll = (direction: "left" | "right") => {
    if (!carouselRef.current) return;
    const scrollAmount = 240;
    carouselRef.current.scrollBy({
      left: direction === "left" ? -scrollAmount : scrollAmount,
      behavior: "smooth",
    });
  };

  // Update active dot on scroll
  const handleScroll = () => {
    if (!carouselRef.current) return;
    const scrollLeft = carouselRef.current.scrollLeft;
    const cardWidth = 240;
    const idx = Math.round(scrollLeft / cardWidth);
    setActiveScrollIdx(idx % reels.length);
  };

  // Toggle video play in modal
  const toggleModalPlay = () => {
    if (!modalVideoRef.current) return;
    if (isModalPlaying) {
      modalVideoRef.current.pause();
      setIsModalPlaying(false);
    } else {
      modalVideoRef.current.play();
      setIsModalPlaying(true);
    }
  };

  // Toggle video sound in modal
  const toggleModalMute = () => {
    if (!modalVideoRef.current) return;
    modalVideoRef.current.muted = !isModalMuted;
    setIsModalMuted(!isModalMuted);
  };

  // Quick Add to Cart
  const handleAddToCart = (reel: ProductVideoReel, variantChoice?: string) => {
    try {
      const cartItemId = `${reel.slug}-${variantChoice || reel.size || "default"}`;
      addItem({
        id: cartItemId,
        productId: reel.slug,
        name: `${reel.productName} (${variantChoice || reel.size})`,
        slug: reel.slug,
        price: reel.price,
        mrp: reel.comparePrice || undefined,
        image: reel.productImage || reel.poster,
        size: variantChoice || reel.size,
        quantity: quantity,
      });

      setAddedReelId(reel.id);
      setTimeout(() => setAddedReelId(null), 2000);
      success(`Added ${quantity}x ${reel.productName} to your bag`);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <section id="bestsellers" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-4 sm:space-y-6 scroll-mt-24" aria-label="Bestsellers in Motion">
      {/* 1. Section Header: BESTSELLERS */}
      <Reveal direction="up" duration={600}>
        <div className="flex flex-col items-center text-center">
          <h2 className="font-heading text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-ink uppercase">
            {sectionTitle}
          </h2>
          {sectionSubtitle && (
            <p className="mt-1 text-xs sm:text-sm text-muted">
              {sectionSubtitle}
            </p>
          )}
        </div>
      </Reveal>

      {/* 2. Carousel Container with Floating Arrow Buttons */}
      <Reveal direction="up" delay={150} duration={700}>
        <div
          className="relative group select-none"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          onTouchStart={() => setIsPaused(true)}
          onTouchEnd={() => setTimeout(() => setIsPaused(false), 2000)}
        >
          {/* Left Arrow Button */}
          <button
            type="button"
            onClick={() => scroll("left")}
            className="hidden sm:flex absolute -left-3 lg:-left-5 top-1/2 -translate-y-1/2 z-20 h-10 w-10 lg:h-12 lg:w-12 items-center justify-center rounded-full bg-white text-ink border border-line shadow-lg hover:bg-mist hover:scale-105 active:scale-95 transition-all"
            aria-label="Previous bestseller"
          >
            <ChevronLeft className="h-5 w-5 lg:h-6 lg:w-6" />
          </button>

          {/* Right Arrow Button */}
          <button
            type="button"
            onClick={() => scroll("right")}
            className="hidden sm:flex absolute -right-3 lg:-right-5 top-1/2 -translate-y-1/2 z-20 h-10 w-10 lg:h-12 lg:w-12 items-center justify-center rounded-full bg-white text-ink border border-line shadow-lg hover:bg-mist hover:scale-105 active:scale-95 transition-all"
            aria-label="Next bestseller"
          >
            <ChevronRight className="h-5 w-5 lg:h-6 lg:w-6" />
          </button>

          {/* Scrollable Reel Cards Track (Image 1 Style with Hover-Play) */}
          <div
            ref={carouselRef}
            onScroll={handleScroll}
            className="flex gap-3 sm:gap-4 md:gap-5 overflow-x-auto no-scrollbar scroll-smooth pb-4 -mx-4 px-4 sm:mx-0 sm:px-0"
          >
            {displayReels.map((reel) => (
              <ReelCard
                key={reel.id}
                reel={reel}
                onSelect={(selected) => setActiveReel(selected)}
              />
            ))}
          </div>

          {/* Carousel Pagination Indicator Pure Circles */}
          <div className="flex items-center justify-center gap-2 pt-3">
            {reels.map((_: any, idx: number) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  if (carouselRef.current) {
                    carouselRef.current.scrollTo({
                      left: idx * 285,
                      behavior: "smooth",
                    });
                  }
                  setActiveScrollIdx(idx);
                }}
                className={cn(
                  "h-2.5 w-2.5 rounded-full transition-all duration-300 cursor-pointer",
                  activeScrollIdx === idx
                    ? "bg-moss scale-125 shadow-xs"
                    : "bg-line hover:bg-moss/50 hover:scale-110"
                )}
                aria-label={`Go to slide ${idx + 1}`}
              />
            ))}
          </div>
        </div>
      </Reveal>

      {/* 3. Sugar Cosmetics Style Split Video Popup Modal (Image 2 Style) */}
      {activeReel && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-3 sm:p-5 md:p-8 animate-fade-up"
          role="dialog"
          aria-modal="true"
          onClick={() => setActiveReel(null)}
        >
          {/* Modal Container */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-4xl max-h-[92vh] sm:max-h-[88vh] rounded-2xl md:rounded-3xl overflow-hidden bg-white text-ink shadow-2xl border border-line flex flex-col md:flex-row"
          >
            {/* Modal Close Button */}
            <button
              type="button"
              onClick={() => setActiveReel(null)}
              className="absolute top-3 right-3 sm:top-4 sm:right-4 z-30 flex h-9 w-9 items-center justify-center rounded-full bg-black/50 md:bg-mist/80 text-white md:text-ink hover:scale-105 transition-all shadow-md"
              aria-label="Close dialog"
            >
              <X className="h-5 w-5" />
            </button>

            {/* LEFT HALF: Video Player with Top Progress Bar & Bottom Controls (Image 2) */}
            <div className="relative w-full md:w-[46%] aspect-[9/16] md:aspect-auto max-h-[42vh] md:max-h-full bg-black flex items-center justify-center overflow-hidden shrink-0">
              {/* Story-Style Progress Bar */}
              <div className="absolute top-2 inset-x-3 z-20 h-1 bg-white/30 rounded-full overflow-hidden">
                <div className="h-full bg-white w-full animate-pulse rounded-full" />
              </div>

              {/* Looping Video Element */}
              {activeReel.videoUrl ? (
                <video
                  key={activeReel.id}
                  ref={modalVideoRef}
                  src={activeReel.videoUrl}
                  poster={activeReel.poster}
                  autoPlay
                  loop
                  playsInline
                  preload="auto"
                  muted={isModalMuted}
                  className="h-full w-full object-cover"
                />
              ) : (
                <Image
                  src={activeReel.poster}
                  alt={activeReel.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="object-cover"
                />
              )}

              {/* Bottom Video Controls (Image 2 Style: Play/Pause & Mute/Unmute) */}
              <div className="absolute bottom-3 right-3 z-20 flex items-center gap-2">
                <button
                  type="button"
                  onClick={toggleModalPlay}
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-black/60 backdrop-blur-md text-white border border-white/20 hover:bg-black/80 transition-all shadow-sm active:scale-95"
                  aria-label={isModalPlaying ? "Pause video" : "Play video"}
                >
                  {isModalPlaying ? (
                    <Pause className="h-4 w-4 fill-white" />
                  ) : (
                    <Play className="h-4 w-4 fill-white ml-0.5" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={toggleModalMute}
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-black/60 backdrop-blur-md text-white border border-white/20 hover:bg-black/80 transition-all shadow-sm active:scale-95"
                  aria-label={isModalMuted ? "Unmute sound" : "Mute sound"}
                >
                  {isModalMuted ? (
                    <VolumeX className="h-4 w-4" />
                  ) : (
                    <Volume2 className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            {/* RIGHT HALF: Product Details, Variant Selector & Add to Bag (Image 2) */}
            <div className="w-full md:w-[54%] p-5 sm:p-6 md:p-7 overflow-y-auto flex flex-col justify-between space-y-5 bg-white">
              {/* Product Header: Thumbnail + Title + Pricing (Image 2 Style) */}
              <div className="space-y-3">
                <div className="flex items-start gap-4">
                  <div className="relative h-16 w-16 sm:h-20 sm:w-20 rounded-xl border border-line bg-canvas p-1 shrink-0 overflow-hidden shadow-xs">
                    <Image
                      src={activeReel.productImage || activeReel.poster}
                      alt={activeReel.productName}
                      fill
                      sizes="80px"
                      className="object-cover rounded-lg"
                    />
                  </div>

                  <div className="space-y-1 min-w-0 pr-6">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-moss bg-mist px-2.5 py-0.5 rounded-full inline-block">
                      {activeReel.step}
                    </span>
                    <h3 className="font-heading text-sm sm:text-base font-bold text-ink leading-snug">
                      {activeReel.productName}
                    </h3>
                    <div className="flex items-baseline gap-2">
                      {activeReel.comparePrice && (
                        <span className="text-xs text-muted line-through tabular-nums">
                          Rs. {activeReel.comparePrice}.00
                        </span>
                      )}
                      <span className="text-base sm:text-lg font-extrabold text-ink tabular-nums">
                        Rs. {activeReel.price}.00
                      </span>
                    </div>
                  </div>
                </div>

                {/* Rating & Fast Indian Climate Fit */}
                <div className="flex items-center gap-3 text-xs text-muted pt-1">
                  <div className="flex items-center gap-1 text-gold-dark font-semibold">
                    <Star className="h-3.5 w-3.5 fill-gold text-gold" />
                    <span>{activeReel.rating}</span>
                    <span className="text-muted">({activeReel.reviewsCount} reviews)</span>
                  </div>
                  <span>•</span>
                  <span className="text-moss font-medium">Non-comedogenic & pH 5.5</span>
                </div>
              </div>

              {/* VARIANT / OPTION PILLS SELECTOR (Image 2 Style: "Color" / "Option") */}
              <div className="space-y-2 pt-1 border-t border-line">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-ink">Select Ritual Size / Option:</span>
                  <span className="text-muted text-[11px] font-medium">{selectedVariant}</span>
                </div>

                <div className="flex flex-wrap gap-2">
                  {activeReel.variants?.map((variant) => {
                    const isSelected = selectedVariant === variant;
                    return (
                      <button
                        key={variant}
                        type="button"
                        onClick={() => setSelectedVariant(variant)}
                        className={cn(
                          "px-3.5 py-1.5 rounded-md text-xs font-semibold transition-all active:scale-95 border",
                          isSelected
                            ? "bg-black text-white border-black shadow-xs"
                            : "bg-white text-ink border-line hover:border-ink hover:bg-mist/30"
                        )}
                      >
                        {variant}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* KEY ACTIVE INGREDIENTS */}
              <div className="space-y-2 pt-1 border-t border-line">
                <span className="font-bold text-xs text-ink block">Key Botanical Actives:</span>
                <div className="flex flex-wrap gap-1.5">
                  {activeReel.keyActives?.map((active, i) => (
                    <span
                      key={i}
                      className="inline-flex items-center gap-1 text-[11px] font-medium bg-mist/60 text-ink px-2.5 py-1 rounded-full border border-line"
                    >
                      <Sparkles className="h-2.5 w-2.5 text-gold-dark" />
                      {active}
                    </span>
                  ))}
                </div>
              </div>

              {/* SWITCH BESTSELLER REEL DIRECTLY INSIDE POPUP */}
              <div className="space-y-1.5 pt-1 border-t border-line">
                <span className="text-[11px] font-semibold text-muted block">Switch Bestseller Video:</span>
                <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
                  {reels.map((r: any) => (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => setActiveReel(r)}
                      className={cn(
                        "shrink-0 px-2.5 py-1 rounded-full text-[11px] font-semibold transition-all border",
                        activeReel.id === r.id
                          ? "bg-moss text-white border-moss"
                          : "bg-canvas text-muted border-line hover:border-moss"
                      )}
                    >
                      {r.step}
                    </button>
                  ))}
                </div>
              </div>

              {/* BOTTOM ACTION BAR: Quantity + Add to Bag + Details Link */}
              <div className="pt-3 border-t border-line space-y-2.5">
                <div className="flex items-center gap-3">
                  {/* Quantity Stepper */}
                  <div className="flex items-center rounded-full border border-line bg-canvas p-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="h-8 w-8 flex items-center justify-center rounded-full text-ink hover:bg-white transition-colors text-sm font-bold"
                      aria-label="Decrease quantity"
                    >
                      -
                    </button>
                    <span className="w-8 text-center text-xs font-bold text-ink">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQuantity(quantity + 1)}
                      className="h-8 w-8 flex items-center justify-center rounded-full text-ink hover:bg-white transition-colors text-sm font-bold"
                      aria-label="Increase quantity"
                    >
                      +
                    </button>
                  </div>

                  {/* Clear, High-Contrast Luxury Add to Bag Button */}
                  <button
                    type="button"
                    onClick={() => handleAddToCart(activeReel, selectedVariant)}
                    className="flex-1 min-h-[44px] flex items-center justify-center gap-2 rounded-full bg-[#122418] text-white hover:bg-gold hover:text-ink text-xs sm:text-sm font-bold tracking-wider uppercase border border-gold/40 hover:border-gold-dark shadow-md hover:shadow-gold transition-all duration-300 active:scale-95 cursor-pointer"
                  >
                    {addedReelId === activeReel.id ? (
                      <>
                        <Check className="h-4 w-4 text-ink" />
                        <span className="text-ink">Added to Bag!</span>
                      </>
                    ) : (
                      <>
                        <ShoppingBag className="h-4 w-4 text-gold-light" />
                        <span>Add to Bag • {formatPrice(activeReel.price * quantity)}</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="flex items-center justify-between text-[11px] text-muted pt-1">
                  <div className="flex items-center gap-1.5 text-moss font-semibold">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    <span>Free Shipping & COD Available</span>
                  </div>
                  <Link
                    href={`/products/${activeReel.slug}`}
                    onClick={() => setActiveReel(null)}
                    className="font-bold text-ink hover:text-moss underline flex items-center gap-0.5"
                  >
                    <span>Full Specs</span>
                    <ArrowRight className="h-3 w-3" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
