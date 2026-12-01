import { NextResponse } from "next/server";
import { getSystemProviderStatus } from "@/lib/env";

export async function GET() {
  try {
    const services = getSystemProviderStatus();
    return NextResponse.json({ services });
  } catch (error: any) {
    console.error("[Admin System Status] Error:", error);
    return NextResponse.json({ error: "Failed to fetch system status" }, { status: 500 });
  }
}

