import { createHmac } from "crypto";
import { PaymentProvider, CreateOrderParams, GatewayOrder, VerifyPaymentParams } from "./types";

export class RazorpayPaymentProvider implements PaymentProvider {
  name = "Razorpay";
  isMock = false;

  private keyId: string;
  private keySecret: string;
  private webhookSecret: string;

  constructor() {
    this.keyId = process.env.RAZORPAY_KEY_ID || "";
    this.keySecret = process.env.RAZORPAY_KEY_SECRET || "";
    this.webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET || "";
  }

  async createOrder(params: CreateOrderParams): Promise<GatewayOrder> {
    const authHeader = Buffer.from(`${this.keyId}:${this.keySecret}`).toString("base64");
    
    const response = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Basic ${authHeader}`,
      },
      body: JSON.stringify({
        amount: params.amount,
        currency: params.currency || "INR",
        receipt: params.receipt,
        notes: params.notes,
        payment_capture: 1,
      }),
    });

    if (!response.ok) {
      const err = await response.json();
      throw new Error(err.error?.description || "Failed to create Razorpay order");
    }

    const data = await response.json();
    return {
      id: data.id,
      amount: data.amount,
      currency: data.currency,
      receipt: data.receipt,
      status: data.status,
      isMock: false,
      keyId: this.keyId,
    };
  }

  verifyPayment(params: VerifyPaymentParams): boolean {
    try {
      const expectedSignature = createHmac("sha256", this.keySecret)
        .update(`${params.razorpay_order_id}|${params.razorpay_payment_id}`)
        .digest("hex");

      return expectedSignature === params.razorpay_signature;
    } catch (err) {
      console.error("[RazorpayPaymentProvider] verifyPayment error:", err);
      return false;
    }
  }

  verifyWebhookSignature(payload: string, signature: string): boolean {
    try {
      if (!this.webhookSecret) return false;
      const expectedSignature = createHmac("sha256", this.webhookSecret)
        .update(payload)
        .digest("hex");

      return expectedSignature === signature;
    } catch (err) {
      console.error("[RazorpayPaymentProvider] verifyWebhookSignature error:", err);
      return false;
    }
  }

  async getPayment(paymentId: string): Promise<{
    id: string;
    status: string;
    amount: number;
    currency: string;
    captured: boolean;
  }> {
    if (!this.keyId || !this.keySecret) {
      throw new Error("Razorpay credentials are not configured on the server.");
    }
    const authHeader = Buffer.from(`${this.keyId}:${this.keySecret}`).toString("base64");
    const response = await fetch(
      `https://api.razorpay.com/v1/payments/${encodeURIComponent(paymentId)}`,
      {
        method: "GET",
        headers: { Authorization: `Basic ${authHeader}` },
      }
    );
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data?.error?.description || "Failed to fetch Razorpay payment details.");
    }
    return data;
  }

  async createRefund(params: {
    paymentId: string;
    amountPaise: number;
    speed?: "normal" | "optimum";
    receipt?: string;
    notes?: Record<string, string>;
  }): Promise<{
    id: string;
    amount: number;
    status: string;
    speed_requested?: string;
    speed_processed?: string;
  }> {
    if (!this.keyId || !this.keySecret) {
      throw new Error("Razorpay credentials are not configured on the server.");
    }
    const authHeader = Buffer.from(`${this.keyId}:${this.keySecret}`).toString("base64");
    const response = await fetch(
      `https://api.razorpay.com/v1/payments/${encodeURIComponent(params.paymentId)}/refund`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Basic ${authHeader}`,
        },
        body: JSON.stringify({
          amount: params.amountPaise,
          speed: params.speed || "normal",
          receipt: params.receipt,
          notes: params.notes,
        }),
      }
    );
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data?.error?.description || "Razorpay refund request failed.");
    }
    return data;
  }
}

