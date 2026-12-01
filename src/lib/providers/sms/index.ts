import { SmsProvider } from "./types";
import { MockSmsProvider } from "./mock";
import { Msg91SmsProvider } from "./msg91";

export * from "./types";

const hasRealCredentials =
  Boolean(process.env.MSG91_AUTH_KEY) &&
  process.env.MSG91_AUTH_KEY !== "mock" &&
  !process.env.MSG91_AUTH_KEY?.startsWith("dummy");

if (!hasRealCredentials) {
  console.warn("\x1b[33m%s\x1b[0m", "[MOCK] SMS provider active");
}

export const smsProvider: SmsProvider = hasRealCredentials
  ? new Msg91SmsProvider()
  : new MockSmsProvider();

