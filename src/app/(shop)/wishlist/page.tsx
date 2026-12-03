// Allowed APIs: /api/bootstrap, /api/wishlist, /api/cart
"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { Heart, ArrowRight } from "lucide-react";
import { ProductGrid, ProductCard } from "@/components/product";
import { useWishlist } from "@/context/WishlistContext";

export default function WishlistPage() {
  const { wishlistItems, isLoading, loadWishlistItems } = useWishlist();

  useEffect(() => {
    loadWishlistItems();
  }, [loadWishlistItems]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-ink sm:text-2xl">My Wishlist</h1>
          <p className="text-xs text-muted">
            {wishlistItems.length > 0
              ? `${wishlistItems.length} saved ${wishlistItems.length === 1 ? "item" : "items"}`
              : "Saved items you love"}
          </p>
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div
              key={idx}
              className="aspect-[4/5] animate-pulse rounded-xl border border-line bg-[#F7F5F3]"
            />
          ))}
        </div>
      ) : wishlistItems.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-line bg-[#F7F5F3]/50 px-6 py-16 text-center">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-white border border-line shadow-xs">
            <Heart className="h-6 w-6 text-muted" />
          </div>
          <h2 className="text-base font-semibold text-ink">No saved items yet</h2>
          <p className="mt-1 max-w-sm text-xs text-muted">
            Tap the heart icon on any product you love to save it here for later.
          </p>
          <Link
            href="/products"
            className="mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-full bg-ink px-6 py-2.5 text-xs font-semibold text-white transition-opacity hover:opacity-90"
          >
            Browse Products
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      ) : (
        <ProductGrid>
          {wishlistItems.map((product) => (
            <ProductCard
              key={product.id}
              id={product.id}
              name={product.name}
              slug={product.slug}
              price={product.price}
              comparePrice={product.comparePrice}
              image={product.image}
              categoryName={product.categoryName}
              badge={product.badge}
              featured={product.featured}
              size={product.size}
              keyActives={product.keyActives}
              step={product.step}
              rating={product.rating}
              reviewsCount={product.reviewsCount}
              stock={product.stock}
              isSoldOut={product.isSoldOut}
            />
          ))}
        </ProductGrid>
      )}
    </div>
  );
}
