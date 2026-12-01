import { NextResponse } from "next/server";
import { getStorePricingSettings } from "@/lib/pricing-server";
import { getPublishedSiteSettings } from "@/lib/cms/queries";

export const dynamic = "force-dynamic";

export async function GET() {
  const [settings, siteSettings] = await Promise.all([
    getStorePricingSettings(),
    getPublishedSiteSettings(),
  ]);
  return NextResponse.json({
    ...settings,
    settings,
    siteSettings,
  });
}
