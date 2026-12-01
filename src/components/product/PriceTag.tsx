import React from "react";
import { formatPrice } from "@/lib/utils";

interface PriceTagProps {
  price: number;
  comparePrice?: number | null;
  className?: string;
}

export function PriceTag({ price, comparePrice, className = "" }: PriceTagProps) {
  const discountPercent =
    comparePrice && comparePrice > price
      ? Math.round(((comparePrice - price) / comparePrice) * 100)
      : null;

  return (
    <div className={`flex items-baseline gap-1.5 ${className}`}>
      <span className="text-sm font-semibold text-ink">{formatPrice(price)}</span>
      {comparePrice && comparePrice > price && (
        <>
          <span className="text-xs text-muted line-through">
            {formatPrice(comparePrice)}
          </span>
          {discountPercent && (
            <span className="text-xs font-medium text-brand">
              ({discountPercent}% OFF)
            </span>
          )}
        </>
      )}
    </div>
  );
}

