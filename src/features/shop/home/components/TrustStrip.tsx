import React from "react";
import { ShieldCheck, Sparkles, Truck, Banknote } from "lucide-react";
import { siteConfig } from "@/lib/site";

export function TrustStrip() {
  const trustData = [
    {
      icon: Truck,
      title: "Free Express Shipping",
      desc: "On all orders above ₹499 across India",
    },
    {
      icon: Banknote,
      title: "Cash on Delivery",
      desc: "Pay easily at your doorstep nationwide",
    },
    {
      icon: ShieldCheck,
      title: "Dermatologist Tested",
      desc: "Non-comedogenic & safe for sensitive skin",
    },
    {
      icon: Sparkles,
      title: "100% Clean Bio-Actives",
      desc: "Rice ferment, PDRN & bio-ceramides",
    },
  ];

  return (
    <section
      className="w-full border-y border-line/60 bg-white py-6 sm:py-8"
      aria-label="OZELIS Guarantees"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-4 md:gap-4 md:divide-x md:divide-line/60">
          {trustData.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="flex items-center gap-3 sm:gap-3.5 md:px-5 first:pl-0 last:pr-0"
              >
                <div className="flex h-10 w-10 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-2xl bg-[#FAF8F5] text-bronze-dark border border-gold/30 shadow-2xs">
                  <Icon className="h-5 w-5 text-gold-dark" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-xs sm:text-sm font-bold text-ink leading-snug truncate">
                    {item.title}
                  </h3>
                  <p className="text-[11px] text-muted mt-0.5 leading-tight line-clamp-1">
                    {item.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
