export interface SendWhatsAppParams {
  to: string;
  templateName?: string;
  parameters?: Record<string, string>;
  message?: string;
}

export interface WhatsAppResponse {
  success: boolean;
  messageId?: string;
  error?: string;
}

export interface WhatsAppProvider {
  name: string;
  isMock: boolean;
  sendMessage(params: SendWhatsAppParams): Promise<WhatsAppResponse>;
}

