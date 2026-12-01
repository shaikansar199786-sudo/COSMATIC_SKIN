"use client";

import React from "react";
import { cn, formatPrice } from "@/lib/utils";
import type { PincodeInfo } from "./types";

interface ShippingStepProps {
  shippingFee: number;
  pincodeInfo: PincodeInfo | null;
  isExpanded: boolean;
  onToggle: () => void;
}

export function ShippingStep({
  shippingFee,
  pincodeInfo,
}: ShippingStepProps) {
  const daysText = pincodeInfo?.days || "3–5 business days";

  return (
    <section
      aria-labelledby="checkout-step-shipping"
      className="rounded-xl border border-[#E5EAE7] bg-white p-5 sm:p-6"
    >
      <div className="flex items-center gap-3 mb-4">
        <span
          className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#E7EFE9] text-[#162B1F] text-xs font-semibold"
          aria-hidden="true"
        >
          2
        </span>
        <h2
          id="checkout-step-shipping"
          className="text-base font-semibold text-ink"
        >
          Delivery method
        </h2>
      </div>

      <div className="space-y-2.5">
        <div
          className={cn(
            "rounded-xl border border-[#2E6F40] bg-[#FAFDFB] p-4 flex items-center justify-between gap-3"
          )}
        >
          <div className="flex items-center gap-3">
            <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-2 border-[#2E6F40]">
              <span className="h-2 w-2 rounded-full bg-[#2E6F40]" />
            </span>
            <div>
              <p className="text-xs sm:text-sm font-semibold text-ink">
                Standard delivery
              </p>
              <p className="text-[11px] text-muted mt-0.5">
                Arrives in {daysText}
                {pincodeInfo?.deliveryDate ? ` (Est. ${pincodeInfo.deliveryDate})` : ""}
              </p>
            </div>
          </div>

          <span className="text-xs sm:text-sm font-semibold text-ink tabular-nums shrink-0">
            {shippingFee === 0 ? "Free" : formatPrice(shippingFee)}
          </span>
        </div>
      </div>
    </section>
  );
}
