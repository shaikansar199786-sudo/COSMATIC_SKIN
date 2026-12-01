import { NextResponse } from "next/server";
import { clearAdminSessionCookie } from "@/lib/admin/session";

export async function POST() {
  try {
    await clearAdminSessionCookie();
    return NextResponse.json({ success: true, message: "Logged out successfully." });
  } catch (error: any) {
    return NextResponse.json({ error: "Failed to logout." }, { status: 500 });
  }
}

export async function DELETE() {
  return POST();
}

