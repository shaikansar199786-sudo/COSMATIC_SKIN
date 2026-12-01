import { PaymentProvider } from "./types";
import { MockPaymentProvider } from "./mock";
import { RazorpayPaymentProvider } from "./razorpay";

export * from "./types";

const hasRealCredentials =
  Boolean(process.env.RAZORPAY_KEY_ID) &&
  Boolean(process.env.RAZORPAY_KEY_SECRET) &&
  process.env.RAZORPAY_KEY_ID !== "mock" &&
  !process.env.RAZORPAY_KEY_ID?.startsWith("dummy");

if (!hasRealCredentials) {
  console.warn("\x1b[33m%s\x1b[0m", "[MOCK] Payment provider active");
}

export const paymentProvider: PaymentProvider = hasRealCredentials
  ? new RazorpayPaymentProvider()
  : new MockPaymentProvider();

