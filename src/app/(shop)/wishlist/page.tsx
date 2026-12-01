import React from "react";
import { ProductGrid } from "@/components/product";

export default function WishlistPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
      <div className="mb-4">
        <h1 className="text-xl font-bold text-ink sm:text-2xl">My Wishlist</h1>
        <p className="text-xs text-muted">Saved items you love</p>
      </div>

      <ProductGrid />
    </div>
  );
}

