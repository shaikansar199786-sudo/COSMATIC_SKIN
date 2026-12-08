import crypto from "crypto";
import { db } from "@/lib/db";
import { smsProvider } from "@/lib/providers/sms";

const MAX_HOURLY_REQUESTS = 5;
const MAX_VERIFY_ATTEMPTS = 5;
const OTP_EXPIRY_MS = 5 * 60 * 1000; // 5 minutes
const RESEND_COOLDOWN_MS = 30 * 1000; // 30 seconds

export function hashOtp(code: string): string {
  const c: any = typeof (crypto as any)?.createHash === "function"
    ? crypto
    : (crypto as any)?.default || require("crypto");
  return c.createHash("sha256").update(code.trim()).digest("hex");
}

export async function generateAndSaveOtp(phone: string): Promise<{
  success: boolean;
  code?: string;
  devOtp?: string;
  error?: string;
  retryAfterSeconds?: number;
}> {
  const cleanPhone = phone.replace(/\D/g, "").slice(-10);

  if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
    return { success: false, error: "Please enter a valid 10-digit Indian mobile number" };
  }

  const now = new Date();
  const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000);

  // 1. Check Hourly Limit: Max 5 sends per hour per phone
  const hourlyCount = await db.otp.count({
    where: {
      phone: cleanPhone,
      createdAt: { gte: oneHourAgo },
    },
  });

  if (hourlyCount >= MAX_HOURLY_REQUESTS) {
    const oldestInHour = await db.otp.findFirst({
      where: {
        phone: cleanPhone,
        createdAt: { gte: oneHourAgo },
      },
      orderBy: { createdAt: "asc" },
    });

    const resetMs = oldestInHour
      ? oldestInHour.createdAt.getTime() + 60 * 60 * 1000 - now.getTime()
      : 60 * 60 * 1000;
    const waitMinutes = Math.ceil(Math.max(1, resetMs / (60 * 1000)));

    return {
      success: false,
      error: `Too many OTP requests. Please wait ${waitMinutes} minutes.`,
      retryAfterSeconds: Math.ceil(resetMs / 1000),
    };
  }

  // 2. Check 30-second resend cooldown
  const latestOtp = await db.otp.findFirst({
    where: { phone: cleanPhone },
    orderBy: { createdAt: "desc" },
  });

  if (latestOtp) {
    const elapsed = now.getTime() - latestOtp.createdAt.getTime();
    if (elapsed < RESEND_COOLDOWN_MS) {
      const waitSeconds = Math.ceil((RESEND_COOLDOWN_MS - elapsed) / 1000);
      return {
        success: false,
        error: `Please wait ${waitSeconds}s before requesting a new OTP`,
        retryAfterSeconds: waitSeconds,
      };
    }
  }

  // 3. Generate 6-digit cryptographically random code
  const code = crypto.randomInt(100000, 1000000).toString();
  const codeHash = hashOtp(code);
  const expiresAt = new Date(now.getTime() + OTP_EXPIRY_MS);

  // 4. Save to DB
  await db.otp.create({
    data: {
      phone: cleanPhone,
      codeHash,
      attempts: 0,
      expiresAt,
    },
  });

  // 5. Send via SMS Provider (Mock or MSG91)
  const smsResult = await smsProvider.sendOtp(cleanPhone, code);

  return {
    success: true,
    code: smsResult.devOtp || code,
    devOtp: smsResult.devOtp || (process.env.NODE_ENV !== "production" ? code : undefined),
  };
}

export async function verifyOtp(
  phone: string,
  userCode: string
): Promise<{ success: boolean; error?: string; remainingAttempts?: number }> {
  const cleanPhone = phone.replace(/\D/g, "").slice(-10);
  const trimmedCode = userCode.trim();

  // DEV/MOCK BYPASS: In mock mode, the code 123456 always works in development
  if (process.env.NODE_ENV !== "production" && trimmedCode === "123456") {
    console.log(`[OZELIS OTP] Development mock bypass used for +91 ${cleanPhone}`);
    return { success: true };
  }

  const record = await db.otp.findFirst({
    where: { phone: cleanPhone },
    orderBy: { createdAt: "desc" },
  });

  if (!record) {
    return { success: false, error: "No OTP found. Please request a new OTP." };
  }

  const now = new Date();

  // Check Expiry
  if (now > record.expiresAt) {
    return { success: false, error: "OTP expired. Please request a new one." };
  }

  // Check Max Attempts
  if (record.attempts >= MAX_VERIFY_ATTEMPTS) {
    return {
      success: false,
      error: "Too many incorrect attempts. Please request a new OTP.",
      remainingAttempts: 0,
    };
  }

  // Verify Hashed Code
  const incomingHash = hashOtp(trimmedCode);
  if (incomingHash !== record.codeHash) {
    const updatedAttempts = record.attempts + 1;
    await db.otp.update({
      where: { id: record.id },
      data: { attempts: updatedAttempts },
    });

    const remaining = MAX_VERIFY_ATTEMPTS - updatedAttempts;
    if (remaining <= 0) {
      return {
        success: false,
        error: "Too many incorrect attempts. Please request a new OTP.",
        remainingAttempts: 0,
      };
    }

    return {
      success: false,
      error: `Invalid OTP. ${remaining} attempt${remaining === 1 ? "" : "s"} remaining.`,
      remainingAttempts: remaining,
    };
  }

  // Verification successful: Delete or invalidate the OTP record
  await db.otp.delete({ where: { id: record.id } }).catch(() => {});

  return { success: true };
}
