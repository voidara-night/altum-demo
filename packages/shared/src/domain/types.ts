import type {
  Classification,
  CreditBand,
  DownPaymentBand,
  FollowUpStatus,
  IdType,
  MessageChannel,
  MessageDirection,
  TradeInBand,
} from "./enums";

/** The five answers captured by the pre-qualification form. */
export interface LeadAnswers {
  creditScore: CreditBand;
  downPayment: DownPaymentBand;
  bankAccount: boolean;
  idType: IdType[];
  tradeIn: TradeInBand;
}

export interface ScoreBreakdownItem {
  questionId: keyof LeadAnswers;
  labelEs: string;
  selected: string[];
  points: number;
  maxPoints: number;
}

export interface ScoreResult {
  total: number;
  maxScore: number;
  classification: Classification;
  breakdown: ScoreBreakdownItem[];
  /** Non-null only when a hard rule overrode the point-based classification. */
  appliedRule: string | null;
  appliedReasonEs: string | null;
  configVersion: string;
}

// ---- API DTOs (serialized; dates are ISO strings) ----

export interface DealerDTO {
  id: string;
  name: string;
  slug: string;
  city: string;
  state: string;
}

export interface MessageDTO {
  id: string;
  direction: MessageDirection;
  channel: MessageChannel;
  body: string;
  createdAt: string;
}

export interface LeadSummaryDTO {
  id: string;
  fullName: string;
  phone: string;
  score: number;
  classification: Classification;
  status: FollowUpStatus;
  createdAt: string;
  updatedAt: string;
}

export interface LeadDetailDTO extends LeadSummaryDTO {
  dealer: DealerDTO;
  answers: LeadAnswers;
  scoreResult: ScoreResult;
  messages: MessageDTO[];
}

export interface AuthUserDTO {
  id: string;
  name: string;
  email: string;
  role: string;
  dealer: DealerDTO;
}
