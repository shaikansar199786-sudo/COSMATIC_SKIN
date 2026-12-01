import { db } from "@/lib/db";
import { EmailProvider, SendEmailParams, EmailResponse } from "./types";

export class MockEmailProvider implements EmailProvider {
  name = "Mock Email Provider";
  isMock = true;

  async sendEmail(params: SendEmailParams): Promise<EmailResponse> {
    console.log(`\n================= [MOCK EMAIL] =================`);
    console.log(`📧 To: ${params.to}`);
    console.log(`📋 Subject: ${params.subject}`);
    console.log(`📝 Preview: ${(params.text || params.html).substring(0, 150)}...`);
    console.log(`================================================\n`);

    try {
      await db.notificationLog.create({
        data: {
          type: "EMAIL",
          to: params.to,
          message: `Subject: ${params.subject}\n\n${params.text || params.html.replace(/<[^>]*>/g, "")}`,
          status: "SENT",
          metadata: {
            isMock: true,
            subject: params.subject,
          },
        },
      });
    } catch (err) {
      console.error("[MockEmailProvider] Failed to log email notification:", err);
    }

    return {
      success: true,
      id: `mock_email_${Date.now()}`,
    };
  }
}

