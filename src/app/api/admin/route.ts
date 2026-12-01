import { NextResponse } from "next/server";

export async function GET() {
  // Placeholder API handler for admin metrics
  return NextResponse.json({
    metrics: { revenue: 0, orders: 0, customers: 0 },
    message: "Admin metrics API placeholder endpoint",
  });
}

