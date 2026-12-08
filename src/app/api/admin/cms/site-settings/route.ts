import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { notifyStorefrontChange } from "@/lib/liveSync";
import { db } from "@/lib/db";
import { requireAdmin, logAdminActivity } from "@/lib/admin/guard";
import { ensureCmsSeeded, getPublishedSiteSettings } from "@/lib/cms/queries";
import { SiteSettingsSchema } from "@/features/admin/pages/schemas";

export async function GET(req: Request) {
  const guard = await requireAdmin(req, { allowedRoles: ["ADMIN"] });
  if (!guard.authorized) return guard.response;

  try {
    await ensureCmsSeeded();
    const settings = await getPublishedSiteSettings();
    return NextResponse.json({ success: true, settings });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Failed to load site settings" },
      { status: 500 }
    );
  }
}

export async function PUT(req: Request) {
  const guard = await requireAdmin(req, { allowedRoles: ["ADMIN"] });
  if (!guard.authorized) return guard.response;

  try {
    const body = await req.json();
    const parsed = SiteSettingsSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: "Please fix validation errors.",
          fieldErrors: parsed.error.flatten(),
        },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const updated = await db.siteSettings.upsert({
      where: { id: "default" },
      update: {
        brandName: d.brandName,
        logo: d.logo,
        favicon: d.favicon,
        supportEmail: d.supportEmail,
        helplinePhone: d.helplinePhone,
        whatsapp: d.whatsapp,
        supportHours: d.supportHours,
        address: d.address,
        socialLinks: d.socialLinks,
        announcementMessages: d.announcementMessages,
        welcomeCouponCode: d.welcomeCouponCode.toUpperCase(),
        freeDeliveryLimit: d.freeDeliveryLimit,
        codFee: d.codFee,
        prepaidDiscountPercent: d.prepaidDiscountPercent,
        refundSpeed: d.refundSpeed,
        walletBonusPercent: d.walletBonusPercent,
        walletCreditExpiryDays: d.walletCreditExpiryDays ?? null,
        walletTermsText: d.walletTermsText,
      },
      create: {
        id: "default",
        brandName: d.brandName,
        logo: d.logo,
        favicon: d.favicon,
        supportEmail: d.supportEmail,
        helplinePhone: d.helplinePhone,
        whatsapp: d.whatsapp,
        supportHours: d.supportHours,
        address: d.address,
        socialLinks: d.socialLinks,
        announcementMessages: d.announcementMessages,
        welcomeCouponCode: d.welcomeCouponCode.toUpperCase(),
        freeDeliveryLimit: d.freeDeliveryLimit,
        codFee: d.codFee,
        prepaidDiscountPercent: d.prepaidDiscountPercent,
        refundSpeed: d.refundSpeed,
        walletBonusPercent: d.walletBonusPercent,
        walletCreditExpiryDays: d.walletCreditExpiryDays ?? null,
        walletTermsText: d.walletTermsText,
      },
    });

    // Keep legacy SiteSetting rows in sync
    const syncPairs: Array<{ key: string; value: string }> = [
      { key: "cod_fee", value: String(d.codFee) },
      { key: "prepaid_discount_percent", value: String(d.prepaidDiscountPercent) },
      { key: "free_shipping_threshold", value: String(d.freeDeliveryLimit) },
    ];
    for (const pair of syncPairs) {
      await db.siteSetting.upsert({
        where: { key: pair.key },
        update: { value: pair.value },
        create: { key: pair.key, value: pair.value, type: "number", label: pair.key },
      });
    }

    await logAdminActivity({
      adminId: guard.user.id,
      action: "UPDATE_SITE_SETTINGS",
      targetType: "SITE_SETTINGS",
      targetId: "default",
      details: { updatedAt: new Date().toISOString() },
    });

    try {
      revalidateTag("cms-settings");
      revalidateTag("settings");
      revalidatePath("/", "layout");
    } catch {}
    notifyStorefrontChange("cms:site-settings");

    return NextResponse.json({ success: true, settings: updated });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Failed to save site settings" },
      { status: 500 }
    );
  }
}

