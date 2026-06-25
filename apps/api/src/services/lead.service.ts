import {
  allowedTransitions,
  canTransition,
  firstTouchMessage,
  scoreLead,
  type Classification,
  type CreateLeadInput,
  type FollowUpStatus,
  type LeadDetailDTO,
  type LeadSummaryDTO,
} from "@altum/shared";
import { prisma } from "../db";
import { dealerLabel, firstName, normalizePhone } from "../lib/format";
import { ApiError } from "../lib/http";
import { toLeadDetailDTO, toLeadSummaryDTO } from "../lib/mappers";
import { getWhatsAppProvider } from "../whatsapp/provider.factory";
import { ingestInbound, recordOutbound } from "./conversation.service";

const DEFAULT_REPLY = "Sí, me interesa. ¿Cuándo puedo pasar a verlos?";

export async function createLead(input: CreateLeadInput): Promise<LeadDetailDTO> {
  const dealer = await prisma.dealer.findUnique({
    where: { slug: input.dealerSlug },
  });
  if (!dealer) throw new ApiError(400, "Ubicación inválida");

  const answers = input.answers;
  const result = scoreLead(answers);
  const phone = normalizePhone(input.phone);

  const lead = await prisma.lead.create({
    data: {
      dealerId: dealer.id,
      fullName: input.fullName,
      phone,
      preferredLang: input.preferredLang,
      creditScore: answers.creditScore,
      downPayment: answers.downPayment,
      bankAccount: answers.bankAccount,
      idTypes: answers.idType,
      tradeIn: answers.tradeIn,
      score: result.total,
      classification: result.classification,
      appliedRule: result.appliedRule,
      scoreConfigVersion: result.configVersion,
    },
  });

  // Automated first-touch WhatsApp message based on classification.
  const provider = getWhatsAppProvider();
  const nombre = firstName(input.fullName);
  const concesionario = dealerLabel(dealer);
  const tpl = firstTouchMessage(result.classification, { nombre, concesionario });
  try {
    const out = await provider.sendTemplate({
      toPhone: phone,
      templateName: tpl.templateName,
      variables: { "1": nombre, "2": concesionario },
      dealerId: dealer.id,
    });
    await recordOutbound({
      leadId: lead.id,
      dealerId: dealer.id,
      body: tpl.body,
      providerMessageId: out.providerMessageId,
      templateName: tpl.templateName,
    });
  } catch (e) {
    console.error("[lead] first-touch WhatsApp send failed", e);
  }

  return getLeadDetail(lead.id, dealer.id);
}

export interface LeadFilters {
  classification?: Classification;
  status?: FollowUpStatus;
  q?: string;
}

export async function listLeads(
  dealerId: string,
  filters: LeadFilters,
): Promise<LeadSummaryDTO[]> {
  const leads = await prisma.lead.findMany({
    where: {
      dealerId,
      ...(filters.classification
        ? { classification: filters.classification }
        : {}),
      ...(filters.status ? { status: filters.status } : {}),
      ...(filters.q
        ? {
            OR: [
              { fullName: { contains: filters.q, mode: "insensitive" } },
              { phone: { contains: filters.q } },
            ],
          }
        : {}),
    },
    orderBy: { createdAt: "desc" },
  });
  return leads.map(toLeadSummaryDTO);
}

export async function getLeadDetail(
  leadId: string,
  dealerId: string,
): Promise<LeadDetailDTO> {
  const lead = await prisma.lead.findFirst({
    where: { id: leadId, dealerId },
    include: { dealer: true, messages: { orderBy: { createdAt: "asc" } } },
  });
  if (!lead) throw new ApiError(404, "Lead no encontrado");
  return toLeadDetailDTO(lead);
}

export async function updateStatus(
  leadId: string,
  dealerId: string,
  status: FollowUpStatus,
): Promise<LeadDetailDTO> {
  const lead = await prisma.lead.findFirst({ where: { id: leadId, dealerId } });
  if (!lead) throw new ApiError(404, "Lead no encontrado");
  if (lead.status !== status && !canTransition(lead.status, status)) {
    throw new ApiError(
      400,
      `Transición no permitida: ${lead.status} → ${status}`,
      { allowed: allowedTransitions(lead.status) },
    );
  }
  await prisma.lead.update({ where: { id: leadId }, data: { status } });
  return getLeadDetail(leadId, dealerId);
}

export async function sendManualMessage(
  leadId: string,
  dealerId: string,
  body: string,
): Promise<LeadDetailDTO> {
  const lead = await prisma.lead.findFirst({ where: { id: leadId, dealerId } });
  if (!lead) throw new ApiError(404, "Lead no encontrado");
  const provider = getWhatsAppProvider();
  const out = await provider.sendMessage({
    toPhone: lead.phone,
    text: body,
    dealerId,
  });
  await recordOutbound({
    leadId,
    dealerId,
    body,
    providerMessageId: out.providerMessageId,
  });
  return getLeadDetail(leadId, dealerId);
}

/** Demo helper: fabricate a customer reply and run it through the inbound path. */
export async function simulateInboundReply(
  leadId: string,
  dealerId: string,
  text?: string,
): Promise<LeadDetailDTO> {
  const lead = await prisma.lead.findFirst({
    where: { id: leadId, dealerId },
    include: { dealer: true },
  });
  if (!lead) throw new ApiError(404, "Lead no encontrado");

  const body = text?.trim() || DEFAULT_REPLY;
  const provider = getWhatsAppProvider();
  const parsed = provider.parseInboundWebhook({
    fromPhone: lead.phone,
    toPhone: lead.dealer.waPhone ?? "",
    text: body,
  });

  if (parsed) {
    await ingestInbound(parsed);
  } else {
    // Active provider can't parse the mock shape (meta/dialog360) — append directly.
    await prisma.message.create({
      data: {
        leadId,
        dealerId,
        direction: "INBOUND",
        channel: "WHATSAPP",
        body,
      },
    });
    if (lead.status === "NEW") {
      await prisma.lead.update({
        where: { id: leadId },
        data: { status: "CONTACTED" },
      });
    }
  }
  return getLeadDetail(leadId, dealerId);
}
