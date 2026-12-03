"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Heart, ShoppingBag, Star, Check } from "lucide-react";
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
      {/* 1. TOP IMAGE CONTAINER: Image fully covers as the background of this container */}
      <Link
        href={`/products/${slug}`}
        prefetch={true}
        className="relative w-full aspect-[4/3] sm:aspect-[4/3.2] overflow-hidden bg-white block border-b border-gold/15 cursor-pointer"
      >
        {/* Full Image as Background of the Image Box */}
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

        {/* Subtle Vignette Gradient for Badges */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/10 via-transparent to-transparent pointer-events-none" />

        {/* Clean Step / Discount Badge / Sold Out Badge */}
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

        {/* Wishlist Heart Button */}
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
      </Link>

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
              "w-full min-h-[34px] sm:min-h-[36px] flex items-center justify-center gap-1.5 rounded-full text-[11px] sm:text-xs font-bold tracking-wider uppercase transition-all duration-300 shadow-xs",
              isSoldOut
                ? "bg-muted/20 text-muted border border-muted/30 cursor-not-allowed opacity-80"
                : isAdded
                ? "bg-gold text-ink border border-gold-dark shadow-gold font-extrabold active:scale-95 cursor-pointer"
                : "bg-[#122418] text-white border border-gold/40 hover:bg-gold hover:text-ink hover:border-gold-dark hover:shadow-gold active:scale-95 cursor-pointer"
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
                <ShoppingBag className="h-3.5 w-3.5 text-gold-light" />
                <span>Add to Bag</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
