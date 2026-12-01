export interface SendEmailParams {
  to: string;
  subject: string;
  html: string;
  text?: string;
  from?: string;
}

export interface EmailResponse {
  success: boolean;
  id?: string;
  error?: string;
}

export interface EmailProvider {
  name: string;
  isMock: boolean;
  sendEmail(params: SendEmailParams): Promise<EmailResponse>;
}

