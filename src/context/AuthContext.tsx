"use client";

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useRef,
} from "react";
import { useRouter } from "next/navigation";

export interface UserAddress {
  id: string;
  fullName: string;
  phone: string;
  street: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  isDefault: boolean;
}

export interface UserProfile {
  id: string;
  firstName?: string;
  name: string | null;
  email?: string | null;
  phone?: string | null;
  role?: string;
  gender?: string;
  dateOfBirth?: string;
  skinType?: string;
  marketingConsent?: boolean;
  addresses?: UserAddress[];
}

interface AuthContextType {
  user: UserProfile | null;
  isLoading: boolean;
  isInfluencer: boolean;
  unreadNotificationCount: number;
  setUnreadNotificationCount: React.Dispatch<React.SetStateAction<number>>;
  wishlistIds: string[];
  setWishlistIds: React.Dispatch<React.SetStateAction<string[]>>;
  isLoginModalOpen: boolean;
  returnUrl: string | null;
  openLoginModal: (returnUrl?: string) => void;
  closeLoginModal: () => void;
  setUser: (user: UserProfile | null) => void;
  refreshUser: () => Promise<UserProfile | null>;
  refreshBootstrap: () => Promise<void>;
  ensureFullProfile: () => Promise<UserProfile | null>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({
  children,
  hasSessionCookie,
}: {
  children: React.ReactNode;
  hasSessionCookie?: boolean;
}) {
  const router = useRouter();
  const [user, setUserState] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(Boolean(hasSessionCookie));
  const [isInfluencer, setIsInfluencer] = useState(false);
  const [unreadNotificationCount, setUnreadNotificationCount] = useState(0);
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [returnUrl, setReturnUrl] = useState<string | null>(null);
  const fullProfileFetchedRef = useRef(false);

  const refreshBootstrap = useCallback(async () => {
    try {
      const res = await fetch("/api/bootstrap", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      if (data?.authenticated && data.user) {
        setUserState((prev) => ({
          ...(prev || {}),
          ...data.user,
        }));
        setIsInfluencer(Boolean(data.isInfluencer));
        setUnreadNotificationCount(Number(data.unreadNotificationCount || 0));
        setWishlistIds(Array.isArray(data.wishlistIds) ? data.wishlistIds : []);
      } else {
        setUserState(null);
        setIsInfluencer(false);
        setUnreadNotificationCount(0);
        setWishlistIds([]);
      }
    } catch {
      // Ignore network errors
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Hydrate full profile (email, phone, addresses) only on pages that need it (Account / Checkout)
  const refreshUser = useCallback(async (): Promise<UserProfile | null> => {
    try {
      const res = await fetch("/api/auth/session", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        const fullUser = data.user || null;
        fullProfileFetchedRef.current = Boolean(fullUser);
        setUserState(fullUser);
        return fullUser;
      }
      setUserState(null);
      return null;
    } catch {
      setUserState(null);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const ensureFullProfile = useCallback(async (): Promise<UserProfile | null> => {
    if (!user) return null;
    if (fullProfileFetchedRef.current && Array.isArray(user.addresses)) {
      return user;
    }
    return refreshUser();
  }, [user, refreshUser]);

  const setUser = useCallback(
    (nextUser: UserProfile | null) => {
      setUserState(nextUser);
      if (nextUser) {
        fullProfileFetchedRef.current = Array.isArray(nextUser.addresses);
        refreshBootstrap();
      } else {
        fullProfileFetchedRef.current = false;
        setIsInfluencer(false);
        setUnreadNotificationCount(0);
        setWishlistIds([]);
      }
    },
    [refreshBootstrap]
  );

  // Only call /api/bootstrap on mount when a session cookie exists
  useEffect(() => {
    const hasHintCookie =
      typeof document !== "undefined" &&
      document.cookie.split("; ").some((c) => c.startsWith("ozelis_logged_in=1"));
    const shouldBootstrap = hasSessionCookie ?? hasHintCookie;
    if (!shouldBootstrap) {
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    refreshBootstrap();
  }, [hasSessionCookie, refreshBootstrap]);

  const openLoginModal = useCallback((destinationUrl?: string) => {
    setReturnUrl(destinationUrl || null);
    setIsLoginModalOpen(true);
  }, []);

  const closeLoginModal = useCallback(() => {
    setIsLoginModalOpen(false);
    setReturnUrl(null);
  }, []);

  const logout = useCallback(async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch {}
    try {
      document.cookie = "ozelis_logged_in=; path=/; max-age=0; samesite=lax";
      localStorage.removeItem("store_cart");
      localStorage.removeItem("store_coupon");
      window.dispatchEvent(new Event("auth_logout"));
      window.dispatchEvent(new Event("cart_updated"));
    } catch {}
    fullProfileFetchedRef.current = false;
    setUserState(null);
    setIsInfluencer(false);
    setUnreadNotificationCount(0);
    setWishlistIds([]);
    router.push("/");
    router.refresh();
  }, [router]);

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isInfluencer,
        unreadNotificationCount,
        setUnreadNotificationCount,
        wishlistIds,
        setWishlistIds,
        isLoginModalOpen,
        returnUrl,
        openLoginModal,
        closeLoginModal,
        setUser,
        refreshUser,
        refreshBootstrap,
        ensureFullProfile,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
