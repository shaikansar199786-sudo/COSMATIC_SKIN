import React from "react";
import { Truck, RotateCcw, ShieldCheck, Award } from "lucide-react";

export function TrustBadges() {
  const badges = [
    {
      icon: Truck,
      title: "Free Express Shipping",
      desc: "On orders above ₹999 across India",
    },
    {
      icon: RotateCcw,
      title: "7-Day Easy Returns",
      desc: "Hassle-free doorstep pickup",
    },
    {
      icon: ShieldCheck,
      title: "100% Secure Checkout",
      desc: "Razorpay encrypted payments",
    },
    {
      icon: Award,
      title: "Artisanal Craftsmanship",
      desc: "Authentic sustainable fabrics",
    },
  ];

  return (
    <div className="rounded-2xl border border-line bg-surface p-6 shadow-soft">
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6">
        {badges.map((b, i) => {
          const Icon = b.icon;
          return (
            <div key={i} className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand/10 text-brand">
                <Icon className="h-5 w-5" />
              </div>
              <div>
                <h4 className="text-xs font-semibold text-ink">{b.title}</h4>
                <p className="text-[11px] text-muted mt-0.5 leading-tight">{b.desc}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

