"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ShoppingBag, ArrowRight } from "lucide-react";
import type { SkincareProductCardData } from "@/features/shop/home/queries";
import { BLUR_DATA_URL, formatPrice } from "@/lib/utils";
import { useCart } from "@/context/CartContext";
import { useToast } from "@/components/ui/Toast";

export function CollectionView({ products }: { products: SkincareProductCardData[] }) {
  const { addItem } = useCart();
  const { success } = useToast();

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-heading text-xl sm:text-2xl font-bold text-ink">
            My Collection
          </h2>
          <p className="text-xs sm:text-sm text-muted mt-0.5">
            Curated OZELIS botanical rituals for your daily AM &amp; PM routine
          </p>
        </div>
        <Link
          href="/products"
          prefetch={true}
          className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-moss hover:text-gold-dark transition-colors"
        >
          <span>Browse All</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {products.length === 0 ? (
        <div className="rounded-2xl border border-line/60 bg-white p-8 text-center text-sm text-muted">
          No products available yet.
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {products.map((item) => (
          <div
            key={item.id}
            className="rounded-2xl border border-gold/25 bg-white overflow-hidden shadow-soft flex flex-col justify-between"
          >
            <Link
              href={`/products/${item.slug}`}
              prefetch={true}
              className="relative aspect-square w-full bg-[#FAF8F5] block border-b border-line/60"
            >
              <Image
                src={item.image}
                alt={item.name}
                fill
                loading="lazy"
                quality={75}
                placeholder="blur"
                blurDataURL={BLUR_DATA_URL}
                sizes="(max-width: 640px) 50vw, 25vw"
                className="object-cover"
              />
            </Link>
            <div className="p-3.5 space-y-2.5 flex-1 flex flex-col justify-between">
              <div>
                {item.step && (
                  <span className="text-[10px] font-bold uppercase tracking-wider text-gold-dark">
                    Step {item.step}
                  </span>
                )}
                <Link
                  href={`/products/${item.slug}`}
                  prefetch={true}
                  className="block font-heading text-xs font-bold text-ink line-clamp-2 mt-0.5 hover:text-moss"
                >
                  {item.name}
                </Link>
                <p className="text-xs font-extrabold text-ink mt-1 tabular-nums">
                  {formatPrice(item.price)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  addItem({
                    id: item.id,
                    productId: item.id,
                    name: item.name,
                    slug: item.slug,
                    price: item.price,
                    mrp: item.comparePrice || undefined,
                    image: item.image,
                    size: item.size || "Standard",
                    quantity: 1,
                  });
                  success(`Added ${item.name} to your bag`);
                }}
                className="w-full min-h-[36px] flex items-center justify-center gap-1.5 rounded-full bg-moss text-white text-[11px] font-bold uppercase tracking-wider hover:bg-gold hover:text-ink transition-colors cursor-pointer"
              >
                <ShoppingBag className="h-3.5 w-3.5" />
                <span>Add to Bag</span>
              </button>
            </div>
          </div>
          ))}
        </div>
      )}
    </div>
  );
}

