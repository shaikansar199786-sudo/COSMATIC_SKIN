import { NextResponse } from "next/server";
import { generateAndSaveOtp } from "@/lib/auth/otp";
import { db } from "@/lib/db";

export async function POST(req: Request) {
  try {
    const { phone, mode = "login", email } = await req.json();

    if (!phone) {
      return NextResponse.json(
        { error: "Phone number is required" },
        { status: 400 }
      );
    }

    const cleanPhone = phone.replace(/\D/g, "").slice(-10);
    if (cleanPhone.length !== 10) {
      return NextResponse.json(
        { error: "Please enter a valid 10-digit Indian mobile number" },
        { status: 400 }
      );
    }

    const cleanEmail = email ? email.trim().toLowerCase() : "";

    // Block admin credentials from customer authentication
    if (
      cleanPhone === "9999999999" ||
      cleanEmail === "admin@ozelis.com" ||
      cleanEmail === "admin@ozelis.in"
    ) {
      return NextResponse.json(
        { error: "Administrative accounts must log in via the dedicated portal at /admin/login." },
        { status: 403 }
      );
    }

    // MODE 1: LOGIN (Existing users only)
    if (mode === "login") {
      const existingUser = await db.user.findFirst({
        where: {
          OR: [{ phone: cleanPhone }, { phone: `+91${cleanPhone}` }],
        },
      });

      // If user does not exist or has no name and only temporary guest email
      if (!existingUser || (!existingUser.name && existingUser.email?.startsWith("guest_"))) {
        return NextResponse.json(
          {
            success: false,
            error: "No account found. Please Sign Up",
            notFound: true,
            phone: cleanPhone,
          },
          { status: 200 }
        );
      }
    }

    // MODE 2: SIGN UP (New users only)
    if (mode === "signup") {
      if (cleanEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
        return NextResponse.json(
          { error: "Please enter a valid email address" },
          { status: 400 }
        );
      }

      const existingPhoneAccount = await db.user.findFirst({
        where: {
          OR: [{ phone: cleanPhone }, { phone: `+91${cleanPhone}` }],
        },
      });

      // If a registered account already exists with this mobile number
      if (
        existingPhoneAccount &&
        (existingPhoneAccount.name || !existingPhoneAccount.email?.startsWith("guest_"))
      ) {
        return NextResponse.json(
          {
            success: false,
            error: "Account already exists. Please Login",
            alreadyExists: true,
            phone: cleanPhone,
          },
          { status: 200 }
        );
      }

      // Check if email is already used by a different registered account
      if (cleanEmail) {
        const existingEmailAccount = await db.user.findFirst({
          where: {
            email: cleanEmail,
            ...(existingPhoneAccount ? { id: { not: existingPhoneAccount.id } } : {}),
          },
        });

        if (
          existingEmailAccount &&
          (existingEmailAccount.name || !existingEmailAccount.email?.startsWith("guest_"))
        ) {
          return NextResponse.json(
            {
              success: false,
              error: "This email is already registered with another mobile number. Please use a different email or log in with that number.",
            },
            { status: 400 }
          );
        }
      }
    }

    // Generate & Save OTP with DB Rate-Limiting
    const result = await generateAndSaveOtp(cleanPhone);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error, retryAfterSeconds: result.retryAfterSeconds },
        { status: 429 }
      );
    }

    return NextResponse.json({
      success: true,
      message: `OTP sent successfully to +91 ${cleanPhone}`,
      devOtp: result.devOtp,
      debugOtp: result.devOtp,
    });
  } catch (error: any) {
    console.error("OTP send error:", error);
    return NextResponse.json(
      { error: "Failed to send OTP. Please try again." },
      { status: 500 }
    );
  }
}
