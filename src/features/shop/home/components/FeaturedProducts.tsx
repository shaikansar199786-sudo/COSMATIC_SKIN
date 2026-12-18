import React from "react";
import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { ProductCard } from "@/components/product/ProductCard";
import { SkincareProductCardData } from "../queries";
import { Reveal } from "@/components/ui/Reveal";

interface FeaturedProductsProps {
  products: SkincareProductCardData[];
  content?: any;
}

export function FeaturedProducts({ products, content }: FeaturedProductsProps) {
  const displayProducts = products.slice(0, 4);
  const title = content?.title || "Our Products";
  const viewAllLink = content?.viewAllLink || "/products";

  if (!displayProducts.length) return null;

  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-4 sm:space-y-6" aria-label="Our Skincare Range">
      {/* Section Header: Matching Bestsellers Title Hierarchy */}
      <Reveal direction="up" duration={600}>
        <div className="flex items-center justify-between border-b border-line/60 pb-2.5">
          <h2 className="font-heading text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-ink uppercase">
            {title}
          </h2>

          <Link
            href={viewAllLink}
            className="group inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold uppercase tracking-wider text-ink hover:text-gold-dark transition-colors py-1 shrink-0"
          >
            <span>View All</span>
            <ArrowRight className="h-4 w-4 text-gold-dark transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </Reveal>

      {/* Mobile Only: Continuous Marquee */}
      <div className="md:hidden overflow-hidden -mx-4 px-4 py-1">
        <div className="flex w-max gap-3 pr-3 animate-marquee hover:[animation-play-state:paused] active:[animation-play-state:paused]">
          {[...displayProducts, ...displayProducts].map((p, index) => (
            <div key={`${p.id}-m-${index}`} className="w-[190px] shrink-0">
              <ProductCard
                id={p.id}
                name={p.name}
                slug={p.slug}
                price={p.price}
                comparePrice={p.comparePrice}
                image={p.image}
                images={p.images}
                enableImagePopup={true}
                categoryName={p.categoryName}
                badge={p.badge}
                size={p.size}
                keyActives={p.keyActives}
                step={p.step}
                rating={p.rating}
                reviewsCount={p.reviewsCount}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Tablet & Desktop: Product Grid (Unchanged) */}
      <div className="hidden md:grid md:grid-cols-4 gap-3 sm:gap-4 md:gap-5">
        {displayProducts.map((p, index) => (
          <Reveal key={p.id} delay={index * 120} duration={650} direction="up">
            <ProductCard
              id={p.id}
              name={p.name}
              slug={p.slug}
              price={p.price}
              comparePrice={p.comparePrice}
              image={p.image}
              images={p.images}
              enableImagePopup={true}
              categoryName={p.categoryName}
              badge={p.badge}
              size={p.size}
              keyActives={p.keyActives}
              step={p.step}
              rating={p.rating}
              reviewsCount={p.reviewsCount}
            />
          </Reveal>
        ))}
      </div>
    </section>
  );
}
