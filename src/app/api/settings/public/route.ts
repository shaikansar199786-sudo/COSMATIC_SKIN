import { NextResponse } from "next/server";
import { getStorePricingSettings } from "@/lib/pricing-server";
import { getPublishedSiteSettings } from "@/lib/cms/queries";

export const revalidate = 300;

export async function GET() {
  const [settings, siteSettings] = await Promise.all([
    getStorePricingSettings(),
    getPublishedSiteSettings(),
  ]);
  return NextResponse.json(
    {
      ...settings,
      settings,
      siteSettings,
    },
    {
      headers: {
        "Cache-Control": "public, s-maxage=300, stale-while-revalidate=60",
      },
    }
  );
}
