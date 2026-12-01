"use client";

import React from "react";
import { Truck, CheckCircle2 } from "lucide-react";
import { cn, formatPrice } from "@/lib/utils";

interface FreeShippingBarProps {
  subtotal: number;
  threshold?: number;
}

export function FreeShippingBar({ subtotal, threshold = 499 }: FreeShippingBarProps) {
  const remaining = Math.max(0, threshold - subtotal);
  const unlocked = remaining === 0;
  const progress = Math.min(100, Math.round((subtotal / threshold) * 100));

  return (
    <div
      className={cn(
        "rounded-[12px] border px-4 py-3 transition-colors duration-200 shadow-soft",
        unlocked
          ? "bg-emerald-50/90 border-emerald-200 text-emerald-900"
          : "bg-[#FFF8E7] border-[#C9A24B]/40 text-[#0F2A1D]"
      )}
      role="status"
      aria-live="polite"
    >
      <div className="flex items-center justify-between gap-3 text-xs sm:text-sm font-medium mb-2">
        <div className="flex items-center gap-2">
          {unlocked ? (
            <CheckCircle2 className="h-4 w-4 text-emerald-700 shrink-0" aria-hidden="true" />
          ) : (
            <Truck className="h-4 w-4 text-[#C9A24B] shrink-0" aria-hidden="true" />
          )}
          <span>
            {unlocked ? (
              <strong className="font-semibold">You unlocked FREE shipping</strong>
            ) : (
              <>
                Add <strong className="font-bold tabular-nums">{formatPrice(remaining)}</strong> more for{" "}
                <strong className="font-semibold">FREE shipping</strong>
              </>
            )}
          </span>
        </div>
        <span className="text-[11px] font-bold tabular-nums shrink-0 opacity-80">
          {progress}%
        </span>
      </div>

      <div className="h-1.5 w-full rounded-full bg-white/80 overflow-hidden border border-black/5">
        <div
          className={cn(
            "h-full rounded-full transition-all duration-300",
            unlocked ? "bg-emerald-600" : "bg-[#C9A24B]"
          )}
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
}

