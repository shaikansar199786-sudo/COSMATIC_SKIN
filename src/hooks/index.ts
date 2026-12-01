"use client";

import { useState } from "react";

// Placeholder custom hooks
export function useCart() {
  const [items, setItems] = useState<unknown[]>([]);

  return {
    items,
    itemCount: items.length,
    addItem: (item: unknown) => setItems((prev) => [...prev, item]),
    removeItem: (id: string) => setItems((prev) => prev.filter((_, i) => String(i) !== id)),
    clearCart: () => setItems([]),
  };
}

export function useWishlist() {
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);

  const toggleWishlist = (id: string) => {
    setWishlistIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return {
    wishlistIds,
    isWishlisted: (id: string) => wishlistIds.includes(id),
    toggleWishlist,
  };
}

