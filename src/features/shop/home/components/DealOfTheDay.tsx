"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { Timer, Zap } from "lucide-react";
import { PriceTag } from "@/components/ui/PriceTag";
import { Badge } from "@/components/ui/Badge";

interface DealProduct {
  id: string;
  name: string;
  slug: string;
  variants: { price: number; mrp: number }[];
  images: { url: string }[];
}

interface DealOfTheDayProps {
  products: DealProduct[];
}

export function DealOfTheDay({ products }: DealOfTheDayProps) {
  // 12-hour countdown timer
  const [timeLeft, setTimeLeft] = useState({ hours: 11, minutes: 42, seconds: 18 });

  useEffect(() => {
    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev.seconds > 0) return { ...prev, seconds: prev.seconds - 1 };
        if (prev.minutes > 0) return { ...prev, minutes: prev.minutes - 1, seconds: 59 };
        if (prev.hours > 0) return { hours: prev.hours - 1, minutes: 59, seconds: 59 };
        return { hours: 12, minutes: 0, seconds: 0 };
      });
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  if (!products.length) return null;

  return (
    <section className="rounded-2xl border border-line bg-surface p-4 sm:p-6 shadow-soft">
      {/* Header with Countdown */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-sale/10 text-sale">
            <Zap className="h-4 w-4 fill-current" />
          </div>
          <div>
            <h2 className="font-heading text-lg sm:text-xl font-bold text-ink">
              Deal of the Day
            </h2>
            <p className="text-xs text-muted">Limited time offers. Handpicked discounts.</p>
          </div>
        </div>

        {/* Live Timer */}
        <div className="flex items-center gap-1.5 rounded-lg bg-canvas px-3 py-1.5 text-xs font-semibold text-ink">
          <Timer className="h-3.5 w-3.5 text-sale animate-pulse" />
          <span className="text-muted">Ends in:</span>
          <span className="tabular-nums font-mono text-sale">
            {String(timeLeft.hours).padStart(2, "0")}h :{" "}
            {String(timeLeft.minutes).padStart(2, "0")}m :{" "}
            {String(timeLeft.seconds).padStart(2, "0")}s
          </span>
        </div>
      </div>

      {/* Products Row */}
      <div className="mt-4 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
        {products.map((p) => {
          const variant = p.variants[0] || { price: 1499, mrp: 2499 };
          const img =
            p.images[0]?.url ||
            "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=800";

          return (
            <Link
              key={p.id}
              href={`/products/${p.slug}`}
              className="group flex flex-col rounded-xl border border-line bg-canvas/30 overflow-hidden hover:shadow-card transition-all"
            >
              <div className="relative aspect-[3/4] w-full overflow-hidden bg-canvas">
                <Image
                  src={img}
                  alt={p.name}
                  fill
                  sizes="(max-width: 768px) 50vw, 25vw"
                  className="object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <Badge variant="sale" className="absolute top-2 left-2 shadow">
                  Deal
                </Badge>
              </div>
              <div className="p-3">
                <h3 className="line-clamp-1 text-xs font-medium text-ink group-hover:text-brand">
                  {p.name}
                </h3>
                <div className="mt-1">
                  <PriceTag price={variant.price} comparePrice={variant.mrp} size="sm" />
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}

