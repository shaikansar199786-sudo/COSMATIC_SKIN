"use client";

import React from "react";
import { Lock, Unlock, Gift } from "lucide-react";
import { formatCartTierLabel, type CartBundleEvaluation } from "@/lib/pricing";

export function CartTierProgress({
  evaluation,
  itemCount,
}: {
  evaluation: CartBundleEvaluation;
  itemCount: number;
}) {
  if (!evaluation.active || evaluation.tiers.length === 0) return null;

  const {
    tiers,
    unlockedTier,
    nextTier,
    itemsNeeded,
    valueNeeded,
    eligibleQty,
    bundleDiscount,
    giftCount,
    giftLabel,
    progressPercent,
  } = evaluation;

  return (
    <div className="rounded-xl border border-gold/40 bg-gold-surface/50 px-2.5 py-2 space-y-1.5">
      {/* Top callout message */}
      <div className="rounded-md bg-white/85 border border-gold/25 px-2 py-0.5 text-center">
        {nextTier ? (
          <p className="text-[10px] font-semibold text-moss leading-snug">
            {itemsNeeded > 0 ? (
              <>
                Add <span className="font-bold">{itemsNeeded}</span> more
                {valueNeeded > 0 ? ` (₹${valueNeeded}+)` : ""} to avail{" "}
              </>
            ) : (
              <>
                Add <span className="font-bold">₹{valueNeeded}</span> more to avail{" "}
              </>
            )}
            <span className="font-bold text-gold-dark">{formatCartTierLabel(nextTier)}</span>
          </p>
        ) : unlockedTier ? (
          <p className="text-[10px] font-semibold text-moss leading-snug">
            Unlocked: <span className="font-bold">{formatCartTierLabel(unlockedTier)}</span>
            {bundleDiscount > 0 ? (
              <span className="text-gold-dark font-bold"> · Save ₹{bundleDiscount}</span>
            ) : null}
          </p>
        ) : null}
      </div>

      {/* Progress track with milestone locks */}
      <div className="relative pt-1 pb-1">
        <div className="relative w-full h-1.5 rounded-full bg-line overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-moss via-gold-dark to-gold transition-all duration-500"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        <div
          className="relative -mt-4 grid gap-1"
          style={{ gridTemplateColumns: `repeat(${tiers.length}, minmax(0, 1fr))` }}
        >
          {tiers.map((tier) => {
            const isUnlocked =
              eligibleQty >= tier.minQty &&
              evaluation.eligibleSubtotal >= (tier.minCartValue || 0);
            return (
              <div key={tier.id} className="flex flex-col items-center text-center">
                <div
                  className={`flex h-7 w-7 items-center justify-center rounded-full border-2 transition-all duration-300 shadow-xs ${
                    isUnlocked
                      ? "border-moss bg-moss text-gold-light scale-105"
                      : "border-gold/70 bg-white text-gold-dark"
                  }`}
                >
                  {isUnlocked ? (
                    <Unlock className="h-3.5 w-3.5" />
                  ) : (
                    <Lock className="h-3.5 w-3.5" />
                  )}
                </div>
                <span
                  className={`mt-1.5 text-[10px] leading-tight font-semibold ${
                    isUnlocked ? "text-moss font-bold" : "text-ink/80"
                  }`}
                >
                  {formatCartTierLabel(tier)}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {giftCount > 0 && (
        <div className="flex items-center justify-center gap-1.5 rounded-lg bg-moss/10 px-2.5 py-1 text-[11px] font-semibold text-moss">
          <Gift className="h-3.5 w-3.5 text-gold-dark shrink-0" />
          <span>
            {giftLabel || `${giftCount} Free ${giftCount === 1 ? "Gift" : "Gifts"} unlocked with your order!`}
          </span>
        </div>
      )}
    </div>
  );
}

