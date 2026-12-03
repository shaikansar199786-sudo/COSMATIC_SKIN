import React from "react";
import dynamic from "next/dynamic";
import { cookies } from "next/headers";
import { ShopLayoutShell } from "@/components/layout/ShopLayoutShell";
import { AuthProvider } from "@/context/AuthContext";
import { CartProvider } from "@/context/CartContext";
import { WishlistProvider } from "@/context/WishlistContext";
import {
  PublicSettingsProvider,
  type PublicSiteSettings,
} from "@/context/PublicSettingsContext";
import { getStorePricingSettings } from "@/lib/pricing-server";
import { getPublishedSiteSettings } from "@/lib/cms/queries";
import { DEFAULT_PRICING_SETTINGS } from "@/lib/pricing";
import { DEFAULT_SITE_SETTINGS } from "@/features/admin/pages/defaults";

const Footer = dynamic(
  () => import("@/components/layout/Footer").then((m) => m.Footer),
  { ssr: true }
);

const CartDrawer = dynamic(
  () => import("@/components/cart/CartDrawer").then((m) => m.CartDrawer),
  { ssr: false }
);

const LoginModal = dynamic(
  () => import("@/components/auth/LoginModal").then((m) => m.LoginModal),
  { ssr: false }
);

export default async function ShopLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const hasSessionCookie = cookies().has("ozelis_session");

  const [pricingSettings, siteSettings] = await Promise.all([
    getStorePricingSettings().catch(() => DEFAULT_PRICING_SETTINGS),
    getPublishedSiteSettings().catch(() => DEFAULT_SITE_SETTINGS),
  ]);

  return (
    <PublicSettingsProvider
      pricingSettings={pricingSettings}
      siteSettings={siteSettings as PublicSiteSettings}
    >
      <AuthProvider hasSessionCookie={hasSessionCookie}>
        <CartProvider>
          <WishlistProvider>
            <ShopLayoutShell footer={<Footer />}>{children}</ShopLayoutShell>
            <CartDrawer />
            <LoginModal />
          </WishlistProvider>
        </CartProvider>
      </AuthProvider>
    </PublicSettingsProvider>
  );
}
