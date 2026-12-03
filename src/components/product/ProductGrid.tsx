import React from "react";

interface ProductGridProps {
  children?: React.ReactNode;
}

export function ProductGrid({ children }: ProductGridProps) {
  return (
    // Mobile-first grid: 2 columns on 360px-430px, 3 on md (768px), 4 on lg (1024px)
    <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
      {children}
    </div>
  );
}
