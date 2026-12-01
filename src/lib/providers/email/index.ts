import { EmailProvider } from "./types";
import { MockEmailProvider } from "./mock";
import { ResendEmailProvider } from "./resend";

export * from "./types";

const hasRealCredentials =
  Boolean(process.env.RESEND_API_KEY) &&
  process.env.RESEND_API_KEY !== "mock" &&
  !process.env.RESEND_API_KEY?.startsWith("dummy");

if (!hasRealCredentials) {
  console.warn("\x1b[33m%s\x1b[0m", "[MOCK] Email provider active");
}

export const emailProvider: EmailProvider = hasRealCredentials
  ? new ResendEmailProvider()
  : new MockEmailProvider();

