import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import { db } from "@/lib/db";

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { name, email, gender, dateOfBirth, skinType, marketingConsent } = await req.json();

    if (!name || !name.trim()) {
      return NextResponse.json(
        { error: "Name is required" },
        { status: 400 }
      );
    }

    let cleanEmail = user.email;
    if (email && email.trim()) {
      const trimmedEmail = email.trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
        return NextResponse.json(
          { error: "Please enter a valid email address" },
          { status: 400 }
        );
      }

      const existing = await db.user.findFirst({
        where: {
          email: trimmedEmail,
          id: { not: user.id },
        },
      });

      if (existing) {
        return NextResponse.json(
          { error: "This email is already associated with another account" },
          { status: 400 }
        );
      }

      cleanEmail = trimmedEmail;
    }

    const dob = dateOfBirth ? String(dateOfBirth) : (dateOfBirth === "" ? null : undefined);

    const updated = await db.user.update({
      where: { id: user.id },
      data: {
        name: name.trim(),
        email: cleanEmail,
        ...(gender !== undefined && { gender }),
        ...(dob !== undefined && { dob }),
        ...(skinType !== undefined && { skinType }),
        ...(marketingConsent !== undefined && { marketingConsent: Boolean(marketingConsent) }),
      },
      include: {
        addresses: {
          orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }],
        },
      },
    });

    return NextResponse.json({
      success: true,
      user: {
        id: updated.id,
        name: updated.name,
        email: updated.email?.startsWith("guest_") ? "" : updated.email,
        phone: updated.phone,
        role: "CUSTOMER",
        gender: updated.gender || "",
        dateOfBirth: updated.dob || "",
        skinType: updated.skinType || "",
        marketingConsent: updated.marketingConsent || false,
        addresses: updated.addresses || [],
      },
    });
  } catch (error: any) {
    console.error("Profile update error:", error);
    return NextResponse.json(
      { error: "Failed to update profile. Please try again." },
      { status: 500 }
    );
  }
}
