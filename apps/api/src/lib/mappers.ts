import {
  scoreLead,
  type AuthUserDTO,
  type DealerDTO,
  type LeadAnswers,
  type LeadDetailDTO,
  type LeadSummaryDTO,
  type MessageDTO,
} from "@altum/shared";
import type { Dealer, Lead, Message, User } from "@prisma/client";

export function toDealerDTO(d: Dealer): DealerDTO {
  return { id: d.id, name: d.name, slug: d.slug, city: d.city, state: d.state };
}

export function toMessageDTO(m: Message): MessageDTO {
  return {
    id: m.id,
    direction: m.direction,
    channel: m.channel,
    body: m.body,
    createdAt: m.createdAt.toISOString(),
  };
}

export function leadAnswers(lead: Lead): LeadAnswers {
  return {
    creditScore: lead.creditScore,
    downPayment: lead.downPayment,
    bankAccount: lead.bankAccount,
    idType: lead.idTypes,
    tradeIn: lead.tradeIn,
  };
}

export function toLeadSummaryDTO(lead: Lead): LeadSummaryDTO {
  return {
    id: lead.id,
    fullName: lead.fullName,
    phone: lead.phone,
    score: lead.score,
    classification: lead.classification,
    status: lead.status,
    createdAt: lead.createdAt.toISOString(),
    updatedAt: lead.updatedAt.toISOString(),
  };
}

export function toLeadDetailDTO(
  lead: Lead & { dealer: Dealer; messages: Message[] },
): LeadDetailDTO {
  return {
    ...toLeadSummaryDTO(lead),
    dealer: toDealerDTO(lead.dealer),
    answers: leadAnswers(lead),
    // Recompute breakdown from the stored answers so the dashboard shows *why*.
    scoreResult: scoreLead(leadAnswers(lead)),
    messages: lead.messages.map(toMessageDTO),
  };
}

export function toAuthUserDTO(user: User & { dealer: Dealer }): AuthUserDTO {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    dealer: toDealerDTO(user.dealer),
  };
}
