"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Banknote, Building2, CreditCard, Smartphone } from "lucide-react";
import { cn, formatPrice } from "@/lib/utils";
import type { OnlineProvider, PaymentMode } from "./types";

interface PaymentStepProps {
  paymentMode: PaymentMode;
  onlineProvider: OnlineProvider;
  onSelectPayment: (mode: PaymentMode, provider?: OnlineProvider) => void;
  onlineSavingsAmount: number;
  prepaidDiscountPercent?: number;
  codFeeAmount?: number;
  isExpanded: boolean;
  onToggle: () => void;
}

export function PaymentStep({
  paymentMode,
  onlineProvider,
  onSelectPayment,
  onlineSavingsAmount,
  prepaidDiscountPercent = 10,
  codFeeAmount = 40,
}: PaymentStepProps) {
  const [sameBillingAddress, setSameBillingAddress] = useState(true);

  const options: Array<{
    id: string;
    mode: PaymentMode;
    provider?: OnlineProvider;
    title: string;
    subtitle: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: string;
  }> = [
    {
      id: "upi",
      mode: "PREPAID",
      provider: "UPI",
      title: "UPI (GPay, PhonePe, Paytm)",
      subtitle:
        prepaidDiscountPercent > 0
          ? `Instant payment • Extra ${prepaidDiscountPercent}% prepaid discount applied`
          : "Instant payment • Zero additional fee",
      icon: Smartphone,
      badge: prepaidDiscountPercent > 0 ? `${prepaidDiscountPercent}% OFF` : undefined,
    },
    {
      id: "card",
      mode: "PREPAID",
      provider: "CARD",
      title: "Credit / Debit Card",
      subtitle: "Visa, Mastercard, RuPay • 256-bit encrypted",
      icon: CreditCard,
      badge: prepaidDiscountPercent > 0 ? `${prepaidDiscountPercent}% OFF` : undefined,
    },
    {
      id: "netbanking",
      mode: "PREPAID",
      provider: "NETBANKING",
      title: "Netbanking & Wallets",
      subtitle: "HDFC, ICICI, SBI, Axis, Kotak & wallets",
      icon: Building2,
      badge: prepaidDiscountPercent > 0 ? `${prepaidDiscountPercent}% OFF` : undefined,
    },
    {
      id: "cod",
      mode: "COD",
      title: "Cash on Delivery",
      subtitle:
        onlineSavingsAmount > 0
          ? `Pay online instead to save ${formatPrice(onlineSavingsAmount)}`
          : "Pay with cash or UPI at your doorstep",
      icon: Banknote,
      badge: codFeeAmount > 0 ? `+₹${codFeeAmount} fee` : undefined,
    },
  ];

  return (
    <section
      aria-labelledby="checkout-step-payment"
      className="rounded-xl border border-[#E5EAE7] bg-white p-5 sm:p-6"
    >
      <div className="flex items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-3">
          <span
            className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#E7EFE9] text-[#162B1F] text-xs font-semibold"
            aria-hidden="true"
          >
            2
          </span>
          <h2
            id="checkout-step-payment"
            className="text-base font-semibold text-ink"
          >
            Payment method
          </h2>
        </div>

        <Link
          href="/account/wallet"
          className="text-xs font-medium text-[#2E6F40] hover:underline"
        >
          Wallet &amp; perks
        </Link>
      </div>

      <div className="space-y-2.5" role="radiogroup" aria-label="Payment method">
        {options.map((opt) => {
          const Icon = opt.icon;
          const isSelected =
            opt.mode === "COD"
              ? paymentMode === "COD"
              : paymentMode === "PREPAID" && onlineProvider === opt.provider;

          return (
            <button
              key={opt.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => onSelectPayment(opt.mode, opt.provider)}
              className={cn(
                "w-full text-left rounded-xl border p-4 transition-colors flex items-center justify-between gap-3",
                isSelected
                  ? "border-[#2E6F40] bg-[#FAFDFB]"
                  : "border-[#E5EAE7] bg-white hover:border-[#B9CCC0]"
              )}
            >
              <div className="flex items-center gap-3 min-w-0">
                <span
                  className={cn(
                    "flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-2",
                    isSelected ? "border-[#2E6F40]" : "border-[#C4CEC8]"
                  )}
                >
                  {isSelected && (
                    <span className="h-2 w-2 rounded-full bg-[#2E6F40]" />
                  )}
                </span>
                <Icon className="h-4 w-4 text-[#4A5550] shrink-0" aria-hidden="true" />
                <div className="min-w-0">
                  <p className="text-xs sm:text-sm font-semibold text-ink">
                    {opt.title}
                  </p>
                  <p className="text-[11px] text-muted mt-0.5 truncate">
                    {opt.subtitle}
                  </p>
                </div>
              </div>

              {opt.badge && (
                <span
                  className={cn(
                    "shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-semibold",
                    opt.mode === "PREPAID"
                      ? "bg-[#E7EFE9] text-[#2E6F40]"
                      : "bg-gray-100 text-[#4A5550]"
                  )}
                >
                  {opt.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Billing address checkbox */}
      <label className="mt-4 pt-3 border-t border-[#EEF2EF] flex items-center gap-2.5 cursor-pointer select-none">
        <input
          type="checkbox"
          checked={sameBillingAddress}
          onChange={(e) => setSameBillingAddress(e.target.checked)}
          className="h-4 w-4 rounded border-[#DCE3DF] text-[#2E6F40] focus:ring-[#2E6F40]"
        />
        <span className="text-xs text-ink">
          Billing address is the same as delivery address
        </span>
      </label>
    </section>
  );
}
