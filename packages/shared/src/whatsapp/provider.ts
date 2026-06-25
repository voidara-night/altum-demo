/**
 * WhatsApp provider abstraction. A `mock`, a Meta Cloud API, and a 360dialog
 * implementation all satisfy this interface and are swapped via the
 * WHATSAPP_PROVIDER env var. Persistence of messages lives in the API's
 * conversation service (not the provider) so every provider reuses identical
 * DB writes.
 */

export interface OutboundResult {
  providerMessageId: string;
  status: "sent" | "queued" | "failed";
}

export interface NormalizedInbound {
  /** Sender (the customer), E.164, e.g. +13105551234 */
  fromPhone: string;
  /** Recipient (the dealer's WhatsApp number) — used to route to a location */
  toPhone: string;
  text: string;
  providerMessageId: string;
  /** ISO timestamp */
  timestamp: string;
}

export interface SendMessageInput {
  toPhone: string;
  text: string;
  dealerId: string;
}

export interface SendTemplateInput {
  toPhone: string;
  templateName: string;
  variables: Record<string, string>;
  dealerId: string;
}

export interface WhatsAppProvider {
  readonly name: "mock" | "meta" | "dialog360";
  sendMessage(input: SendMessageInput): Promise<OutboundResult>;
  sendTemplate(input: SendTemplateInput): Promise<OutboundResult>;
  /** Returns null for non-message events (delivery/status callbacks). */
  parseInboundWebhook(rawBody: unknown): NormalizedInbound | null;
}
