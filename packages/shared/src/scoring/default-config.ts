import type {
  CreditBand,
  DownPaymentBand,
  IdType,
  TradeInBand,
} from "../domain/enums";

export type HardRuleAction =
  | "FORCE_REJECT"
  | "FORCE_FILTER_A"
  | "FLOOR_FILTER_B";

export interface HardRule {
  id: string;
  action: HardRuleAction;
  reasonEs: string;
  enabled: boolean;
}

export interface ScoringConfig {
  version: string;
  weights: {
    creditScore: Record<CreditBand, number>;
    downPayment: Record<DownPaymentBand, number>;
    bankAccount: { true: number; false: number };
    idType: Record<IdType, number>;
    tradeIn: Record<TradeInBand, number>;
  };
  maxPerQuestion: {
    creditScore: number;
    downPayment: number;
    bankAccount: number;
    idType: number;
    tradeIn: number;
  };
  /** total >= filterA => Filter A; total >= filterB => Filter B; else Reject */
  thresholds: { filterA: number; filterB: number };
  hardRules: HardRule[];
}

/**
 * Default, transparent rubric tuned for a Hispanic-market used-car dealership.
 * ITIN and Matrícula Consular are financeable, not disqualifying. Every number
 * here is client-tunable — change a weight or threshold and re-score, no code.
 */
export const defaultScoringConfig: ScoringConfig = {
  version: "2026.06",
  weights: {
    creditScore: {
      EXCELLENT: 25,
      GOOD: 22,
      FAIR: 16,
      POOR: 8,
      NONE: 10, // no-credit first-timer with cash beats damaged credit
      UNKNOWN: 9,
    },
    downPayment: {
      LT_1000: 4,
      B1000_2500: 12,
      B2500_5000: 22,
      GT_5000: 30, // cash down is the single biggest lever in subprime auto
    },
    bankAccount: { true: 15, false: 0 },
    idType: {
      SSN: 15,
      ITIN: 13, // financeable — central to this market
      DRIVER_LICENSE: 9,
      PASSPORT: 7,
      MATRICULA: 6,
      NONE: 0,
    },
    tradeIn: {
      NONE: 0,
      LT_2000: 6,
      B2000_5000: 11,
      GT_5000: 15, // equity acts as extra down payment
    },
  },
  maxPerQuestion: {
    creditScore: 25,
    downPayment: 30,
    bankAccount: 15,
    idType: 15,
    tradeIn: 15,
  },
  thresholds: { filterA: 70, filterB: 45 },
  hardRules: [
    {
      id: "NO_VALID_ID",
      action: "FORCE_REJECT",
      reasonEs: "Sin una identificación válida no podemos procesar el financiamiento (KYC).",
      enabled: true,
    },
    {
      id: "PRIME_FAST_TRACK",
      action: "FORCE_FILTER_A",
      reasonEs: "Cliente prime con cuenta bancaria y buen enganche — cierre rápido.",
      enabled: true,
    },
    {
      id: "STRONG_CASH_FLOOR",
      action: "FLOOR_FILTER_B",
      reasonEs: "Enganche o trade-in fuerte — vale la pena trabajar el caso.",
      enabled: true,
    },
  ],
};
