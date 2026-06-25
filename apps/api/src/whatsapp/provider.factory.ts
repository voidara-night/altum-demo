import type { WhatsAppProvider } from "@altum/shared";
import { env } from "../env";
import { Dialog360Provider } from "./dialog360.provider";
import { MetaProvider } from "./meta.provider";
import { MockProvider } from "./mock.provider";

let instance: WhatsAppProvider | null = null;

/** Returns the configured WhatsApp provider (singleton), keyed off WHATSAPP_PROVIDER. */
export function getWhatsAppProvider(): WhatsAppProvider {
  if (instance) return instance;
  switch (env.WHATSAPP_PROVIDER) {
    case "meta":
      instance = new MetaProvider();
      break;
    case "dialog360":
      instance = new Dialog360Provider();
      break;
    default:
      instance = new MockProvider();
  }
  console.log(`[whatsapp] provider = ${instance.name}`);
  return instance;
}
