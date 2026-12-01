import { SmsProvider, SendSmsParams, SmsResponse } from "./types";
import { db } from "@/lib/db";

export class Msg91SmsProvider implements SmsProvider {
  name = "MSG91";
  isMock = false;

  private authKey: string;
  private templateId?: string;
  private senderId?: string;

  constructor() {
    this.authKey = process.env.MSG91_AUTH_KEY || "";
    this.templateId = process.env.MSG91_TEMPLATE_ID;
    this.senderId = process.env.MSG91_SENDER_ID;
  }

  async sendSms(params: SendSmsParams): Promise<SmsResponse> {
    const cleanTo = params.to.replace(/\D/g, "").slice(-10);
    try {
      const response = await fetch("https://control.msg91.com/api/v5/flow/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          authkey: this.authKey,
        },
        body: JSON.stringify({
          template_id: params.templateId || this.templateId,
          short_url: "0",
          recipients: [
            {
              mobiles: `91${cleanTo}`,
              ...params.variables,
              otp: params.otp,
            },
          ],
        }),
      });

      const data = await response.json();
      const isSuccess = response.ok && data.type !== "error";

      await db.notificationLog.create({
        data: {
          type: "SMS",
          to: cleanTo,
          message: params.message,
          status: isSuccess ? "SENT" : "FAILED",
          error: isSuccess ? null : JSON.stringify(data),
          metadata: {
            provider: "MSG91",
            templateId: params.templateId || this.templateId,
          },
        },
      });

      if (!isSuccess) {
        return { success: false, error: data.message || "Failed to send SMS via MSG91" };
      }

      return {
        success: true,
        messageId: data.message_id || `msg91_${Date.now()}`,
      };
    } catch (err: any) {
      console.error("[Msg91SmsProvider] Error:", err);
      return { success: false, error: err.message || "MSG91 network error" };
    }
  }

  async sendOtp(phone: string, otp: string): Promise<SmsResponse> {
    const cleanTo = phone.replace(/\D/g, "").slice(-10);
    try {
      const templateId = process.env.MSG91_TEMPLATE_ID || "";
      const url = `https://control.msg91.com/api/v5/otp?template_id=${templateId}&mobile=91${cleanTo}&authkey=${this.authKey}&otp=${otp}`;

      const response = await fetch(url, { method: "POST" });
      const data = await response.json();
      const isSuccess = response.ok && data.type !== "error";

      await db.notificationLog.create({
        data: {
          type: "SMS",
          to: cleanTo,
          message: `OTP Code: ${otp}`,
          status: isSuccess ? "SENT" : "FAILED",
          error: isSuccess ? null : JSON.stringify(data),
          metadata: { provider: "MSG91" },
        },
      });

      return {
        success: isSuccess,
        messageId: data.message_id || `msg91_${Date.now()}`,
        error: isSuccess ? undefined : data.message,
      };
    } catch (err: any) {
      console.error("[Msg91SmsProvider] sendOtp Error:", err);
      return { success: false, error: err.message };
    }
  }
}

