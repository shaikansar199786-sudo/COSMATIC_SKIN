import React from "react";
import { formatPrice } from "@/lib/utils";
import { cn } from "@/lib/utils";

interface PriceTagProps {
  price: number;
  comparePrice?: number | null;
  className?: string;
  size?: "sm" | "md" | "lg";
}

export function PriceTag({ price, comparePrice, className, size = "md" }: PriceTagProps) {
  const discountPercent =
    comparePrice && comparePrice > price
      ? Math.round(((comparePrice - price) / comparePrice) * 100)
      : null;

  const fontSizes = {
    sm: "text-xs",
    md: "text-sm",
    lg: "text-lg md:text-xl font-semibold",
  };

  return (
    <div className={cn("flex flex-wrap items-baseline gap-1.5 tabular-nums", className)}>
      <span className={cn("font-semibold text-ink", fontSizes[size])}>
        {formatPrice(price)}
      </span>
      {comparePrice && comparePrice > price && (
        <>
          <span className="text-xs text-muted line-through">
            {formatPrice(comparePrice)}
          </span>
          {discountPercent && (
            <span className="text-xs font-semibold text-sale">
              ({discountPercent}% OFF)
            </span>
          )}
        </>
      )}
    </div>
  );
}

