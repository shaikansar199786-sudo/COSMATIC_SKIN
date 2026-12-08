"use client";

import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from "react";
import { usePathname } from "next/navigation";
import { usePublicSettings } from "@/context/PublicSettingsContext";
import { useAuth } from "@/context/AuthContext";
import { evaluateCartBundleTier, type CartBundleEvaluation } from "@/lib/pricing";

export interface CartItem {
  id: string;
  productId: string;
  name: string;
  slug: string;
  size?: string;
  price: number;
  mrp?: number;
  image: string;
  quantity: number;
  stock?: number;
}

export interface AppliedCoupon {
  code: string;
  discountType: "PERCENTAGE" | "FIXED";
  discountValue: number;
  discountAmount: number;
  minOrderValue?: number;
}

interface CartContextType {
  items: CartItem[];
  itemCount: number;
  subtotal: number;
  bundleDiscount: number;
  bundleEvaluation: CartBundleEvaluation;
  discountAmount: number;
  total: number;
  isCartOpen: boolean;
  coupon: AppliedCoupon | null;
  couponError: string | null;
  freeShippingThreshold: number;
  amountNeededForFreeShipping: number;
  isFreeShipping: boolean;
  openCart: () => void;
  closeCart: () => void;
  toggleCart: () => void;
  addItem: (item: Omit<CartItem, "quantity"> & { quantity?: number }) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, delta: number) => void;
  setQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;
  applyCoupon: (code: string) => Promise<boolean>;
  removeCoupon: () => void;
  syncWithServer: () => Promise<void>;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { pricingSettings } = usePublicSettings();
  const { user } = useAuth();
  const [items, setItems] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [coupon, setCoupon] = useState<AppliedCoupon | null>(null);
  const [couponError, setCouponError] = useState<string | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);
  const freeShippingThreshold = pricingSettings.freeDeliveryThreshold;
  const hasSyncedRef = React.useRef(false);
  const prevUserIdRef = React.useRef<string | null>(null);
  const skipNextPutRef = React.useRef(false);

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem("store_cart");
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          setItems(parsed);
        }
      }
      const storedCoupon = localStorage.getItem("store_coupon");
      if (storedCoupon) {
        setCoupon(JSON.parse(storedCoupon));
      }
    } catch (e) {
      console.error("Failed to load cart from localStorage", e);
    } finally {
      setIsInitialized(true);
    }
  }, []);

  // Save to localStorage and sync to server whenever items change
  useEffect(() => {
    if (!isInitialized) return;
    try {
      localStorage.setItem("store_cart", JSON.stringify(items));
      if (!user && items.length > 0) {
        localStorage.setItem("ozelis_guest_cart_dirty", "1");
      }
      if (coupon) {
        localStorage.setItem("store_coupon", JSON.stringify(coupon));
      } else {
        localStorage.removeItem("store_coupon");
      }
      window.dispatchEvent(new Event("cart_updated"));
    } catch (e) {
      console.error("Failed to save cart to localStorage", e);
    }

    if (!hasSyncedRef.current || !user) return;
    if (skipNextPutRef.current) {
      skipNextPutRef.current = false;
      return;
    }

    const timer = setTimeout(() => {
      fetch("/api/cart", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items }),
      }).catch(() => {});
    }, 250);

    return () => clearTimeout(timer);
  }, [items, coupon, isInitialized, user]);

  // Listen to external window storage / auth_logout events
  useEffect(() => {
    const handleStorageChange = () => {
      try {
        const stored = localStorage.getItem("store_cart");
        if (stored) {
          const parsed = JSON.parse(stored);
          if (Array.isArray(parsed)) {
            setItems(parsed);
          }
        } else {
          setItems([]);
        }
      } catch (e) {}
    };

    const handleAuthLogout = () => {
      hasSyncedRef.current = false;
      prevUserIdRef.current = null;
      setItems([]);
      setCoupon(null);
      try {
        sessionStorage.removeItem("ozelis_cart_loaded_user");
        localStorage.removeItem("ozelis_guest_cart_dirty");
      } catch {}
    };

    window.addEventListener("storage", handleStorageChange);
    window.addEventListener("auth_logout", handleAuthLogout);
    return () => {
      window.removeEventListener("storage", handleStorageChange);
      window.removeEventListener("auth_logout", handleAuthLogout);
    };
  }, []);

  const openCart = useCallback(() => setIsCartOpen(true), []);
  const closeCart = useCallback(() => setIsCartOpen(false), []);
  const toggleCart = useCallback(() => setIsCartOpen((prev) => !prev), []);

  const subtotal = useMemo(() => {
    return items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  }, [items]);

  const itemCount = useMemo(() => {
    return items.reduce((sum, item) => sum + item.quantity, 0);
  }, [items]);

  const amountNeededForFreeShipping = Math.max(0, freeShippingThreshold - subtotal);
  const isFreeShipping = subtotal >= freeShippingThreshold;

  const bundleEvaluation = useMemo(() => {
    return evaluateCartBundleTier(
      itemCount,
      subtotal,
      pricingSettings.cartBundleConfig,
      items
    );
  }, [itemCount, subtotal, pricingSettings.cartBundleConfig, items]);

  const bundleDiscount = bundleEvaluation.bundleDiscount;

  // Recalculate discount whenever subtotal or coupon changes
  const discountAmount = useMemo(() => {
    if (!coupon) return 0;
    if (coupon.minOrderValue && subtotal < coupon.minOrderValue) return 0;
    if (coupon.discountType === "PERCENTAGE") {
      return Math.round((subtotal * coupon.discountValue) / 100);
    }
    return Math.min(coupon.discountValue, subtotal);
  }, [subtotal, coupon]);

  const total = Math.max(0, subtotal - bundleDiscount - discountAmount);

  const addItem = useCallback(
    (newItem: Omit<CartItem, "quantity"> & { quantity?: number }) => {
      if (newItem.stock !== undefined && newItem.stock <= 0) {
        if (typeof window !== "undefined") {
          console.warn(`[Cart] Cannot add ${newItem.name} - sold out.`);
        }
        return;
      }
      setItems((prev) => {
        const existingIdx = prev.findIndex(
          (item) => item.productId === newItem.productId && item.size === newItem.size
        );
        const qtyToAdd = newItem.quantity || 1;

        if (existingIdx > -1) {
          const updated = [...prev];
          updated[existingIdx] = {
            ...updated[existingIdx],
            quantity: updated[existingIdx].quantity + qtyToAdd,
          };
          return updated;
        }

        return [
          ...prev,
          {
            id: newItem.id || `${newItem.productId}-${newItem.size || "default"}`,
            productId: newItem.productId,
            name: newItem.name,
            slug: newItem.slug,
            size: newItem.size,
            price: newItem.price,
            mrp: newItem.mrp || newItem.price,
            image: newItem.image,
            quantity: qtyToAdd,
          },
        ];
      });

      // Automatically open the cart drawer when an item is added
      setIsCartOpen(true);
    },
    []
  );

  const removeItem = useCallback((id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const updateQuantity = useCallback((id: string, delta: number) => {
    setItems((prev) => {
      return prev
        .map((item) => {
          if (item.id === id) {
            const nextQty = item.quantity + delta;
            return nextQty > 0 ? { ...item, quantity: nextQty } : null;
          }
          return item;
        })
        .filter(Boolean) as CartItem[];
    });
  }, []);

  const setQuantity = useCallback((id: string, quantity: number) => {
    if (quantity <= 0) {
      removeItem(id);
      return;
    }
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, quantity } : item))
    );
  }, [removeItem]);

  const clearCart = useCallback(() => {
    setItems([]);
    setCoupon(null);
    try {
      localStorage.removeItem("store_cart");
      localStorage.removeItem("store_coupon");
      window.dispatchEvent(new Event("cart_updated"));
    } catch (e) {}
    fetch("/api/cart", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ items: [] }),
    }).catch(() => {});
  }, []);

  const applyCoupon = useCallback(
    async (code: string): Promise<boolean> => {
      setCouponError(null);
      const cleanCode = code.trim().toUpperCase();

      if (!cleanCode) {
        setCouponError("Please enter a coupon code");
        return false;
      }

      try {
        const res = await fetch("/api/coupons/validate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ code: cleanCode, subtotal }),
        });

        const data = await res.json();
        if (res.ok && data.valid) {
          const newCoupon: AppliedCoupon = {
            code: cleanCode,
            discountType: data.discountType,
            discountValue: data.discountValue,
            discountAmount: data.discountAmount,
            minOrderValue: data.minOrderValue,
          };
          setCoupon(newCoupon);
          return true;
        } else {
          setCouponError(data.message || "Invalid or ineligible coupon code");
          return false;
        }
      } catch (e) {
        setCouponError("Could not validate coupon. Please try again.");
        return false;
      }
    },
    [subtotal]
  );

  const removeCoupon = useCallback(() => {
    setCoupon(null);
    setCouponError(null);
    try {
      localStorage.removeItem("store_coupon");
    } catch (e) {}
  }, []);

  const syncWithServer = useCallback(async () => {
    const hasHintCookie =
      typeof document !== "undefined" &&
      document.cookie.split("; ").some((c) => c.startsWith("ozelis_logged_in=1"));
    if (!user && !hasHintCookie) return;
    try {
      const res = await fetch("/api/cart", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      const serverItems: CartItem[] = Array.isArray(data.items) ? data.items : [];
      const isGuest = Boolean(data.guest);
      if (isGuest) {
        hasSyncedRef.current = false;
        return;
      }

      let hasGuestDirty = false;
      try {
        hasGuestDirty = localStorage.getItem("ozelis_guest_cart_dirty") === "1";
      } catch {}

      let mergedToSync: CartItem[] | null = null;

      setItems((localItems) => {
        // One-time merge ONLY when guest items were added before logging in
        if (hasGuestDirty && localItems.length > 0) {
          const itemMap = new Map<string, CartItem>();
          for (const item of serverItems) {
            const key = `${item.productId}-${item.size || "default"}`;
            itemMap.set(key, item);
          }
          for (const item of localItems) {
            const key = `${item.productId}-${item.size || "default"}`;
            if (itemMap.has(key)) {
              const existing = itemMap.get(key)!;
              itemMap.set(key, {
                ...existing,
                quantity: existing.quantity + item.quantity,
              });
            } else {
              itemMap.set(key, item);
            }
          }
          mergedToSync = Array.from(itemMap.values());
          return mergedToSync;
        }

        // Otherwise server cart is the strict source of truth (no redundant PUT)
        skipNextPutRef.current = true;
        return serverItems;
      });

      if (hasGuestDirty) {
        try {
          localStorage.removeItem("ozelis_guest_cart_dirty");
        } catch {}
      }

      if (mergedToSync) {
        fetch("/api/cart", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ items: mergedToSync }),
        }).catch(() => {});
      }

      try {
        sessionStorage.setItem("ozelis_cart_loaded_user", user?.id || "session");
      } catch {}
      hasSyncedRef.current = true;
    } catch (e) {
      hasSyncedRef.current = false;
      console.warn("Cart sync with server skipped:", e);
    }
  }, [user]);

  // Fetch server cart in parallel with /api/bootstrap on mount when session hint exists
  useEffect(() => {
    if (!isInitialized) return;

    const hasHintCookie =
      typeof document !== "undefined" &&
      document.cookie.split("; ").some((c) => c.startsWith("ozelis_logged_in=1"));

    if (!user && !hasHintCookie) return;

    const userId = user?.id || "session";
    const userChanged = Boolean(user?.id && prevUserIdRef.current && prevUserIdRef.current !== user.id);
    if (user?.id) {
      prevUserIdRef.current = user.id;
    }

    let loadedKey: string | null = null;
    let hasGuestDirty = false;
    try {
      loadedKey = sessionStorage.getItem("ozelis_cart_loaded_user");
      hasGuestDirty = localStorage.getItem("ozelis_guest_cart_dirty") === "1";
    } catch {}

    const loadedForUser = Boolean(
      loadedKey && (loadedKey === userId || (user?.id && loadedKey === "session"))
    );

    if (user?.id && loadedKey === "session") {
      try {
        sessionStorage.setItem("ozelis_cart_loaded_user", user.id);
      } catch {}
    }

    if (pathname?.startsWith("/account") && loadedForUser && !hasGuestDirty) {
      hasSyncedRef.current = true;
      return;
    }

    if (!hasSyncedRef.current || userChanged || hasGuestDirty) {
      syncWithServer();
    }
  }, [isInitialized, user, pathname, syncWithServer]);

  return (
    <CartContext.Provider
      value={{
        items,
        itemCount,
        subtotal,
        bundleDiscount,
        bundleEvaluation,
        discountAmount,
        total,
        isCartOpen,
        coupon,
        couponError,
        freeShippingThreshold,
        amountNeededForFreeShipping,
        isFreeShipping,
        openCart,
        closeCart,
        toggleCart,
        addItem,
        removeItem,
        updateQuantity,
        setQuantity,
        clearCart,
        applyCoupon,
        removeCoupon,
        syncWithServer,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}

