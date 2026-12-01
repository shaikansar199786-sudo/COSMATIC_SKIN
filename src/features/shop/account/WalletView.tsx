"use client";

import React from "react";
import Link from "next/link";
import { Wallet, Sparkles, Gift, ArrowRight, ShieldCheck } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { formatPrice } from "@/lib/utils";
import { siteConfig } from "@/lib/site";

export function WalletView() {
  const { user } = useAuth();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-heading text-xl sm:text-2xl font-bold text-ink">
          OZELIS Wallet
        </h2>
        <p className="text-xs sm:text-sm text-muted mt-0.5">
          Your store credits, cashback rewards, and refund balance
        </p>
      </div>

      {/* Wallet Balance Card */}
      <div className="rounded-xl bg-[#E7EFE9] text-[#162B1F] p-6 sm:p-7 border border-[#CFE0D4] flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="space-y-2">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-widest text-[#2E6F40]">
            <Wallet className="h-3.5 w-3.5" />
            <span>Available Balance</span>
          </span>
          <p className="text-3xl sm:text-4xl font-semibold text-ink tabular-nums">
            {formatPrice(0)}
          </p>
          <p className="text-xs text-[#4A5550]">
            Account: {user?.phone ? `+91 ${user.phone}` : user?.email}
          </p>
        </div>

        <Link
          href="/products"
          prefetch={true}
          className="inline-flex min-h-[42px] w-fit items-center gap-2 rounded-lg bg-[#162B1F] text-white px-5 py-2.5 text-xs font-medium hover:bg-[#234230] transition-colors"
        >
          <span>Shop &amp; Earn Credits</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {/* Perks & Activity */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="rounded-xl border border-[#E5EAE7] bg-white p-5 space-y-2">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#2E6F40]">
            <Gift className="h-4 w-4" />
            <span>Welcome Offer</span>
          </div>
          <p className="text-sm font-semibold text-ink">
            Extra 10% OFF with code <span className="font-mono text-[#162B1F]">{siteConfig.welcomeCouponCode}</span>
          </p>
          <p className="text-xs text-muted">
            Applicable at checkout on orders above {formatPrice(siteConfig.freeDeliveryThreshold)}.
          </p>
        </div>

        <div className="rounded-xl border border-[#E5EAE7] bg-white p-5 space-y-2">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#162B1F]">
            <Sparkles className="h-4 w-4 text-[#2E6F40]" />
            <span>Prepaid Benefit</span>
          </div>
          <p className="text-sm font-semibold text-ink">
            Instant {siteConfig.prepaidDiscountPercent}% Savings on Online Payments
          </p>
          <p className="text-xs text-muted">
            Pay via UPI, Card, or Netbanking for automatic extra savings.
          </p>
        </div>
      </div>

      <div className="rounded-xl border border-[#E5EAE7] bg-white p-6 text-center space-y-2">
        <ShieldCheck className="h-6 w-6 text-[#2E6F40] mx-auto" />
        <p className="text-sm font-semibold text-ink">No wallet transactions yet</p>
        <p className="text-xs text-muted">
          Store credits and instant refunds will appear here automatically.
        </p>
      </div>
    </div>
  );
}

