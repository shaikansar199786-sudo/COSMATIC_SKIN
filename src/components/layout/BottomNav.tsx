"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Sparkles, Heart, ShoppingBag, User } from "lucide-react";
import { cn } from "@/lib/utils";

export function BottomNav() {
  const pathname = usePathname();
  const [cartCount, setCartCount] = useState(0);

  useEffect(() => {
    const updateCount = () => {
      try {
        const stored = JSON.parse(localStorage.getItem("store_cart") || "[]");
        const count = stored.reduce(
          (sum: number, item: any) => sum + (item.quantity || 1),
          0
        );
        setCartCount(count);
      } catch (e) {}
    };

    updateCount();
    window.addEventListener("cart_updated", updateCount);
    window.addEventListener("storage", updateCount);
    return () => {
      window.removeEventListener("cart_updated", updateCount);
      window.removeEventListener("storage", updateCount);
    };
  }, []);

  const NAV_ITEMS = [
    { href: "/", label: "Home", icon: Home },
    { href: "/products", label: "Shop", icon: Sparkles },
    { href: "/wishlist", label: "Wishlist", icon: Heart },
    { href: "/bag", label: "Bag", icon: ShoppingBag, badge: cartCount },
    { href: "/account", label: "Profile", icon: User },
  ];

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-50 flex border-t border-line bg-surface/95 backdrop-blur-md md:hidden shadow-soft pb-[max(0.25rem,env(safe-area-inset-bottom))]"
      role="navigation"
      aria-label="Mobile Navigation"
    >
      <div className="grid w-full grid-cols-5 h-16">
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
                {item.badge !== undefined && item.badge > 0 ? (
                  <span className="absolute -top-1 -right-2 flex h-4 min-w-4 px-1 items-center justify-center rounded-full bg-moss text-[9px] font-bold text-white tabular-nums">
                    {item.badge}
                  </span>
                ) : null}
              </div>
              <span className="line-clamp-1">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
