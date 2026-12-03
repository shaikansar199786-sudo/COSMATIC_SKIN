import type { Payment } from "@/generated/client2";

/**
 * Picks the primary payment row for an order (prefers non-WALLET gateway
 * payment such as RAZORPAY/COD/MOCK when present, otherwise the first row).
 */
export function getPrimaryPayment<T extends Pick<Payment, "method" | "gateway">>(
  payments?: T[] | null
): T | null {
  if (!payments || payments.length === 0) return null;
  return (
    payments.find((p) => p.method !== "WALLET" && p.gateway !== "WALLET") ||
    payments[0]
  );
}

