"use client";

import React, { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Sheet } from "@/components/ui/Sheet";
import { Button } from "@/components/ui/Button";

interface FilterBottomSheetProps {
  isOpen: boolean;
  onClose: () => void;
  categories: { id: string; name: string; slug: string }[];
}

export function FilterBottomSheet({
  isOpen,
  onClose,
  categories,
}: FilterBottomSheetProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [selectedCategory, setSelectedCategory] = useState(
    searchParams.get("category") || ""
  );
  const [selectedSize, setSelectedSize] = useState(
    searchParams.get("size") || ""
  );
  const [selectedColor, setSelectedColor] = useState(
    searchParams.get("color") || ""
  );
  const [priceRange, setPriceRange] = useState(
    Number(searchParams.get("maxPrice")) || 5000
  );
  const [sortOption, setSortOption] = useState(
    searchParams.get("sort") || "newest"
  );

  const sizes = ["XS", "S", "M", "L", "XL", "30", "32", "34", "One Size"];
  const colors = [
    { name: "Black", class: "bg-black" },
    { name: "White", class: "bg-white border border-line" },
    { name: "Navy", class: "bg-blue-900" },
    { name: "Beige", class: "bg-amber-100" },
    { name: "Olive", class: "bg-emerald-800" },
  ];

  const handleApply = () => {
    const params = new URLSearchParams(searchParams.toString());
    if (selectedCategory) params.set("category", selectedCategory);
    else params.delete("category");

    if (selectedSize) params.set("size", selectedSize);
    else params.delete("size");

    if (selectedColor) params.set("color", selectedColor);
    else params.delete("color");

    if (priceRange < 5000) params.set("maxPrice", String(priceRange));
    else params.delete("maxPrice");

    if (sortOption) params.set("sort", sortOption);

    router.push(`/products?${params.toString()}`);
    onClose();
  };

  const handleReset = () => {
    setSelectedCategory("");
    setSelectedSize("");
    setSelectedColor("");
    setPriceRange(5000);
    setSortOption("newest");
    router.push("/products");
    onClose();
  };

  return (
    <Sheet
      isOpen={isOpen}
      onClose={onClose}
      title="Filter & Sort"
      footer={
        <div className="flex gap-3">
          <Button variant="outline" className="flex-1" onClick={handleReset}>
            Clear All
          </Button>
          <Button variant="primary" className="flex-1" onClick={handleApply}>
            Apply Filters
          </Button>
        </div>
      }
    >
      <div className="space-y-6 pb-4">
        {/* Sort Options */}
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-muted mb-2">
            Sort By
          </h3>
          <div className="grid grid-cols-2 gap-2">
            {[
              { id: "newest", label: "Newest Arrivals" },
              { id: "price_asc", label: "Price: Low to High" },
              { id: "price_desc", label: "Price: High to Low" },
              { id: "name", label: "Name: A to Z" },
            ].map((sort) => (
              <button
                key={sort.id}
                type="button"
                onClick={() => setSortOption(sort.id)}
                className={`flex h-11 items-center justify-center rounded-xl border px-3 text-xs font-medium transition-all ${
                  sortOption === sort.id
                    ? "border-brand bg-brand/10 text-brand font-semibold"
                    : "border-line bg-surface text-ink hover:border-muted"
                }`}
              >
                {sort.label}
              </button>
            ))}
          </div>
        </div>

        {/* Categories */}
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-muted mb-2">
            Categories
          </h3>
          <div className="flex flex-wrap gap-2">
            {categories.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() =>
                  setSelectedCategory(selectedCategory === c.slug ? "" : c.slug)
                }
                className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-all ${
                  selectedCategory === c.slug
                    ? "border-brand bg-brand text-white"
                    : "border-line bg-surface text-ink hover:border-muted"
                }`}
              >
                {c.name}
              </button>
            ))}
          </div>
        </div>

        {/* Price Slider */}
        <div>
          <div className="flex justify-between items-center mb-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-muted">
              Max Price
            </h3>
            <span className="text-xs font-semibold text-brand tabular-nums">
              Up to ₹{priceRange}
            </span>
          </div>
          <input
            type="range"
            min={500}
            max={5000}
            step={250}
            value={priceRange}
            onChange={(e) => setPriceRange(Number(e.target.value))}
            className="w-full accent-brand cursor-pointer"
          />
        </div>

        {/* Size Chips */}
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-muted mb-2">
            Size
          </h3>
          <div className="flex flex-wrap gap-2">
            {sizes.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSelectedSize(selectedSize === s ? "" : s)}
                className={`flex h-10 min-w-10 items-center justify-center rounded-lg border px-2.5 text-xs font-medium transition-all ${
                  selectedSize === s
                    ? "border-brand bg-brand/10 text-brand font-bold"
                    : "border-line bg-surface text-ink hover:border-muted"
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {/* Color Swatches */}
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-muted mb-2">
            Color
          </h3>
          <div className="flex flex-wrap gap-3">
            {colors.map((c) => (
              <button
                key={c.name}
                type="button"
                onClick={() => setSelectedColor(selectedColor === c.name ? "" : c.name)}
                className={`flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium ${
                  selectedColor === c.name
                    ? "border-brand ring-1 ring-brand text-brand"
                    : "border-line text-ink"
                }`}
              >
                <span className={`h-3.5 w-3.5 rounded-full ${c.class}`} />
                <span>{c.name}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </Sheet>
  );
}

