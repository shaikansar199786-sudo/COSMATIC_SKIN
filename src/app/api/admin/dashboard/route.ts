import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin/guard";
import { getDashboardData } from "@/features/admin/dashboard/queries";

export async function GET(req: Request) {
  const guard = await requireAdmin(req, { allowedRoles: ["ADMIN", "STAFF"] });
  if (!guard.authorized) return guard.response;

  try {
    const url = new URL(req.url);
    const preset = url.searchParams.get("preset") || "today";
    const startDate = url.searchParams.get("startDate");
    const endDate = url.searchParams.get("endDate");

    const data = await getDashboardData(preset, startDate, endDate);
    return NextResponse.json({ success: true, data });
  } catch (error: any) {
    console.error("Dashboard GET error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to load dashboard data" },
      { status: 500 }
    );
  }
}
