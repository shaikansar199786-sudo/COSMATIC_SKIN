"use client";

import React, { createContext, useContext } from "react";
import { DEFAULT_PRICING_SETTINGS, type PricingSettings } from "@/lib/pricing";
import { DEFAULT_SITE_SETTINGS } from "@/features/admin/pages/defaults";

export interface PublicSiteSettings {
  brandName: string;
  logo: string;
  favicon: string;
  supportEmail: string;
  helplinePhone: string;
  whatsapp: string;
  supportHours: string;
  address: string;
  socialLinks: Record<string, string>;
  announcementMessages: string[];
  welcomeCouponCode: string;
  freeDeliveryLimit: number;
  codFee: number;
  prepaidDiscountPercent: number;
}

interface PublicSettingsContextType {
  pricingSettings: PricingSettings;
  siteSettings: PublicSiteSettings;
}

const PublicSettingsContext = createContext<PublicSettingsContextType>({
  pricingSettings: DEFAULT_PRICING_SETTINGS,
  siteSettings: DEFAULT_SITE_SETTINGS as PublicSiteSettings,
});

export function PublicSettingsProvider({
  pricingSettings,
  siteSettings,
  children,
}: {
  pricingSettings?: PricingSettings;
  siteSettings?: PublicSiteSettings;
  children: React.ReactNode;
}) {
  return (
    <PublicSettingsContext.Provider
      value={{
        pricingSettings: pricingSettings || DEFAULT_PRICING_SETTINGS,
        siteSettings:
          siteSettings || (DEFAULT_SITE_SETTINGS as PublicSiteSettings),
      }}
    >
      {children}
    </PublicSettingsContext.Provider>
  );
}

export function usePublicSettings() {
  return useContext(PublicSettingsContext);
}

