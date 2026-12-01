"use client";

import React from "react";

interface SizeSelectorWithChartProps {
  sizes: string[];
  selectedSize: string;
  onSelectSize: (size: string) => void;
}

export function SizeSelectorWithChart({
  sizes,
  selectedSize,
  onSelectSize,
}: SizeSelectorWithChartProps) {
  if (!sizes || sizes.length === 0) return null;

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-muted">
          Select Volume / Size
        </span>
        <span className="text-[11px] font-medium text-moss">
          Full Retail Size
        </span>
      </div>

      <div className="flex flex-wrap gap-2.5">
        {sizes.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => onSelectSize(s)}
            className={`flex min-h-[44px] min-w-16 items-center justify-center rounded-xl border px-4 text-xs font-bold transition-all active:scale-95 ${
              selectedSize === s
                ? "border-moss bg-moss text-white shadow-xs"
                : "border-line bg-surface text-ink hover:border-moss"
            }`}
          >
            {s}
          </button>
        ))}
      </div>
    </div>
  );
}
