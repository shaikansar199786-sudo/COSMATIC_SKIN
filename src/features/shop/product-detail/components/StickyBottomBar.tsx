"use client";

import React from "react";
import { ShoppingBag, Heart } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";

interface StickyBottomBarProps {
  onAddToCart: () => void;
  onToggleWishlist?: () => void;
  isWishlisted?: boolean;
  price: number;
  isSoldOut?: boolean;
}

export function StickyBottomBar({
  onAddToCart,
  onToggleWishlist,
  isWishlisted = false,
  price,
  isSoldOut,
}: StickyBottomBarProps) {
  const { success } = useToast();

  const handleWishlist = () => {
    if (onToggleWishlist) {
      onToggleWishlist();
      return;
    }
    success("Saved to your wishlist");
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 flex items-center justify-between border-t border-line bg-surface/95 backdrop-blur-md px-4 py-3 shadow-float md:hidden">
      <div>
        <p className="text-[10px] text-muted uppercase font-bold tracking-wider">Total Price</p>
        <p className="font-semibold text-base text-ink tabular-nums">₹{price}</p>
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={handleWishlist}
          className="flex h-12 w-12 items-center justify-center rounded-full border border-line bg-canvas text-ink hover:text-sale active:scale-95 transition-all"
          aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
        >
          <Heart className={`h-5 w-5 ${isWishlisted ? "fill-sale text-sale" : ""}`} />
        </button>

        <Button
          onClick={onAddToCart}
          disabled={isSoldOut}
          className={isSoldOut ? "h-12 px-6 shadow-md opacity-70 cursor-not-allowed bg-muted text-white" : "h-12 px-6 shadow-md"}
          size="md"
        >
          <ShoppingBag className="h-4 w-4 mr-2" />
          {isSoldOut ? "Sold Out" : "Add to Bag"}
        </Button>
      </div>
    </div>
  );
}

