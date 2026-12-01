import { NextResponse } from "next/server";
import { getCurrentUser, clearSessionCookie } from "@/lib/auth/session";

export async function GET() {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json({ user: null });
    }

    return NextResponse.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email?.startsWith("guest_") ? "" : user.email,
        phone: user.phone,
        role: "CUSTOMER",
        gender: user.gender || "",
        dateOfBirth: user.dob || "",
        skinType: user.skinType || "",
        marketingConsent: user.marketingConsent || false,
        addresses: user.addresses || [],
      },
    });
  } catch (error: any) {
    console.error("Session check error:", error);
    return NextResponse.json({ user: null });
  }
}

export async function DELETE() {
  try {
    await clearSessionCookie();
    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Logout error:", error);
    return NextResponse.json({ error: "Failed to logout" }, { status: 500 });
  }
}
