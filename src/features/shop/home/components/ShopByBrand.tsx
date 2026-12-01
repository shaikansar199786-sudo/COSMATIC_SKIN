import React from "react";
import Link from "next/link";

export function ShopByBrand() {
  const brands = [
    { name: "AURUM", desc: "Minimalist Essentials" },
    { name: "MAISON LIN", desc: "Pure French Linens" },
    { name: "ATELIER 9", desc: "Handcrafted Denim" },
    { name: "SOLIS", desc: "Premium Sunglasses" },
  ];

  return (
    <section>
      <div className="mb-4">
        <h2 className="font-heading text-xl sm:text-2xl font-bold text-ink">
          Shop by House Brands
        </h2>
        <p className="text-xs text-muted">Exclusive collections from our design studios</p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
        {brands.map((b) => (
          <Link
            key={b.name}
            href={`/products?brand=${encodeURIComponent(b.name)}`}
            className="group flex flex-col items-center justify-center rounded-2xl border border-line bg-surface p-6 text-center shadow-soft hover:border-brand hover:shadow-card transition-all"
          >
            <span className="font-heading text-lg font-bold tracking-widest text-ink group-hover:text-brand">
              {b.name}
            </span>
            <span className="mt-1 text-[11px] text-muted">{b.desc}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}

