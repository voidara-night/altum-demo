import type { NormalizedInbound, OutboundResult } from "@altum/shared";

/** Meta & 360dialog both speak the WhatsApp Cloud API JSON shape. Shared helpers. */

export function toWaNumber(phone: string): string {
  return phone.replace(/[^\d]/g, ""); // Cloud API wants digits only, no '+'
}

export function textPayload(toPhone: string, text: string) {
  return {
    messaging_product: "whatsapp",
    recipient_type: "individual",
    to: toWaNumber(toPhone),
    type: "text",
    text: { body: text },
  };
}

export function templatePayload(
  toPhone: string,
  templateName: string,
  variables: Record<string, string>,
) {
  const values = Object.values(variables);
  return {
    messaging_product: "whatsapp",
    to: toWaNumber(toPhone),
    type: "template",
    template: {
      name: templateName,
      language: { code: "es" },
      ...(values.length
        ? {
            components: [
              {
                type: "body",
                parameters: values.map((v) => ({ type: "text", text: v })),
              },
            ],
          }
        : {}),
    },
  };
}

export async function parseSendResult(
  res: Response,
  providerLabel: string,
): Promise<OutboundResult> {
  const data = (await res.json().catch(() => null)) as
    | { messages?: { id: string }[] }
    | null;
  if (!res.ok) {
    console.error(`[whatsapp:${providerLabel}] send failed`, data);
    return { providerMessageId: "", status: "failed" };
  }
  return { providerMessageId: data?.messages?.[0]?.id ?? "", status: "sent" };
}

interface CloudWebhook {
  entry?: {
    changes?: {
      value?: {
        metadata?: { display_phone_number?: string };
        messages?: {
          from?: string;
          id?: string;
          timestamp?: string;
          type?: string;
          text?: { body?: string };
        }[];
      };
    }[];
  }[];
}

/** Parse a WhatsApp Cloud API inbound webhook. Returns null for status/non-text events. */
export function parseCloudInbound(rawBody: unknown): NormalizedInbound | null {
  const value = (rawBody as CloudWebhook)?.entry?.[0]?.changes?.[0]?.value;
  const msg = value?.messages?.[0];
  if (!msg || msg.type !== "text" || !msg.from || !msg.id) return null;
  const display = value?.metadata?.display_phone_number;
  return {
    fromPhone: `+${msg.from.replace(/[^\d]/g, "")}`,
    toPhone: display ? `+${display.replace(/[^\d]/g, "")}` : "",
    text: msg.text?.body ?? "",
    providerMessageId: msg.id,
    timestamp: msg.timestamp
      ? new Date(Number(msg.timestamp) * 1000).toISOString()
      : new Date().toISOString(),
  };
}
