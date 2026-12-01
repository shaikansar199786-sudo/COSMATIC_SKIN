import { WhatsAppProvider } from "./types";
import { MockWhatsAppProvider } from "./mock";
import { CloudApiWhatsAppProvider } from "./cloudapi";

export * from "./types";

const hasRealCredentials =
  Boolean(process.env.WHATSAPP_TOKEN) &&
  Boolean(process.env.WHATSAPP_PHONE_NUMBER_ID) &&
  process.env.WHATSAPP_TOKEN !== "mock" &&
  !process.env.WHATSAPP_TOKEN?.startsWith("dummy");

if (!hasRealCredentials) {
  console.warn("\x1b[33m%s\x1b[0m", "[MOCK] WhatsApp provider active");
}

export const whatsappProvider: WhatsAppProvider = hasRealCredentials
  ? new CloudApiWhatsAppProvider()
  : new MockWhatsAppProvider();

