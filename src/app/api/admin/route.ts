import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin/guard";

export async function GET(request: Request) {
  const guard = await requireAdmin(request);
  if (!guard.authorized) return guard.response;

  // Placeholder API handler for admin metrics
  return NextResponse.json({
    metrics: { revenue: 0, orders: 0, customers: 0 },
    message: "Admin metrics API placeholder endpoint",
  });
}
