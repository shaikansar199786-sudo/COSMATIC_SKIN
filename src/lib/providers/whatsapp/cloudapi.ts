import { db } from "@/lib/db";
import { WhatsAppProvider, SendWhatsAppParams, WhatsAppResponse } from "./types";

export class CloudApiWhatsAppProvider implements WhatsAppProvider {
  name = "Meta Cloud API";
  isMock = false;

  private token: string;
  private phoneNumberId: string;

  constructor() {
    this.token = process.env.WHATSAPP_TOKEN || "";
    this.phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID || "";
  }

  async sendMessage(params: SendWhatsAppParams): Promise<WhatsAppResponse> {
    const cleanTo = params.to.replace(/\D/g, "").slice(-10);
    const content = params.message || `Template: ${params.templateName || "default"}`;

    try {
      const url = `https://graph.facebook.com/v18.0/${this.phoneNumberId}/messages`;
      
      let payload: any;
      if (params.templateName) {
        payload = {
          messaging_product: "whatsapp",
          to: `91${cleanTo}`,
          type: "template",
          template: {
            name: params.templateName,
            language: { code: "en" },
          },
        };
      } else {
        payload = {
          messaging_product: "whatsapp",
          recipient_type: "individual",
          to: `91${cleanTo}`,
          type: "text",
          text: { preview_url: false, body: params.message },
        };
      }

      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${this.token}`,
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      const isSuccess = response.ok;

      await db.notificationLog.create({
        data: {
          type: "WHATSAPP",
          to: cleanTo,
          message: content,
          status: isSuccess ? "SENT" : "FAILED",
          error: isSuccess ? null : JSON.stringify(data),
          metadata: { provider: "Meta Cloud API" },
        },
      });

      if (!isSuccess) {
        return { success: false, error: data.error?.message || "WhatsApp sending failed" };
      }

      return {
        success: true,
        messageId: data.messages?.[0]?.id || `wa_${Date.now()}`,
      };
    } catch (err: any) {
      console.error("[CloudApiWhatsAppProvider] Error:", err);
      return { success: false, error: err.message || "WhatsApp network error" };
    }
  }
}

