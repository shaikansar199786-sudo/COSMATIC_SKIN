"use client";

import React, { useState } from "react";
import { SlidersHorizontal } from "lucide-react";
import { ProductCard } from "@/components/product/ProductCard";
import { FilterBottomSheet } from "./FilterBottomSheet";
import { ActiveFilterChips } from "./ActiveFilterChips";
import { Button } from "@/components/ui/Button";

interface ListingClientViewProps {
  products: any[];
  totalCount: number;
  categories: { id: string; name: string; slug: string }[];
}

export function ListingClientView({
  products,
  totalCount,
  categories,
}: ListingClientViewProps) {
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  return (
    <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
      {/* Header & Filter Action Bar */}
      <div className="flex items-center justify-between border-b border-line pb-4">
        <div>
          <h1 className="font-heading text-2xl sm:text-3xl font-bold text-ink">
            All Collections
          </h1>
          <p className="text-xs text-muted mt-0.5 tabular-nums">
            Showing {products.length} of {totalCount} items
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={() => setIsFilterOpen(true)}
          className="flex items-center gap-2 shadow-xs"
        >
          <SlidersHorizontal className="h-4 w-4" />
          <span>Sort & Filter</span>
        </Button>
      </div>

      {/* Active filter chips */}
      <ActiveFilterChips />

      {/* Product Grid: 2 columns on mobile (360-430px), 3 on md, 4 on lg */}
      {products.length === 0 ? (
        <div className="py-20 text-center">
          <p className="font-heading text-lg font-semibold text-ink">
            No products match your criteria.
          </p>
          <p className="text-xs text-muted mt-1">
            Try resetting your filters or browsing all collections.
          </p>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
          {products.map((p) => {
            const variant = p.variants[0] || { price: 1499, mrp: 2199, stock: p.stock ?? 10 };
            const currentStock = variant.stock !== undefined ? variant.stock : (p.stock ?? 10);
            return (
              <ProductCard
                key={p.id}
                id={p.id}
                name={p.name}
                slug={p.slug}
                price={variant.price}
                comparePrice={variant.mrp}
                image={p.images[0]?.url}
                categoryName={p.category?.name}
                size={p.size || variant.size}
                rating={p.rating || 0}
                reviewsCount={p.reviewsCount || 0}
                stock={currentStock}
                isSoldOut={currentStock <= 0}
              />
            );
          })}
        </div>
      )}

      {/* Bottom Sheet Filter Modal */}
      <FilterBottomSheet
        isOpen={isFilterOpen}
        onClose={() => setIsFilterOpen(false)}
        categories={categories}
      />
    </div>
  );
}

