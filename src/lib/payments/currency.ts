/**
 * Converts an amount in INR rupees to Razorpay paise (integer).
 * Throws if amount is negative or not a finite number.
 */
export function rupeesToPaise(rupees: number): number {
  if (!Number.isFinite(rupees) || rupees < 0) {
    throw new Error(`Invalid rupee amount: ${rupees}`);
  }
  return Math.round(rupees * 100);
}

/**
 * Converts an integer paise amount back to INR rupees.
 */
export function paiseToRupees(paise: number): number {
  if (!Number.isFinite(paise) || paise < 0) {
    throw new Error(`Invalid paise amount: ${paise}`);
  }
  return Math.round(paise) / 100;
}

