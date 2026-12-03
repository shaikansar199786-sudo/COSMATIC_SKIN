"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { Heart, ShoppingBag, Plus } from "lucide-react";
import { ImageGallery } from "./ImageGallery";
import { SizeSelectorWithChart } from "./SizeSelectorWithChart";
import { PincodeChecker } from "./PincodeChecker";
import { OffersCard } from "./OffersCard";
import { ProductAccordion } from "./ProductAccordion";
import { StickyBottomBar } from "./StickyBottomBar";
import { PriceTag } from "@/components/ui/PriceTag";
import { Rating } from "@/components/ui/Rating";
import { Button } from "@/components/ui/Button";
import { ProductCard } from "@/components/product/ProductCard";
import { useToast } from "@/components/ui/Toast";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";

interface ProductDetailClientProps {
  product: any;
  relatedProducts: any[];
  bundleProduct?: any;
  coupons: any[];
}

export function ProductDetailClientView({
  product,
  relatedProducts,
  bundleProduct,
  coupons,
}: ProductDetailClientProps) {
  const { success, error } = useToast();
  const { addItem } = useCart();
  const { isWishlisted: checkWishlisted, toggleWishlist } = useWishlist();
  const isWishlisted = checkWishlisted(product.id);

  const handleToggleWishlist = async () => {
    if (!product.id) return;
    const result = await toggleWishlist(product.id);
    if (result.requiresAuth) {
      if (error) error("Please sign in to save items to your wishlist");
      return;
    }
    if (result.ok) {
      success(
        result.wishlisted
          ? `Added ${product.name} to wishlist`
          : `Removed ${product.name} from wishlist`
      );
    } else if (error) {
      error("Could not update wishlist");
    }
  };

  const variants = product.variants || [];
  const initialVariant = variants[0] || {
    id: "default",
    price: 1499,
    mrp: 2499,
    size: "M",
    stock: 20,
  };

  const sizes = Array.from(new Set(variants.map((v: any) => v.size))) as string[];
  const [selectedSize, setSelectedSize] = useState<string>(
    sizes[0] || initialVariant.size || "M"
  );

  const selectedVariant =
    variants.find((v: any) => v.size === selectedSize) || initialVariant;

  const currentStock = selectedVariant.stock !== undefined ? selectedVariant.stock : (product.stock ?? 10);
  const isSoldOut = currentStock <= 0;

  // Add to Bag handler
  const handleAddToCart = () => {
    if (isSoldOut) {
      return;
    }
    try {
      addItem({
        id: `${product.id}-${selectedSize}`,
        productId: product.id,
        name: product.name,
        slug: product.slug,
        size: selectedSize,
        price: selectedVariant.price,
        mrp: selectedVariant.mrp,
        image: product.images[0]?.url || "/images/products/ozelis-face-wash.webp",
        quantity: 1,
        stock: currentStock,
      });
      success(`Added ${product.name} (Size ${selectedSize}) to bag!`);
    } catch (e) {
      console.error(e);
    }
  };

  // Record Recently Viewed
  useEffect(() => {
    try {
      const stored = JSON.parse(
        localStorage.getItem("recently_viewed_products") || "[]"
      );
      const filtered = stored.filter((item: any) => item.id !== product.id);
      filtered.unshift({
        id: product.id,
        name: product.name,
        slug: product.slug,
        price: selectedVariant.price,
        comparePrice: selectedVariant.mrp,
        image: product.images[0]?.url,
      });
      localStorage.setItem(
        "recently_viewed_products",
        JSON.stringify(filtered.slice(0, 8))
      );
    } catch (e) {
      // ignore
    }
  }, [product, selectedVariant]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8 pb-24 md:pb-12">
      {/* Breadcrumbs */}
      <nav className="mb-4 flex items-center gap-2 text-xs text-muted">
        <Link href="/" className="hover:text-ink">Home</Link>
        <span>/</span>
        <Link href="/products" className="hover:text-ink">Products</Link>
        <span>/</span>
        <span className="text-ink font-medium capitalize line-clamp-1">{product.name}</span>
      </nav>

      {/* Product Main Grid: 1 col on mobile, 5/7 split on md+ */}
      <div className="grid grid-cols-1 gap-8 md:grid-cols-12 lg:gap-10 items-start">
        {/* Left: Swipeable gallery with pinch zoom (sticky on desktop scroll) */}
        <div className="md:col-span-5 md:sticky md:top-24">
          <ImageGallery images={product.images} title={product.name} />
        </div>

        {/* Right: Info & Actions */}
        <div className="md:col-span-7 flex flex-col gap-5">
          <div>
            <span className="text-xs font-bold tracking-widest uppercase text-brand">
              {product.brand || product.category?.name || "EXCLUSIVE"}
            </span>
            <h1 className="font-heading text-2xl sm:text-3xl font-bold text-ink mt-1">
              {product.name}
            </h1>
            <div className="mt-2 flex items-center gap-3">
              {(product.reviewsCount || 0) >= 3 && (product.rating || 0) > 0 && (
                <Rating value={product.rating} count={product.reviewsCount} />
              )}
              <span className="text-xs text-muted">SKU: {selectedVariant.sku || "OZELIS"}</span>
            </div>
          </div>

          {/* Pricing */}
          <div className="border-y border-line py-3">
            <PriceTag
              price={selectedVariant.price}
              comparePrice={selectedVariant.mrp}
              size="lg"
            />
            <p className="text-[11px] text-muted mt-1">
              Inclusive of all taxes. Free shipping on prepaid orders.
            </p>
          </div>

          {/* Size Chips: only displayed if product genuinely has multiple volume variants */}
          {sizes.length > 1 && (
            <SizeSelectorWithChart
              sizes={sizes}
              selectedSize={selectedSize}
              onSelectSize={setSelectedSize}
            />
          )}

          {/* Desktop Add to Bag & Wishlist Buttons */}
          <div className="hidden md:flex gap-3 pt-2">
            <Button
              onClick={handleAddToCart}
              disabled={isSoldOut}
              size="lg"
              className={isSoldOut ? "flex-1 shadow-md opacity-75 cursor-not-allowed bg-muted text-white" : "flex-1 shadow-md hover:shadow-lg"}
            >
              <ShoppingBag className="h-5 w-5 mr-2" />
              {isSoldOut ? "Sold Out" : "Add to Bag"}
            </Button>
            <button
              onClick={handleToggleWishlist}
              className="flex h-[50px] w-[50px] items-center justify-center rounded-full border border-line bg-surface text-ink hover:text-sale hover:border-sale active:scale-95 transition-all shadow-sm"
              aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
            >
              <Heart className={`h-5 w-5 ${isWishlisted ? "fill-sale text-sale" : ""}`} />
            </button>
          </div>

          {/* Pincode Delivery Check */}
          <PincodeChecker />

          {/* Offers for you card */}
          <OffersCard coupons={coupons} />

          {/* Accordion (Details, Shipping, Care) */}
          <ProductAccordion />
        </div>
      </div>

      {/* Similar Products: "Similar Products / Remaining Premium Products" */}
      {relatedProducts.length > 0 && (
        <section className="mt-14 sm:mt-16 pt-10 border-t border-line">
          <div className="mb-6">
            <h2 className="font-heading text-xl sm:text-2xl md:text-3xl font-bold text-ink uppercase tracking-tight">
              Similar Products
            </h2>
            <p className="text-xs sm:text-sm text-muted mt-1">
              Complete your daily ritual with remaining OZELIS premium formulations
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 md:gap-5">
            {relatedProducts.map((p) => (
              <ProductCard
                key={p.id}
                id={p.id}
                name={p.name}
                slug={p.slug}
                price={p.price}
                comparePrice={p.comparePrice}
                image={p.image || p.images?.[0]?.url}
                categoryName={p.categoryName}
                badge={p.badge}
                step={p.step}
                size={p.size}
                keyActives={p.keyActives}
                rating={p.rating}
                reviewsCount={p.reviewsCount}
                stock={p.stock}
                isSoldOut={p.isSoldOut}
              />
            ))}
          </div>
        </section>
      )}

      {/* Mobile Sticky Bottom Bar (Add to Bag / Wishlist) */}
      <StickyBottomBar
        onAddToCart={handleAddToCart}
        onToggleWishlist={handleToggleWishlist}
        isWishlisted={isWishlisted}
        price={selectedVariant.price}
        isSoldOut={isSoldOut}
      />
    </div>
  );
}
