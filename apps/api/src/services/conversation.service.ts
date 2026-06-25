import type { NormalizedInbound } from "@altum/shared";
import { prisma } from "../db";

export async function recordOutbound(params: {
  leadId: string;
  dealerId: string;
  body: string;
  providerMessageId?: string;
  templateName?: string;
}) {
  return prisma.message.create({
    data: {
      leadId: params.leadId,
      dealerId: params.dealerId,
      direction: "OUTBOUND",
      channel: "WHATSAPP",
      body: params.body,
      providerMessageId: params.providerMessageId || null,
      templateName: params.templateName ?? null,
    },
  });
}

/**
 * Inbound entry point shared by the real webhook and the demo simulate-reply.
 * Routes by dealer WhatsApp number, matches the lead by phone, appends the
 * message, and auto-advances NEW → CONTACTED.
 */
export async function ingestInbound(
  inbound: NormalizedInbound,
): Promise<{ matched: boolean }> {
  // Idempotency: providers retry, so ignore duplicates.
  if (inbound.providerMessageId) {
    const existing = await prisma.message.findUnique({
      where: { providerMessageId: inbound.providerMessageId },
    });
    if (existing) return { matched: true };
  }

  const dealer = await prisma.dealer.findFirst({
    where: { waPhone: inbound.toPhone },
  });
  if (!dealer) {
    console.warn(`[whatsapp] inbound to unknown number ${inbound.toPhone}`);
    return { matched: false };
  }

  const lead = await prisma.lead.findFirst({
    where: { dealerId: dealer.id, phone: inbound.fromPhone },
    orderBy: { createdAt: "desc" },
  });
  if (!lead) {
    console.warn(`[whatsapp] inbound from unmatched lead ${inbound.fromPhone}`);
    return { matched: false };
  }

  await prisma.message.create({
    data: {
      leadId: lead.id,
      dealerId: dealer.id,
      direction: "INBOUND",
      channel: "WHATSAPP",
      body: inbound.text,
      providerMessageId: inbound.providerMessageId || null,
    },
  });

  if (lead.status === "NEW") {
    await prisma.lead.update({
      where: { id: lead.id },
      data: { status: "CONTACTED" },
    });
  }
  return { matched: true };
}
