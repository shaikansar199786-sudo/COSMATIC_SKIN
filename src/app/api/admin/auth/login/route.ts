import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";
import {
  setAdminSessionCookie,
  checkAdminRateLimit,
  recordFailedAdminAttempt,
  resetAdminRateLimit,
} from "@/lib/admin/session";
import { getDefaultPathForStaff } from "@/lib/admin/permissions";

export async function POST(req: Request) {
  try {
    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      req.headers.get("x-real-ip") ||
      "127.0.0.1";
    const userAgent = req.headers.get("user-agent") || "Unknown Device";

    // 1. Rate limiting check (5 attempts per 15 minutes)
    const rateLimit = checkAdminRateLimit(ip);
    if (!rateLimit.allowed) {
      return NextResponse.json(
        {
          error: `Too many failed login attempts. Locked out for ${rateLimit.lockoutMinutesRemaining} minute(s). Please try again later.`,
          lockedOut: true,
          lockoutMinutes: rateLimit.lockoutMinutesRemaining,
        },
        { status: 429 }
      );
    }

    const body = await req.json();
    const { email, password } = body;

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required." },
        { status: 400 }
      );
    }

    const cleanEmail = email.trim().toLowerCase();

    // 2. Query AdminUser table exclusively
    const admin = await db.adminUser.findUnique({
      where: { email: cleanEmail },
    });

    if (!admin || !admin.isActive) {
      recordFailedAdminAttempt(ip);
      const updatedLimit = checkAdminRateLimit(ip);
      return NextResponse.json(
        {
          error: "Invalid email or password.",
          remainingAttempts: updatedLimit.remainingAttempts,
        },
        { status: 401 }
      );
    }

    // 3. Verify password hash using bcrypt
    const isValidPassword = bcrypt.compareSync(password, admin.passwordHash);

    if (!isValidPassword) {
      recordFailedAdminAttempt(ip);
      const updatedLimit = checkAdminRateLimit(ip);
      return NextResponse.json(
        {
          error: "Invalid email or password.",
          remainingAttempts: updatedLimit.remainingAttempts,
        },
        { status: 401 }
      );
    }

    // 4. Successful login: reset rate limiter
    resetAdminRateLimit(ip);

    // Update lastLoginAt and record AdminLoginHistory
    try {
      await Promise.all([
        db.adminUser.update({
          where: { id: admin.id },
          data: { lastLoginAt: new Date() },
        }),
        db.adminLoginHistory.create({
          data: {
            adminId: admin.id,
            ip,
            userAgent,
            loggedInAt: new Date(),
          },
        }),
      ]);
    } catch (logErr) {
      console.error("Failed to record admin login history:", logErr);
    }

    // 5. Issue dedicated "ozelis_admin_session" cookie (8-hour strict httpOnly)
    await setAdminSessionCookie({
      adminId: admin.id,
      email: admin.email,
      name: admin.name,
      role: admin.role,
      createdAt: Date.now(),
    });

    let redirectTo = "/admin";
    if (admin.role === "STAFF") {
      const perms = await db.pagePermission.findMany({
        where: { userId: admin.id },
        select: { pageKey: true },
      });
      const staffPath = getDefaultPathForStaff(perms.map((p) => p.pageKey));
      if (staffPath) redirectTo = staffPath;
    }

    return NextResponse.json({
      success: true,
      redirectTo,
      admin: {
        id: admin.id,
        name: admin.name,
        email: admin.email,
        role: admin.role,
      },
    });
  } catch (error: any) {
    console.error("Admin login error:", error);
    return NextResponse.json(
      { error: "Internal server error during admin authentication." },
      { status: 500 }
    );
  }
}

