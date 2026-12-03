import { NextResponse } from "next/server";
import { getSystemProviderStatus } from "@/lib/env";
import { requireAdmin } from "@/lib/admin/guard";

export async function GET(request: Request) {
  const guard = await requireAdmin(request);
  if (!guard.authorized) return guard.response;

  try {
    const services = getSystemProviderStatus();
    return NextResponse.json({ services });
  } catch (error: any) {
    console.error("[Admin System Status] Error:", error);
    return NextResponse.json({ error: "Failed to fetch system status" }, { status: 500 });
  }
}
