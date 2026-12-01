export interface SendSmsParams {
  to: string;
  message: string;
  templateId?: string;
  variables?: Record<string, string>;
  otp?: string;
}

export interface SmsResponse {
  success: boolean;
  messageId?: string;
  devOtp?: string;
  error?: string;
}

export interface SmsProvider {
  name: string;
  isMock: boolean;
  sendSms(params: SendSmsParams): Promise<SmsResponse>;
  sendOtp(phone: string, otp: string): Promise<SmsResponse>;
}

