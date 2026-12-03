"use client";

import React, {
  createContext,
  useContext,
  useState,
  useCallback,
} from "react";
import { useAuth } from "@/context/AuthContext";

export interface WishlistProduct {
  id: string;
  name: string;
  slug: string;
  price: number;
  comparePrice?: number | null;
  image?: string;
  categoryName?: string;
  badge?: string;
  featured?: boolean;
  size?: string;
  keyActives?: string;
  step?: string;
  rating?: number;
  reviewsCount?: number;
  stock?: number;
  isSoldOut?: boolean;
}

interface WishlistContextType {
  wishlistIds: string[];
  wishlistItems: WishlistProduct[];
  isLoading: boolean;
  isWishlisted: (productId?: string) => boolean;
  toggleWishlist: (productId: string) => Promise<{
    ok: boolean;
    wishlisted?: boolean;
    requiresAuth?: boolean;
  }>;
  loadWishlistItems: () => Promise<void>;
}

const WishlistContext = createContext<WishlistContextType | undefined>(
  undefined
);

export function WishlistProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, openLoginModal, wishlistIds, setWishlistIds } = useAuth();
  const [wishlistItems, setWishlistItems] = useState<WishlistProduct[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const loadWishlistItems = useCallback(async () => {
    if (!user) {
      setWishlistItems([]);
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch("/api/wishlist", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setWishlistItems(Array.isArray(data.items) ? data.items : []);
        if (Array.isArray(data.productIds)) {
          setWishlistIds(data.productIds);
        }
      }
    } catch (error) {
      console.error("[WishlistContext] Failed to load wishlist:", error);
    } finally {
      setIsLoading(false);
    }
  }, [user, setWishlistIds]);

  const isWishlisted = useCallback(
    (productId?: string) => Boolean(productId && wishlistIds.includes(productId)),
    [wishlistIds]
  );

  const toggleWishlist = useCallback(
    async (productId: string) => {
      if (!user) {
        openLoginModal();
        return { ok: false, requiresAuth: true };
      }

      if (!productId) {
        return { ok: false };
      }

      const currentlyWishlisted = wishlistIds.includes(productId);
      const nextWishlisted = !currentlyWishlisted;

      // Optimistic update on shared wishlistIds
      setWishlistIds((prev) =>
        nextWishlisted
          ? prev.includes(productId)
            ? prev
            : [...prev, productId]
          : prev.filter((id) => id !== productId)
      );
      if (!nextWishlisted) {
        setWishlistItems((prev) => prev.filter((item) => item.id !== productId));
      }

      try {
        const res = await fetch("/api/wishlist", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ productId, action: "toggle" }),
        });

        if (res.status === 401) {
          openLoginModal();
          return { ok: false, requiresAuth: true };
        }

        if (!res.ok) {
          // Revert optimistic update
          setWishlistIds((prev) =>
            currentlyWishlisted
              ? prev.includes(productId)
                ? prev
                : [...prev, productId]
              : prev.filter((id) => id !== productId)
          );
          return { ok: false };
        }

        const data = await res.json();
        return { ok: true, wishlisted: Boolean(data.wishlisted) };
      } catch (error) {
        console.error("[WishlistContext] Toggle failed:", error);
        setWishlistIds((prev) =>
          currentlyWishlisted
            ? prev.includes(productId)
              ? prev
              : [...prev, productId]
            : prev.filter((id) => id !== productId)
        );
        return { ok: false };
      }
    },
    [user, openLoginModal, wishlistIds, setWishlistIds]
  );

  return (
    <WishlistContext.Provider
      value={{
        wishlistIds,
        wishlistItems,
        isLoading,
        isWishlisted,
        toggleWishlist,
        loadWishlistItems,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) {
    throw new Error("useWishlist must be used within a WishlistProvider");
  }
  return ctx;
}
