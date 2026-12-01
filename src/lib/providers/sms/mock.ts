import { db } from "@/lib/db";
import { SmsProvider, SendSmsParams, SmsResponse } from "./types";

export class MockSmsProvider implements SmsProvider {
  name = "Mock SMS Provider";
  isMock = true;

  async sendSms(params: SendSmsParams): Promise<SmsResponse> {
    const cleanTo = params.to.replace(/\D/g, "").slice(-10);
    console.log(`\n================== [MOCK SMS] ==================`);
    console.log(`📱 To: +91 ${cleanTo}`);
    console.log(`💬 Message: ${params.message}`);
    if (params.otp) {
      console.log(`🔑 OTP Code: ${params.otp}`);
    }
    console.log(`================================================\n`);

    try {
      await db.notificationLog.create({
        data: {
          type: "SMS",
          to: cleanTo,
          message: params.message,
          status: "SENT",
          metadata: {
            isMock: true,
            templateId: params.templateId,
            otp: params.otp,
          },
        },
      });
    } catch (err) {
      console.error("[MockSmsProvider] Failed to write notification log:", err);
    }

    return {
      success: true,
      messageId: `mock_sms_${Date.now()}`,
      devOtp: process.env.NODE_ENV !== "production" ? params.otp : undefined,
    };
  }

  async sendOtp(phone: string, otp: string): Promise<SmsResponse> {
    const message = `Your OZELIS verification code is ${otp}. Valid for 5 minutes. Do not share this OTP with anyone.`;
    return this.sendSms({
      to: phone,
      message,
      otp,
    });
  }
}

