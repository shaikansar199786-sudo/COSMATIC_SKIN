import { NextResponse } from "next/server";
import { verifyOtp } from "@/lib/auth/otp";
import { setSessionCookie } from "@/lib/auth/session";
import { db } from "@/lib/db";

export async function POST(req: Request) {
  try {
    const { phone, otp, mode = "login", profile } = await req.json();

    if (!phone || !otp) {
      return NextResponse.json(
        { error: "Phone number and 6-digit OTP are required" },
        { status: 400 }
      );
    }

    const cleanPhone = phone.replace(/\D/g, "").slice(-10);

    // Block admin accounts from customer authentication
    if (cleanPhone === "9999999999") {
      return NextResponse.json(
        { error: "Administrative accounts must log in via the dedicated portal at /admin/login." },
        { status: 403 }
      );
    }

    const verification = await verifyOtp(cleanPhone, otp);

    if (!verification.success) {
      return NextResponse.json(
        {
          error: verification.error,
          remainingAttempts: verification.remainingAttempts,
        },
        { status: 400 }
      );
    }

    // Find user in database
    let user = await db.user.findFirst({
      where: {
        OR: [{ phone: cleanPhone }, { phone: `+91${cleanPhone}` }],
      },
      include: {
        addresses: {
          orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }],
        },
      },
    });

    if (mode === "login" && (!user || (!user.name && user.email?.startsWith("guest_")))) {
      return NextResponse.json(
        { error: "No account found. Please Sign Up", notFound: true },
        { status: 404 }
      );
    }

    // SIGNUP MODE: Create or update user with complete profile data
    const dobStr = profile?.dateOfBirth ? String(profile.dateOfBirth) : null;

    if (mode === "signup" || !user) {
      const name = profile?.name?.trim() || "";
      const email = profile?.email?.trim().toLowerCase() || `user_${cleanPhone}@ozelis.in`;

      if (user) {
        user = await db.user.update({
          where: { id: user.id },
          data: {
            name: name || user.name,
            email: user.email?.startsWith("guest_") ? email : user.email,
            phone: user.phone || cleanPhone,
            gender: profile?.gender || user.gender,
            dob: dobStr || user.dob,
            skinType: profile?.skinType || user.skinType,
            marketingConsent: profile?.marketingConsent !== undefined ? Boolean(profile.marketingConsent) : user.marketingConsent,
          },
          include: {
            addresses: {
              orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }],
            },
          },
        });
      } else {
        user = await db.user.create({
          data: {
            phone: cleanPhone,
            email,
            name,
            gender: profile?.gender || null,
            dob: dobStr,
            skinType: profile?.skinType || null,
            marketingConsent: Boolean(profile?.marketingConsent),
          },
          include: {
            addresses: {
              orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }],
            },
          },
        });
      }
    }

    if (!user) {
      return NextResponse.json({ error: "Failed to establish user account" }, { status: 500 });
    }

    if (user.isBlocked) {
      return NextResponse.json(
        { error: "This account has been suspended. Please contact customer support." },
        { status: 403 }
      );
    }

    // Record login history and update lastLoginAt
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "127.0.0.1";
    const userAgent = req.headers.get("user-agent") || "Unknown Device";

    try {
      await Promise.all([
        db.user.update({
          where: { id: user.id },
          data: { lastLoginAt: new Date() },
        }),
        db.loginHistory.create({
          data: {
            userId: user.id,
            ip,
            userAgent,
            loggedInAt: new Date(),
          },
        }),
      ]);
    } catch (logErr) {
      console.error("Failed to record login history:", logErr);
    }

    // Set 30-day session cookie
    await setSessionCookie({
      userId: user.id,
      phone: cleanPhone,
      role: "CUSTOMER",
      createdAt: Date.now(),
    });

    return NextResponse.json({
      success: true,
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
    console.error("OTP verification error:", error);
    return NextResponse.json(
      { error: "Failed to verify OTP. Please try again." },
      { status: 500 }
    );
  }
}
