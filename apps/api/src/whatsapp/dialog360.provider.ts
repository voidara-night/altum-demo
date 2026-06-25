import type {
  NormalizedInbound,
  OutboundResult,
  SendMessageInput,
  SendTemplateInput,
  WhatsAppProvider,
} from "@altum/shared";
import { env } from "../env";
import {
  parseCloudInbound,
  parseSendResult,
  templatePayload,
  textPayload,
} from "./wa-format";

/**
 * 360dialog provider. Same WhatsApp Cloud API JSON shape as Meta; differs only
 * in base URL and the D360-API-KEY auth header. Activated with
 * WHATSAPP_PROVIDER=dialog360.
 */
export class Dialog360Provider implements WhatsAppProvider {
  readonly name = "dialog360" as const;

  private endpoint(): string {
    return `${env.D360_BASE_URL.replace(/\/$/, "")}/messages`;
  }

  private headers() {
    return {
      "D360-API-KEY": env.D360_API_KEY,
      "Content-Type": "application/json",
    };
  }

  async sendMessage(input: SendMessageInput): Promise<OutboundResult> {
    const res = await fetch(this.endpoint(), {
      method: "POST",
      headers: this.headers(),
      body: JSON.stringify(textPayload(input.toPhone, input.text)),
    });
    return parseSendResult(res, "dialog360");
  }

  async sendTemplate(input: SendTemplateInput): Promise<OutboundResult> {
    const res = await fetch(this.endpoint(), {
      method: "POST",
      headers: this.headers(),
      body: JSON.stringify(
        templatePayload(input.toPhone, input.templateName, input.variables),
      ),
    });
    return parseSendResult(res, "dialog360");
  }

  parseInboundWebhook(rawBody: unknown): NormalizedInbound | null {
    return parseCloudInbound(rawBody);
  }
}
