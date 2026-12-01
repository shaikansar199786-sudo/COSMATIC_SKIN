import React from "react";
import { Tag } from "lucide-react";

interface OffersCardProps {
  coupons: { code: string; discountValue: number; discountType: string; minOrderValue: number }[];
}

export function OffersCard({ coupons }: OffersCardProps) {
  if (!coupons.length) return null;

  return (
    <div className="rounded-2xl border border-gold/30 bg-gold/5 p-4">
      <div className="flex items-center gap-2 mb-2.5">
        <Tag className="h-4 w-4 text-brand" />
        <h4 className="text-xs font-bold uppercase tracking-wider text-brand">
          Offers For You
        </h4>
      </div>
      <div className="space-y-2 text-xs">
        {coupons.map((c) => (
          <div key={c.code} className="flex items-start justify-between">
            <div>
              <span className="font-bold text-ink">Code: {c.code}</span>
              <p className="text-[11px] text-muted">
                {c.discountType === "PERCENTAGE"
                  ? `${c.discountValue}% OFF`
                  : `Flat ₹${c.discountValue} OFF`}{" "}
                on orders above ₹{c.minOrderValue}
              </p>
            </div>
            <span className="rounded bg-surface border border-line px-2 py-0.5 font-mono text-[10px] font-bold text-brand">
              APPLY
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

