import type { Classification, IdType } from "../domain/enums";
import type { LeadAnswers, ScoreBreakdownItem, ScoreResult } from "../domain/types";
import { defaultScoringConfig, type ScoringConfig } from "./default-config";
import { QUESTIONS_BY_ID } from "./questions";

type RulePredicate = (a: LeadAnswers) => boolean;

/**
 * Hard-rule logic lives in code (keyed by rule id); the config decides which
 * rules are enabled and what reason text to show. Keeps rules readable while
 * staying client-toggleable.
 */
const RULE_PREDICATES: Record<string, RulePredicate> = {
  NO_VALID_ID: (a) => a.idType.filter((t) => t !== "NONE").length === 0,
  PRIME_FAST_TRACK: (a) =>
    (a.creditScore === "EXCELLENT" || a.creditScore === "GOOD") &&
    a.bankAccount === true &&
    (a.downPayment === "B2500_5000" || a.downPayment === "GT_5000"),
  STRONG_CASH_FLOOR: (a) =>
    a.downPayment === "GT_5000" || a.tradeIn === "GT_5000",
};

/**
 * Pure, deterministic scoring. Runs identically in the browser (instant form
 * preview) and on the server (authoritative, persisted). No I/O, no clock,
 * no randomness.
 */
export function scoreLead(
  answers: LeadAnswers,
  config: ScoringConfig = defaultScoringConfig,
): ScoreResult {
  const w = config.weights;
  const labelOf = (id: keyof LeadAnswers) => QUESTIONS_BY_ID[id]?.labelEs ?? id;

  const creditPts = w.creditScore[answers.creditScore] ?? 0;
  const downPts = w.downPayment[answers.downPayment] ?? 0;
  const bankPts = answers.bankAccount ? w.bankAccount.true : w.bankAccount.false;
  // Multi-select ID: holding more IDs doesn't multiply odds — the strongest sets the ceiling.
  const idPts = answers.idType.length
    ? Math.max(...answers.idType.map((t: IdType) => w.idType[t] ?? 0))
    : 0;
  const tradePts = w.tradeIn[answers.tradeIn] ?? 0;

  const breakdown: ScoreBreakdownItem[] = [
    { questionId: "creditScore", labelEs: labelOf("creditScore"), selected: [answers.creditScore], points: creditPts, maxPoints: config.maxPerQuestion.creditScore },
    { questionId: "downPayment", labelEs: labelOf("downPayment"), selected: [answers.downPayment], points: downPts, maxPoints: config.maxPerQuestion.downPayment },
    { questionId: "bankAccount", labelEs: labelOf("bankAccount"), selected: [String(answers.bankAccount)], points: bankPts, maxPoints: config.maxPerQuestion.bankAccount },
    { questionId: "idType", labelEs: labelOf("idType"), selected: answers.idType, points: idPts, maxPoints: config.maxPerQuestion.idType },
    { questionId: "tradeIn", labelEs: labelOf("tradeIn"), selected: [answers.tradeIn], points: tradePts, maxPoints: config.maxPerQuestion.tradeIn },
  ];

  const total = creditPts + downPts + bankPts + idPts + tradePts;
  const maxScore = Object.values(config.maxPerQuestion).reduce((s, n) => s + n, 0);

  let classification: Classification =
    total >= config.thresholds.filterA
      ? "FILTER_A"
      : total >= config.thresholds.filterB
        ? "FILTER_B"
        : "REJECT";
  let appliedRule: string | null = null;
  let appliedReasonEs: string | null = null;

  const matches = (action: string) =>
    config.hardRules.find(
      (r) => r.enabled && r.action === action && RULE_PREDICATES[r.id]?.(answers),
    );

  // Precedence: FORCE_REJECT (KYC) wins, then FORCE_FILTER_A, then FLOOR_FILTER_B.
  const reject = matches("FORCE_REJECT");
  const forceA = matches("FORCE_FILTER_A");
  const floorB = matches("FLOOR_FILTER_B");

  if (reject) {
    if (classification !== "REJECT") {
      appliedRule = reject.id;
      appliedReasonEs = reject.reasonEs;
    }
    classification = "REJECT";
  } else if (forceA) {
    if (classification !== "FILTER_A") {
      appliedRule = forceA.id;
      appliedReasonEs = forceA.reasonEs;
    }
    classification = "FILTER_A";
  } else if (floorB && classification === "REJECT") {
    classification = "FILTER_B";
    appliedRule = floorB.id;
    appliedReasonEs = floorB.reasonEs;
  }

  return {
    total,
    maxScore,
    classification,
    breakdown,
    appliedRule,
    appliedReasonEs,
    configVersion: config.version,
  };
}
