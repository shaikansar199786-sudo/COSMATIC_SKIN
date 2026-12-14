"use client";

import React, { useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import Image from "next/image";
import { Heart, ShoppingBag, Star, Check, X, ChevronLeft, ChevronRight } from "lucide-react";
import { formatPrice, cn, BLUR_DATA_URL } from "@/lib/utils";
import { useToast } from "@/components/ui/Toast";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";

export interface ProductCardProps {
  id?: string;
  name: string;
  slug: string;
  price: number;
  comparePrice?: number | null;
  image?: string;
  images?: string[];
  enableImagePopup?: boolean;
  categoryName?: string;
  badge?: string;
  featured?: boolean;
  size?: string;
  keyActives?: string;
  step?: string;
  rating?: number;
  reviewsCount?: number;
  stock?: number;
  isSoldOut?: boolean;
}

export function ProductCard({
  id,
  name,
  slug,
  price,
  comparePrice,
  image = "https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=800&q=80",
  images,
  enableImagePopup = false,
  categoryName,
  badge,
  featured = false,
  size,
  keyActives,
  step,
  rating = 0,
  reviewsCount = 0,
  stock,
  isSoldOut: propIsSoldOut,
}: ProductCardProps) {
  const { success, error } = useToast();
  const { addItem } = useCart();
  const { isWishlisted: checkWishlisted, toggleWishlist } = useWishlist();
  const isWishlisted = checkWishlisted(id);
  const [isAdded, setIsAdded] = useState(false);
  const [isPopupOpen, setIsPopupOpen] = useState(false);
  const [activeSlide, setActiveSlide] = useState(0);

  const galleryImages =
    Array.isArray(images) && images.length > 0 ? images : [image];

  const isSoldOut = Boolean(propIsSoldOut || (stock !== undefined && stock <= 0));

  const discountPercent =
    comparePrice && comparePrice > price
      ? Math.round(((comparePrice - price) / comparePrice) * 100)
      : null;

  const handleWishlist = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!id) {
      if (error) error("Unable to save this item right now");
      return;
    }
    const result = await toggleWishlist(id);
    if (result.requiresAuth) {
      if (error) error("Please sign in to save items to your wishlist");
      return;
    }
    if (result.ok) {
      success(result.wishlisted ? `Added ${name} to wishlist` : `Removed ${name} from wishlist`);
    } else if (error) {
      error("Could not update wishlist");
    }
  };

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isSoldOut) {
      if (error) error(`${name} is currently sold out`);
      return;
    }
    try {
      addItem({
        id: id || slug,
        productId: id || slug,
        name,
        slug,
        price,
        mrp: comparePrice || undefined,
        image,
        size: size || "Standard",
        quantity: 1,
        stock,
      });
      setIsAdded(true);
      setTimeout(() => setIsAdded(false), 1800);
      success(`Added ${name} to your bag`);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div
      className={cn(
        "group relative flex flex-col rounded-2xl border border-gold/25 bg-white overflow-hidden shadow-soft transition-all duration-300 hover:shadow-card hover:border-gold hover:-translate-y-1.5",
        featured && "md:col-span-2"
      )}
    >
      {/* 1. TOP IMAGE CONTAINER */}
      {(() => {
        const imageBoxContent = (
          <>
            <Image
              src={image}
              alt={name}
              fill
              loading="lazy"
              quality={75}
              placeholder="blur"
              blurDataURL={BLUR_DATA_URL}
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              className="object-contain sm:object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/10 via-transparent to-transparent pointer-events-none" />
            <div className="absolute top-2.5 left-2.5 flex flex-col gap-1 z-10">
              {isSoldOut ? (
                <span className="rounded-full bg-red-600 text-white text-[9px] sm:text-[10px] font-bold px-2 py-0.5 uppercase tracking-wider shadow-xs">
                  Sold Out
                </span>
              ) : (
                <>
                  {step && (
                    <span className="rounded-full bg-white/95 backdrop-blur-xs text-bronze-dark border border-gold/40 text-[9px] sm:text-[10px] font-bold px-2 py-0.5 tracking-wider uppercase shadow-xs">
                      Step {step}
                    </span>
                  )}
                  {discountPercent ? (
                    <span className="rounded-full bg-sale text-white text-[9px] sm:text-[10px] font-bold px-1.5 py-0.5 uppercase tracking-wider shadow-xs">
                      {discountPercent}% OFF
                    </span>
                  ) : null}
                </>
              )}
            </div>

            <button
              type="button"
              onClick={handleWishlist}
              className="absolute top-2.5 right-2.5 h-7 w-7 sm:h-8 sm:w-8 flex items-center justify-center rounded-full bg-white/90 backdrop-blur-xs text-ink/70 hover:text-sale hover:bg-white active:scale-90 transition-all shadow-xs border border-gold/20 z-10"
              aria-label={isWishlisted ? `Remove ${name} from wishlist` : `Add ${name} to wishlist`}
            >
              <Heart
                className={cn(
                  "h-3.5 w-3.5 sm:h-4 sm:w-4 transition-colors",
                  isWishlisted ? "fill-sale text-sale" : "text-ink/80"
                )}
              />
            </button>
          </>
        );

        if (enableImagePopup) {
          return (
            <div
              role="button"
              tabIndex={0}
              onClick={() => {
                setActiveSlide(0);
                setIsPopupOpen(true);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setActiveSlide(0);
                  setIsPopupOpen(true);
                }
              }}
              className="relative w-full aspect-[4/3] sm:aspect-[4/3.2] overflow-hidden bg-white block border-b border-gold/15 cursor-pointer"
            >
              {imageBoxContent}
            </div>
          );
        }

        return (
          <Link
            href={`/products/${slug}`}
            prefetch={true}
            className="relative w-full aspect-[4/3] sm:aspect-[4/3.2] overflow-hidden bg-white block border-b border-gold/15 cursor-pointer"
          >
            {imageBoxContent}
          </Link>
        );
      })()}

      {/* 2. BOTTOM DETAILS AREA: Crisp White Section with Title, Rating, Price & Add to Bag */}
      <div className="p-3 sm:p-3.5 flex-1 flex flex-col justify-between gap-2.5 bg-white">
        {/* Top: Star Rating (only shown with 3+ real reviews) & Product Title */}
        <div className="space-y-1">
          {reviewsCount >= 3 && rating > 0 && (
            <div className="flex items-center gap-1.5 text-[11px] text-ink font-semibold tabular-nums">
              <div className="flex items-center text-gold">
                <Star className="h-3 w-3 sm:h-3.5 sm:w-3.5 fill-gold text-gold" />
              </div>
              <span className="text-bronze-dark font-bold text-[11px] sm:text-xs">{rating.toFixed(1)}</span>
              <span className="text-muted text-[10px]">({reviewsCount})</span>
            </div>
          )}

          {/* Product Title */}
          <h3 className="font-heading text-xs sm:text-sm font-bold text-ink line-clamp-1 group-hover:text-gold-dark transition-colors leading-snug">
            <Link href={`/products/${slug}`}>{name}</Link>
          </h3>

          {/* Key Actives / Size */}
          <p className="text-[10px] sm:text-[11px] text-muted truncate">
            {size ? `${size} • ` : ""}{keyActives || "Rice Ferment, PDRN & Ceramides"}
          </p>
        </div>

        {/* Bottom: Pricing & High-Contrast Add to Bag Button */}
        <div className="pt-2 border-t border-line/60 space-y-2">
          <div className="flex items-baseline justify-between">
            <div className="flex items-baseline gap-1.5 tabular-nums">
              <span className="text-sm sm:text-base font-extrabold text-ink">
                {formatPrice(price)}
              </span>
              {comparePrice && comparePrice > price && (
                <span className="text-[10px] sm:text-[11px] text-muted line-through">
                  {formatPrice(comparePrice)}
                </span>
              )}
            </div>

            {size && (
              <span className="text-[9px] sm:text-[10px] font-bold text-bronze-dark bg-[#FAF8F5] px-1.5 py-0.5 rounded-full border border-gold/30">
                {size}
              </span>
            )}
          </div>

          {/* Clear, High-Contrast Luxury 'Add to Bag' Button / Sold Out State */}
          <button
            type="button"
            onClick={handleAddToCart}
            disabled={isSoldOut}
            className={cn(
              "group/btn w-full min-h-[34px] sm:min-h-[36px] flex items-center justify-center gap-1.5 rounded-full text-[11px] sm:text-xs font-bold tracking-wider uppercase transition-all duration-300",
              isSoldOut
                ? "bg-muted/20 text-muted border border-muted/30 cursor-not-allowed opacity-80"
                : isAdded
                ? "bg-gold text-ink border border-gold-dark font-extrabold active:scale-95 cursor-pointer"
                : "bg-[#122418] text-gold-light border border-gold/40 hover:bg-gold hover:text-ink hover:border-gold-dark active:scale-95 cursor-pointer"
            )}
            aria-label={isSoldOut ? `${name} is sold out` : `Add ${name} to shopping bag`}
          >
            {isSoldOut ? (
              <span>Sold Out</span>
            ) : isAdded ? (
              <>
                <Check className="h-3.5 w-3.5 text-ink" />
                <span>Added to Bag</span>
              </>
            ) : (
              <>
                <ShoppingBag className="h-3.5 w-3.5 transition-colors" />
                <span>Add to Bag</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Image-Only Full-Screen Slider Popup Modal (Portaled to document.body) */}
      {isPopupOpen &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="fixed inset-0 z-[80] flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            onClick={() => setIsPopupOpen(false)}
          >
            <div className="fixed inset-0 bg-black/80 backdrop-blur-sm" />
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative z-10 w-full max-w-xl rounded-2xl md:rounded-3xl overflow-hidden bg-[#FAF8F5] shadow-2xl border border-gold/30"
            >
              {/* Close Button */}
              <button
                type="button"
                onClick={() => setIsPopupOpen(false)}
                className="absolute top-3 right-3 z-30 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-ink border border-line hover:bg-white shadow-md transition-transform hover:scale-105"
                aria-label="Close image popup"
              >
                <X className="h-5 w-5" />
              </button>

              {/* Main Image + Slider Arrows */}
              <div className="relative aspect-square w-full max-h-[75vh] bg-[#FAF8F5] flex items-center justify-center">
                {galleryImages.length > 1 && (
                  <div className="absolute top-3 inset-x-14 z-20 flex gap-1.5">
                    {galleryImages.map((_, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setActiveSlide(idx)}
                        className={cn(
                          "h-1 flex-1 rounded-full transition-all",
                          activeSlide === idx ? "bg-moss" : "bg-black/20"
                        )}
                        aria-label={`View image ${idx + 1}`}
                      />
                    ))}
                  </div>
                )}

                <Image
                  src={galleryImages[activeSlide] || image}
                  alt={`${name} - view ${activeSlide + 1}`}
                  fill
                  sizes="(max-width: 640px) 92vw, 576px"
                  quality={85}
                  className="object-contain p-4"
                />

                {galleryImages.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        setActiveSlide(
                          (prev) => (prev - 1 + galleryImages.length) % galleryImages.length
                        )
                      }
                      className="absolute left-3 top-1/2 -translate-y-1/2 z-20 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-ink border border-line hover:border-gold shadow-md"
                      aria-label="Previous image"
                    >
                      <ChevronLeft className="h-5 w-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setActiveSlide((prev) => (prev + 1) % galleryImages.length)
                      }
                      className="absolute right-3 top-1/2 -translate-y-1/2 z-20 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-ink border border-line hover:border-gold shadow-md"
                      aria-label="Next image"
                    >
                      <ChevronRight className="h-5 w-5" />
                    </button>
                  </>
                )}
              </div>

              {/* Thumbnail Strip (only when multiple images) */}
              {galleryImages.length > 1 && (
                <div className="flex items-center justify-center gap-2 px-4 py-3 bg-white border-t border-line/60 overflow-x-auto">
                  {galleryImages.map((imgUrl, idx) => (
                    <button
                      key={`${imgUrl}-${idx}`}
                      type="button"
                      onClick={() => setActiveSlide(idx)}
                      className={cn(
                        "relative h-14 w-14 shrink-0 rounded-xl overflow-hidden border-2 transition-all",
                        activeSlide === idx
                          ? "border-moss scale-105"
                          : "border-line opacity-70 hover:opacity-100"
                      )}
                    >
                      <Image
                        src={imgUrl}
                        alt={`${name} thumbnail ${idx + 1}`}
                        fill
                        sizes="56px"
                        className="object-contain p-1 bg-[#FAF8F5]"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
