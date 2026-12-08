"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Star, Check } from "lucide-react";
import { BLUR_DATA_URL, cn } from "@/lib/utils";
import { useCart } from "@/context/CartContext";
import { useToast } from "@/components/ui/Toast";

export interface ComboItem {
  id: string;
  productId: string;
  name: string;
  slug: string;
  price: number;
  mrp: number;
  savePercent: number;
  image: string;
  size: string;
  rating?: number;
  reviewsCount?: number;
}

const DEFAULT_COMBOS: ComboItem[] = [
  {
    id: "combo-complete-ritual",
    productId: "cmwt2p1li0001zb528oxqmvka",
    name: "THE GLOW ESSENTIALS KIT (4-STEP RITUAL + FREE POUCH)",
    slug: "the-complete-ozelis-ritual-box",
    price: 2499,
    mrp: 3946,
    savePercent: 37,
    image: "/images/products/combo-festive-glow-kit.webp",
    size: "4 Full-Sized Essentials",
    rating: 5,
    reviewsCount: 412,
  },
  {
    id: "combo-set-of-2",
    productId: "combo-deep-hydration-duo",
    name: "SET OF 2 OZELIS KOREAN SKINCARE GLOW COMBO",
    slug: "pdrn-multi-peptide-glass-skin-serum",
    price: 699,
    mrp: 999,
    savePercent: 30,
    image: "/images/products/combo-set-of-2.webp",
    size: "2-Step Ritual",
    rating: 5,
    reviewsCount: 164,
  },
  {
    id: "combo-barrier-defense",
    productId: "combo-barrier-repair-trio",
    name: "3-STEP BARRIER & GLASS SKIN TRIO (WASH + SERUM + MOISTURIZER)",
    slug: "rice-ferment-ceramide-cloud-moisturizer",
    price: 1799,
    mrp: 2197,
    savePercent: 18,
    image: "/images/products/combo-3-step-glow.webp",
    size: "3-Step Ritual",
    rating: 5,
    reviewsCount: 128,
  },
  {
    id: "combo-3in1-mini-kit",
    productId: "combo-3in1-mini-kit",
    name: "3 IN 1 MINI GLOW SKINCARE KIT",
    slug: "the-complete-ozelis-ritual-box",
    price: 899,
    mrp: 1199,
    savePercent: 25,
    image: "/images/products/combo-3in1-mini-kit.webp",
    size: "3-Piece Travel Kit",
    rating: 5,
    reviewsCount: 196,
  },
];

export function ComboCollection({
  combos,
  heading,
}: {
  combos?: ComboItem[];
  heading?: string;
} = {}) {
  const displayCombos = combos && combos.length > 0 ? combos : DEFAULT_COMBOS;
  const { addItem } = useCart();
  const { success } = useToast();
  const [addedId, setAddedId] = useState<string | null>(null);

  const handleAddToCart = (combo: ComboItem) => {
    addItem({
      id: combo.id,
      productId: combo.productId,
      name: combo.name,
      slug: combo.slug,
      price: combo.price,
      mrp: combo.mrp,
      image: combo.image,
      size: combo.size,
      quantity: 1,
    });
    setAddedId(combo.id);
    setTimeout(() => setAddedId(null), 1800);
    success(`Added ${combo.name} to your bag`);
  };

  return (
    <section
      className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6 sm:space-y-8"
      aria-label="Combo Collection"
    >
      {/* Section Header matching Our Products */}
      <div className="text-center">
        <h2 className="font-heading text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-ink uppercase">
          {heading || "COMBO COLLECTION"}
        </h2>
      </div>

      {/* 4-Column Combo Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5 sm:gap-5 md:gap-6">
        {displayCombos.map((combo) => {
          const isAdded = addedId === combo.id;
          return (
            <div key={combo.id} className="group flex flex-col">
              {/* Square Image Container with Top-Left SAVE Badge */}
              <Link
                href={`/products/${combo.slug}`}
                prefetch={true}
                className="relative aspect-square w-full overflow-hidden rounded-xl bg-[#FAF8F5] border border-line/60 block"
              >
                <Image
                  src={combo.image}
                  alt={combo.name}
                  fill
                  loading="lazy"
                  quality={75}
                  placeholder="blur"
                  blurDataURL={BLUR_DATA_URL}
                  sizes="(max-width: 640px) 50vw, 25vw"
                  className="object-cover object-center transition-transform duration-500 group-hover:scale-105"
                />
                <span className="absolute top-2.5 left-2.5 z-10 rounded bg-black px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                  SAVE {combo.savePercent}%
                </span>
              </Link>

              {/* Details */}
              <div className="pt-3 flex-1 flex flex-col justify-between gap-2.5">
                <div className="space-y-1">
                  <Link
                    href={`/products/${combo.slug}`}
                    prefetch={true}
                    className="block font-heading text-xs sm:text-sm font-bold text-ink hover:text-gold-dark transition-colors line-clamp-2 min-h-[36px] leading-snug"
                  >
                    {combo.name}
                  </Link>

                  {combo.rating && (
                    <div className="flex items-center gap-1 text-[11px] text-ink">
                      <div className="flex items-center">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className="h-3 w-3 fill-ink text-ink"
                          />
                        ))}
                      </div>
                      <span className="text-muted text-[11px] tabular-nums">
                        ({combo.reviewsCount})
                      </span>
                    </div>
                  )}

                  <div className="flex flex-wrap items-baseline gap-1.5 text-xs tabular-nums pt-0.5">
                    <span className="font-bold text-ink">
                      Rs. {combo.price.toLocaleString("en-IN")}.00
                    </span>
                    <span className="text-[11px] text-muted line-through">
                      Rs. {combo.mrp.toLocaleString("en-IN")}.00
                    </span>
                    <span className="text-[11px] font-semibold text-emerald-700">
                      | {combo.savePercent}% Off
                    </span>
                  </div>
                </div>

                {/* Solid Black ADD TO CART Button */}
                <button
                  type="button"
                  onClick={() => handleAddToCart(combo)}
                  className={cn(
                    "w-full rounded-md py-2.5 text-[11px] sm:text-xs font-bold uppercase tracking-wider transition-all active:scale-95 cursor-pointer flex items-center justify-center gap-1.5",
                    isAdded
                      ? "bg-moss text-white"
                      : "bg-black text-white hover:bg-moss"
                  )}
                >
                  {isAdded ? (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      <span>ADDED</span>
                    </>
                  ) : (
                    <span>ADD TO CART</span>
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Centered VIEW ALL Button */}
      <div className="flex justify-center pt-1">
        <Link
          href="/products"
          prefetch={true}
          className="inline-flex items-center justify-center bg-black text-white px-8 py-2.5 text-xs font-bold uppercase tracking-widest hover:bg-moss transition-colors"
        >
          VIEW ALL
        </Link>
      </div>
    </section>
  );
}

