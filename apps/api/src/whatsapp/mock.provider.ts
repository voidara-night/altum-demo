import { randomUUID } from "node:crypto";
import type {
  NormalizedInbound,
  OutboundResult,
  SendMessageInput,
  SendTemplateInput,
  WhatsAppProvider,
} from "@altum/shared";

/**
 * Default provider for local demos. Performs no network calls; the API's
 * conversation service still persists the resulting messages, and the
 * /simulate-reply dev endpoint feeds a fake inbound through the SAME webhook
 * handler the real providers use.
 */
export class MockProvider implements WhatsAppProvider {
  readonly name = "mock" as const;

  async sendMessage(input: SendMessageInput): Promise<OutboundResult> {
    console.log(`[whatsapp:mock] → ${input.toPhone}: ${input.text}`);
    return { providerMessageId: `mock_${randomUUID()}`, status: "sent" };
  }

  async sendTemplate(input: SendTemplateInput): Promise<OutboundResult> {
    console.log(
      `[whatsapp:mock] → ${input.toPhone}: [template ${input.templateName}]`,
    );
    return { providerMessageId: `mock_${randomUUID()}`, status: "sent" };
  }

  parseInboundWebhook(rawBody: unknown): NormalizedInbound | null {
    const b = rawBody as Partial<NormalizedInbound> | undefined;
    if (!b?.fromPhone || !b?.toPhone || !b?.text) return null;
    return {
      fromPhone: b.fromPhone,
      toPhone: b.toPhone,
      text: b.text,
      providerMessageId: b.providerMessageId ?? `mock_in_${randomUUID()}`,
      timestamp: b.timestamp ?? new Date().toISOString(),
    };
  }
}
