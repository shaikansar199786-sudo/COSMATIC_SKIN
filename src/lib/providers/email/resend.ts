import { db } from "@/lib/db";
import { EmailProvider, SendEmailParams, EmailResponse } from "./types";

export class ResendEmailProvider implements EmailProvider {
  name = "Resend";
  isMock = false;

  private apiKey: string;
  private defaultFrom: string;

  constructor() {
    this.apiKey = process.env.RESEND_API_KEY || "";
    this.defaultFrom = process.env.EMAIL_FROM || "OZELIS <care@ozelis.in>";
  }

  async sendEmail(params: SendEmailParams): Promise<EmailResponse> {
    try {
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify({
          from: params.from || this.defaultFrom,
          to: params.to,
          subject: params.subject,
          html: params.html,
          text: params.text,
        }),
      });

      const data = await response.json();
      const isSuccess = response.ok;

      await db.notificationLog.create({
        data: {
          type: "EMAIL",
          to: params.to,
          message: `Subject: ${params.subject}\n\n${params.text || params.html.replace(/<[^>]*>/g, "")}`,
          status: isSuccess ? "SENT" : "FAILED",
          error: isSuccess ? null : JSON.stringify(data),
          metadata: { provider: "Resend", subject: params.subject },
        },
      });

      if (!isSuccess) {
        return { success: false, error: data.message || "Failed to send email via Resend" };
      }

      return { success: true, id: data.id };
    } catch (err: any) {
      console.error("[ResendEmailProvider] Error:", err);
      return { success: false, error: err.message || "Email network error" };
    }
  }
}

