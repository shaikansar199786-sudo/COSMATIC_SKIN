"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Tag, Heart, ShoppingBag, User } from "lucide-react";
import { cn } from "@/lib/utils";
import { useCart } from "@/context/CartContext";

export function BottomNav() {
  const pathname = usePathname();
  const { itemCount, openCart } = useCart();

  const NAV_ITEMS = [
    { href: "/", label: "Home", icon: Home },
    { href: "/offers", label: "Offers", icon: Tag },
    { href: "/wishlist", label: "Wishlist", icon: Heart },
    { href: "/account", label: "Profile", icon: User },
  ];

  return (
    <>
      {/* Mobile Floating Bag Button (Bottom-Right Corner, Flipkart/Amazon style when bag has items) */}
      {itemCount > 0 && (
        <button
          type="button"
          onClick={openCart}
          className="fixed right-3 bottom-[74px] z-50 md:hidden flex items-center gap-2 rounded-full bg-moss text-white pl-3.5 pr-4 py-2.5 shadow-dark border border-gold/40 active:scale-95 transition-all"
          aria-label={`Open bag with ${itemCount} items`}
        >
          <div className="relative">
            <ShoppingBag className="h-5 w-5 text-gold-light" />
            <span className="absolute -top-1.5 -right-2 flex h-4 min-w-4 px-1 items-center justify-center rounded-full bg-gold text-[10px] font-bold text-ink tabular-nums">
              {itemCount}
            </span>
          </div>
          <span className="text-xs font-bold tracking-wide">View Bag</span>
        </button>
      )}

      <nav
        className="fixed bottom-0 left-0 right-0 z-50 flex border-t border-line bg-surface/95 backdrop-blur-md md:hidden shadow-soft pb-[max(0.25rem,env(safe-area-inset-bottom))]"
        role="navigation"
        aria-label="Mobile Navigation"
      >
        <div className="grid w-full grid-cols-4 h-16">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                prefetch={true}
                className={cn(
                  "min-h-[44px] min-w-[44px] flex flex-col items-center justify-center transition-all duration-150 active:scale-95 text-[11px] font-medium",
                  isActive
                    ? "text-moss font-semibold"
                    : "text-muted hover:text-ink"
                )}
                aria-label={item.label}
                aria-current={isActive ? "page" : undefined}
              >
                <div className="relative">
                  <Icon className={cn("h-5 w-5 mb-0.5", isActive && "stroke-[2.25px]")} />
                </div>
                <span className="line-clamp-1">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}
