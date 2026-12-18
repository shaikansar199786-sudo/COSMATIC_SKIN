"use client";

import React from "react";
import { Lock, Gift } from "lucide-react";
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
    eligibleSubtotal,
    bundleDiscount,
    giftCount,
    giftLabel,
  } = evaluation;

  // Show only unreached (locked) milestones; hide/disable already-reached ones
  const remainingTiers = tiers.filter(
    (tier) =>
      !(eligibleQty >= tier.minQty && eligibleSubtotal >= (tier.minCartValue || 0))
  );

  // Smooth progress toward the next unreached milestone
  const remainingProgress = (() => {
    if (remainingTiers.length === 0) return 100;
    if (!nextTier) return 0;
    const firstLockCenter = (0.5 / remainingTiers.length) * 100;
    const targetValue = nextTier.minCartValue || 0;
    const frac =
      targetValue > 0
        ? Math.min(0.9, Math.max(0, eligibleSubtotal / targetValue))
        : Math.min(0.9, Math.max(0, eligibleQty / Math.max(1, nextTier.minQty)));
    return Math.round(firstLockCenter * frac);
  })();

  return (
    <div className="rounded-xl border border-gold/40 bg-gold-surface/50 px-2.5 py-2 space-y-1.5">
      {/* Top callout message */}
      <div className="rounded-md bg-white/85 border border-gold/25 px-2 py-0.5 text-center">
        {nextTier ? (
          <p className="text-[10px] font-semibold text-moss leading-snug">
            {itemsNeeded > 0 && valueNeeded > 0 ? (
              <>
                Add <span className="font-bold">{itemsNeeded}</span> more (₹{valueNeeded}+) to avail{" "}
              </>
            ) : valueNeeded > 0 ? (
              <>
                Add <span className="font-bold">₹{valueNeeded}</span> more to avail{" "}
              </>
            ) : (
              <>
                Add <span className="font-bold">{itemsNeeded}</span> more to avail{" "}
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

      {/* Progress track showing only remaining (unreached) milestone locks */}
      {remainingTiers.length > 0 && (
        <div className="relative pt-1 pb-1">
          <div className="relative w-full h-1.5 rounded-full bg-line overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-moss via-gold-dark to-gold transition-all duration-500"
              style={{ width: `${remainingProgress}%` }}
            />
          </div>

          <div
            className="relative -mt-4 grid gap-1"
            style={{ gridTemplateColumns: `repeat(${remainingTiers.length}, minmax(0, 1fr))` }}
          >
            {remainingTiers.map((tier) => (
              <div key={tier.id} className="flex flex-col items-center text-center">
                <div className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-gold/70 bg-white text-gold-dark transition-all duration-300 shadow-xs">
                  <Lock className="h-3.5 w-3.5" />
                </div>
                <span className="mt-1.5 text-[10px] leading-tight font-semibold text-ink/80">
                  {formatCartTierLabel(tier)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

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

