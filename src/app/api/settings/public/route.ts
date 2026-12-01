import { NextResponse } from "next/server";
import { getStorePricingSettings } from "@/lib/pricing-server";

export const dynamic = "force-dynamic";

export async function GET() {
  const settings = await getStorePricingSettings();
  return NextResponse.json({ settings });
}

