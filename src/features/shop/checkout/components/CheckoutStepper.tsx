"use client";

import React from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

interface CheckoutStepperProps {
  currentStep: "bag" | "details" | "payment" | "done";
}

export function CheckoutStepper({ currentStep }: CheckoutStepperProps) {
  const isCheckoutActive = currentStep === "details" || currentStep === "payment";
  const isDone = currentStep === "done";

  return (
    <nav
      aria-label="Checkout progress"
      className="rounded-xl border border-[#E5EAE7] bg-[#F6F8F7] px-5 py-3 mb-6"
    >
      <ol className="flex items-center justify-between gap-3 text-xs">
        {/* Step 1: Shopping bag */}
        <li className="flex items-center gap-1.5 font-medium text-[#2E6F40] shrink-0">
          <Check className="h-3.5 w-3.5 stroke-[2.5]" aria-hidden="true" />
          <span>Shopping bag</span>
        </li>

        <li aria-hidden="true" className="h-[1px] flex-1 bg-[#DCE3DF]" />

        {/* Step 2: Checkout */}
        <li
          className={cn(
            "flex items-center gap-1.5 shrink-0",
            isDone
              ? "font-medium text-[#2E6F40]"
              : isCheckoutActive
                ? "font-semibold text-ink"
                : "text-muted"
          )}
          aria-current={isCheckoutActive ? "step" : undefined}
        >
          {isDone ? (
            <Check className="h-3.5 w-3.5 stroke-[2.5]" aria-hidden="true" />
          ) : (
            <span className="tabular-nums">02</span>
          )}
          <span>Checkout</span>
        </li>

        <li aria-hidden="true" className="h-[1px] flex-1 bg-[#DCE3DF]" />

        {/* Step 3: Confirmation */}
        <li
          className={cn(
            "flex items-center gap-1.5 shrink-0",
            isDone ? "font-semibold text-ink" : "text-muted"
          )}
          aria-current={isDone ? "step" : undefined}
        >
          <span className="tabular-nums">03</span>
          <span>Confirmation</span>
        </li>
      </ol>
    </nav>
  );
}
