import { z } from "zod";

const envSchema = z.object({
  DATABASE_URL: z.string().min(1, "DATABASE_URL is required"),
  AUTH_SECRET: z.string().default("ozelis-luxury-secret-key-2026"),
  CRON_SECRET: z.string().default("ozelis_cron_secret_2026"),
  MSG91_AUTH_KEY: z.string().optional(),
  MSG91_TEMPLATE_ID: z.string().optional(),
  MSG91_SENDER_ID: z.string().optional(),
  RAZORPAY_KEY_ID: z.string().optional(),
  RAZORPAY_KEY_SECRET: z.string().optional(),
  RAZORPAY_WEBHOOK_SECRET: z.string().optional(),
  RESEND_API_KEY: z.string().optional(),
  EMAIL_FROM: z.string().optional(),
  WHATSAPP_TOKEN: z.string().optional(),
  WHATSAPP_PHONE_NUMBER_ID: z.string().optional(),
  SHIPROCKET_EMAIL: z.string().optional(),
  SHIPROCKET_PASSWORD: z.string().optional(),
});

export const env = envSchema.parse(process.env);

export function getSystemProviderStatus() {
  const isReal = (val?: string) => Boolean(val && val !== "mock" && !val.startsWith("dummy"));

  return {
    database: {
      name: "Database (PostgreSQL)",
      status: "LIVE" as const,
      isMock: false,
      details: "Connected via Prisma Client to PostgreSQL",
    },
    sms: {
      name: "SMS & OTP (MSG91)",
      status: (isReal(process.env.MSG91_AUTH_KEY) ? "LIVE" : "MOCK") as "LIVE" | "MOCK",
      isMock: !isReal(process.env.MSG91_AUTH_KEY),
      details: isReal(process.env.MSG91_AUTH_KEY)
        ? "Connected to MSG91 API"
        : "Mock SMS Active (Console + NotificationLog, dev bypass 123456)",
    },
    payment: {
      name: "Payment Gateway (Razorpay)",
      status: (isReal(process.env.RAZORPAY_KEY_ID) ? "LIVE" : "MOCK") as "LIVE" | "MOCK",
      isMock: !isReal(process.env.RAZORPAY_KEY_ID),
      details: isReal(process.env.RAZORPAY_KEY_ID)
        ? "Connected to Razorpay API"
        : "Mock Gateway Active (/mock-payment interactive sandbox)",
    },
    email: {
      name: "Email Service (Resend)",
      status: (isReal(process.env.RESEND_API_KEY) ? "LIVE" : "MOCK") as "LIVE" | "MOCK",
      isMock: !isReal(process.env.RESEND_API_KEY),
      details: isReal(process.env.RESEND_API_KEY)
        ? "Connected to Resend API"
        : "Mock Email Active (Console + NotificationLog)",
    },
    whatsapp: {
      name: "WhatsApp Notifications (Meta Cloud API)",
      status: (isReal(process.env.WHATSAPP_TOKEN) ? "LIVE" : "MOCK") as "LIVE" | "MOCK",
      isMock: !isReal(process.env.WHATSAPP_TOKEN),
      details: isReal(process.env.WHATSAPP_TOKEN)
        ? "Connected to Meta Graph API"
        : "Mock WhatsApp Active (Console + NotificationLog)",
    },
    shipping: {
      name: "Logistics & Shipping (Shiprocket)",
      status: (isReal(process.env.SHIPROCKET_EMAIL) ? "LIVE" : "MOCK") as "LIVE" | "MOCK",
      isMock: !isReal(process.env.SHIPROCKET_EMAIL),
      details: isReal(process.env.SHIPROCKET_EMAIL)
        ? "Connected to Shiprocket API"
        : "Mock Express Active (Auto AWB generator on Pack)",
    },
  };
}

export function logStartupSummary() {
  const status = getSystemProviderStatus();
  console.log("\n=======================================================");
  console.log("       OZELIS LUXURY BOTANICALS - SYSTEM STATUS        ");
  console.log("=======================================================");
  for (const [, svc] of Object.entries(status)) {
    const badge = svc.status === "LIVE" ? "\x1b[32m[LIVE]\x1b[0m" : "\x1b[33m[MOCK]\x1b[0m";
    console.log(`${badge} ${svc.name.padEnd(35)} : ${svc.details}`);
  }
  console.log("=======================================================\n");
}

