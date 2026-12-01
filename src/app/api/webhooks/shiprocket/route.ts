import { NextResponse } from "next/server";

export async function POST(request: Request) {
  // Placeholder webhook receiver for Shiprocket tracking updates
  try {
    const payload = await request.json();
    console.log("Shiprocket webhook received:", payload);
    return NextResponse.json({ received: true });
  } catch (error) {
    return NextResponse.json({ error: "Invalid webhook payload" }, { status: 400 });
  }
}

