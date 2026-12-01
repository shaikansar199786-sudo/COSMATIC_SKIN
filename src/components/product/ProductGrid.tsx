import React from "react";
import { ProductCard } from "./ProductCard";

interface ProductGridProps {
  children?: React.ReactNode;
}

export function ProductGrid({ children }: ProductGridProps) {
  return (
    // Mobile-first grid: 2 columns on 360px-430px, 3 on md (768px), 4 on lg (1024px)
    <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
      {children || (
        <>
          <ProductCard
            name="Classic Crewneck T-Shirt"
            slug="classic-crewneck-t-shirt"
            price={799}
            comparePrice={1299}
          />
          <ProductCard
            name="Slim Fit Stretch Chinos"
            slug="slim-fit-stretch-chinos"
            price={1899}
            comparePrice={2799}
          />
          <ProductCard
            name="Floral Wrap Midi Dress"
            slug="floral-wrap-midi-dress"
            price={2199}
            comparePrice={3499}
          />
          <ProductCard
            name="Minimalist Chronograph Mesh Watch"
            slug="minimalist-chronograph-mesh-watch"
            price={3999}
            comparePrice={5999}
          />
        </>
      )}
    </div>
  );
}
