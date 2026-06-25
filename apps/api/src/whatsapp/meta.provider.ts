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

/** Meta Cloud API (Graph) provider. Activated with WHATSAPP_PROVIDER=meta. */
export class MetaProvider implements WhatsAppProvider {
  readonly name = "meta" as const;

  private endpoint(): string {
    return `https://graph.facebook.com/${env.META_GRAPH_VERSION}/${env.META_WA_PHONE_NUMBER_ID}/messages`;
  }

  private headers() {
    return {
      Authorization: `Bearer ${env.META_WA_ACCESS_TOKEN}`,
      "Content-Type": "application/json",
    };
  }

  async sendMessage(input: SendMessageInput): Promise<OutboundResult> {
    const res = await fetch(this.endpoint(), {
      method: "POST",
      headers: this.headers(),
      body: JSON.stringify(textPayload(input.toPhone, input.text)),
    });
    return parseSendResult(res, "meta");
  }

  async sendTemplate(input: SendTemplateInput): Promise<OutboundResult> {
    const res = await fetch(this.endpoint(), {
      method: "POST",
      headers: this.headers(),
      body: JSON.stringify(
        templatePayload(input.toPhone, input.templateName, input.variables),
      ),
    });
    return parseSendResult(res, "meta");
  }

  parseInboundWebhook(rawBody: unknown): NormalizedInbound | null {
    return parseCloudInbound(rawBody);
  }
}
