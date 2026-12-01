"use client";

import React, { useState } from "react";
import { ChevronDown, Lock, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { cn, formatPrice } from "@/lib/utils";
import type { PaymentMode } from "./types";

interface MobileSummaryBarProps {
  finalTotal: number;
  itemCount: number;
  paymentMode: PaymentMode;
  isSubmitting: boolean;
  hasOutOfStock: boolean;
  onPlaceOrder: () => void;
  children: React.ReactNode;
}

export function MobileSummaryBar({
  finalTotal,
  itemCount,
  paymentMode,
  isSubmitting,
  hasOutOfStock,
  onPlaceOrder,
  children,
}: MobileSummaryBarProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      {/* Top Collapsible Summary Bar (Mobile & Tablet) */}
      <div className="lg:hidden mb-4">
        <button
          type="button"
          onClick={() => setIsOpen((v) => !v)}
          aria-expanded={isOpen}
          className="w-full min-h-[50px] rounded-[12px] border border-[#E8E8E8] bg-white px-4 py-3 flex items-center justify-between gap-3 shadow-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A24B]"
        >
          <span className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#0F2A1D]">
            <ShoppingBag className="h-4 w-4 text-[#C9A24B]" aria-hidden="true" />
            <span>
              {isOpen ? "Hide" : "Show"} order summary ({itemCount}{" "}
              {itemCount === 1 ? "item" : "items"})
            </span>
            <ChevronDown
              className={cn(
                "h-4 w-4 text-[#667266] transition-transform duration-200",
                isOpen && "rotate-180"
              )}
              aria-hidden="true"
            />
          </span>
          <span className="text-sm font-bold text-[#0F2A1D] tabular-nums">
            {formatPrice(finalTotal)}
          </span>
        </button>

        {isOpen && <div className="mt-3">{children}</div>}
      </div>

      {/* Sticky Bottom Bar (Mobile & Tablet) */}
      <div className="fixed bottom-0 left-0 right-0 z-40 lg:hidden border-t border-[#E8E8E8] bg-white/95 backdrop-blur-md px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-[0_-4px_20px_rgba(15,42,29,0.08)]">
        <div className="mx-auto max-w-xl flex items-center justify-between gap-4">
          <div className="min-w-0">
            <span className="block text-[11px] font-medium text-[#667266]">
              Grand Total
            </span>
            <span className="![font-family:var(--font-cormorant),Georgia,serif] text-xl font-bold text-[#0F2A1D] tabular-nums">
              {formatPrice(finalTotal)}
            </span>
          </div>

          <Button
            type="button"
            onClick={onPlaceOrder}
            disabled={isSubmitting || hasOutOfStock}
            isLoading={isSubmitting}
            className="min-h-[48px] px-6 rounded-[12px] bg-[#C9A24B] hover:bg-[#B38734] text-[#0F2A1D] font-bold text-xs sm:text-sm tracking-wide shadow-gold shrink-0"
          >
            <Lock className="h-3.5 w-3.5 mr-1.5 shrink-0" aria-hidden="true" />
            <span>{paymentMode === "PREPAID" ? "Pay Securely" : "Place Order"}</span>
          </Button>
        </div>
      </div>
    </>
  );
}

