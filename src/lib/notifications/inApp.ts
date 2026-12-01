import { db } from "@/lib/db";

/**
 * Optional email hook: sends via Resend if RESEND_API_KEY is configured,
 * otherwise logs cleanly without throwing.
 */
async function sendEmailIfConfigured(params: {
  to?: string | null;
  subject: string;
  text: string;
}) {
  if (!params.to) return;
  const resendKey = process.env.RESEND_API_KEY;
  if (!resendKey) {
    // Email provider not configured in .env; in-app notification is still delivered.
    console.info(`[Notification Email Skipped - No Provider] To: ${params.to} | ${params.subject}`);
    return;
  }

  try {
    await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: process.env.EMAIL_FROM || "OZELIS <care@ozelis.in>",
        to: [params.to],
        subject: params.subject,
        text: params.text,
      }),
    });
  } catch (err) {
    console.warn("Failed to send notification email:", err);
  }
}

export async function createUserNotification(params: {
  userId: string;
  email?: string | null;
  title: string;
  body: string;
  link?: string;
}) {
  try {
    const notification = await db.notification.create({
      data: {
        userId: params.userId,
        title: params.title,
        body: params.body,
        link: params.link || null,
      },
    });
    await sendEmailIfConfigured({
      to: params.email,
      subject: params.title,
      text: params.body,
    });
    return notification;
  } catch (err) {
    console.error("Failed to create user notification:", err);
    return null;
  }
}

