"use client";

import React, { useEffect, useState } from "react";
import { ProductCard } from "@/components/product/ProductCard";

interface ViewedItem {
  id: string;
  name: string;
  slug: string;
  price: number;
  comparePrice?: number | null;
  image: string;
}

export function RecentlyViewed() {
  const [items, setItems] = useState<ViewedItem[]>([]);

  useEffect(() => {
    try {
      const stored = localStorage.getItem("recently_viewed_products");
      if (stored) {
        setItems(JSON.parse(stored).slice(0, 4));
      }
    } catch (e) {
      // ignore storage error
    }
  }, []);

  if (!items.length) return null;

  return (
    <section>
      <div className="mb-4">
        <h2 className="font-heading text-xl sm:text-2xl font-bold text-ink">
          Recently Viewed
        </h2>
        <p className="text-xs text-muted">Pick up where you left off</p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
        {items.map((item) => (
          <ProductCard
            key={item.id}
            name={item.name}
            slug={item.slug}
            price={item.price}
            comparePrice={item.comparePrice}
            image={item.image}
          />
        ))}
      </div>
    </section>
  );
}

