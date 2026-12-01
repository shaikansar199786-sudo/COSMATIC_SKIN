export interface CreateOrderParams {
  amount: number; // in paise
  currency?: string;
  receipt: string;
  notes?: Record<string, string>;
}

export interface GatewayOrder {
  id: string;
  amount: number;
  currency: string;
  receipt: string;
  status: string;
  isMock: boolean;
  keyId?: string;
}

export interface VerifyPaymentParams {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

export interface PaymentProvider {
  name: string;
  isMock: boolean;
  createOrder(params: CreateOrderParams): Promise<GatewayOrder>;
  verifyPayment(params: VerifyPaymentParams): boolean;
  verifyWebhookSignature(payload: string, signature: string): boolean;
}

