import { db } from "@/lib/db";
import { WhatsAppProvider, SendWhatsAppParams, WhatsAppResponse } from "./types";

export class MockWhatsAppProvider implements WhatsAppProvider {
  name = "Mock WhatsApp Provider";
  isMock = true;

  async sendMessage(params: SendWhatsAppParams): Promise<WhatsAppResponse> {
    const cleanTo = params.to.replace(/\D/g, "").slice(-10);
    const content = params.message || `Template: ${params.templateName || "default"} | Data: ${JSON.stringify(params.parameters || {})}`;

    console.log(`\n================ [MOCK WHATSAPP] ===============`);
    console.log(`💬 To: +91 ${cleanTo}`);
    console.log(`📨 Message: ${content}`);
    console.log(`================================================\n`);

    try {
      await db.notificationLog.create({
        data: {
          type: "WHATSAPP",
          to: cleanTo,
          message: content,
          status: "SENT",
          metadata: {
            isMock: true,
            templateName: params.templateName,
            parameters: params.parameters,
          },
        },
      });
    } catch (err) {
      console.error("[MockWhatsAppProvider] Failed to log whatsapp notification:", err);
    }

    return {
      success: true,
      messageId: `mock_wa_${Date.now()}`,
    };
  }
}

