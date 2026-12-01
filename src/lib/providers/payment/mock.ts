import { PaymentProvider, CreateOrderParams, GatewayOrder, VerifyPaymentParams } from "./types";

export class MockPaymentProvider implements PaymentProvider {
  name = "Mock Razorpay Provider";
  isMock = true;

  async createOrder(params: CreateOrderParams): Promise<GatewayOrder> {
    const fakeOrderId = `order_mock_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    console.log(`\n================ [MOCK PAYMENT] ================`);
    console.log(`💳 Created Mock Order: ${fakeOrderId}`);
    console.log(`💰 Amount: Rs. ${(params.amount / 100).toFixed(2)} (${params.amount} paise)`);
    console.log(`📄 Receipt: ${params.receipt}`);
    console.log(`================================================\n`);

    return {
      id: fakeOrderId,
      amount: params.amount,
      currency: params.currency || "INR",
      receipt: params.receipt,
      status: "created",
      isMock: true,
      keyId: "rzp_mock_test_key",
    };
  }

  verifyPayment(params: VerifyPaymentParams): boolean {
    console.log(`[MockPaymentProvider] Verifying mock payment for order ${params.razorpay_order_id} - Approved`);
    return true;
  }

  verifyWebhookSignature(payload: string, signature: string): boolean {
    console.log(`[MockPaymentProvider] Verifying mock webhook signature - Approved`);
    return true;
  }
}

