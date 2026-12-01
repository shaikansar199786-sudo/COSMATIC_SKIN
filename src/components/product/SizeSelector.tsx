"use client";

import React, { useState } from "react";
import { cn } from "@/lib/utils";

interface SizeSelectorProps {
  sizes?: string[];
  selectedSize?: string;
  onSelectSize?: (size: string) => void;
}

export function SizeSelector({
  sizes = ["S", "M", "L", "XL"],
  selectedSize,
  onSelectSize,
}: SizeSelectorProps) {
  const [selected, setSelected] = useState(selectedSize || sizes[0]);

  const handleSelect = (size: string) => {
    setSelected(size);
    onSelectSize?.(size);
  };

  return (
    <div className="flex flex-wrap gap-2">
      {sizes.map((size) => (
        <button
          key={size}
          type="button"
          onClick={() => handleSelect(size)}
          className={cn(
            "flex h-10 min-w-10 items-center justify-center rounded-md border px-3 text-xs font-medium transition-colors",
            selected === size
              ? "border-brand bg-brand/5 text-brand"
              : "border-line bg-surface text-ink hover:border-muted"
          )}
        >
          {size}
        </button>
      ))}
    </div>
  );
}

