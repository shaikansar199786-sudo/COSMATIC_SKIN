import { NextResponse } from "next/server";

export async function POST(request: Request) {
  // Placeholder webhook receiver for Razorpay payment captured/failed events
  try {
    const payload = await request.json();
    console.log("Razorpay webhook received:", payload);
    return NextResponse.json({ received: true });
  } catch (error) {
    return NextResponse.json({ error: "Invalid webhook payload" }, { status: 400 });
  }
}

