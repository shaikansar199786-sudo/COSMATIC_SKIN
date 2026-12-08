import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin/guard";
import { getPublishedSiteSettings } from "@/lib/cms/queries";
import { SiteSettingsView } from "@/features/admin/pages/SiteSettingsView";

export const dynamic = "force-dynamic";

export default async function AdminSiteSettingsPage() {
  const guard = await requireAdmin(undefined, { allowedRoles: ["ADMIN"] });
  if (!guard.authorized) {
    redirect("/admin/pages");
  }

  const settings = await getPublishedSiteSettings();

  return (
    <SiteSettingsView
      initial={{
        brandName: settings.brandName,
        logo: settings.logo,
        favicon: settings.favicon,
        supportEmail: settings.supportEmail,
        helplinePhone: settings.helplinePhone,
        whatsapp: settings.whatsapp,
        supportHours: settings.supportHours,
        address: settings.address,
        socialLinks: settings.socialLinks || {},
        announcementMessages: settings.announcementMessages || [],
        welcomeCouponCode: settings.welcomeCouponCode,
        freeDeliveryLimit: settings.freeDeliveryLimit,
        codFee: settings.codFee,
        prepaidDiscountPercent: settings.prepaidDiscountPercent,
        refundSpeed: (settings as any).refundSpeed,
        walletBonusPercent: (settings as any).walletBonusPercent,
        walletCreditExpiryDays: (settings as any).walletCreditExpiryDays,
        walletTermsText: (settings as any).walletTermsText,
      }}
    />
  );
}

