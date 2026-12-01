import { ShippingProvider } from "./types";
import { MockShippingProvider } from "./mock";
import { ShiprocketShippingProvider } from "./shiprocket";

export * from "./types";

const hasRealCredentials =
  Boolean(process.env.SHIPROCKET_EMAIL) &&
  Boolean(process.env.SHIPROCKET_PASSWORD) &&
  process.env.SHIPROCKET_EMAIL !== "mock" &&
  !process.env.SHIPROCKET_EMAIL?.startsWith("dummy");

if (!hasRealCredentials) {
  console.warn("\x1b[33m%s\x1b[0m", "[MOCK] Shipping provider active");
}

export const shippingProvider: ShippingProvider = hasRealCredentials
  ? new ShiprocketShippingProvider()
  : new MockShippingProvider();

