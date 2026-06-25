import { describe, expect, it } from "vitest";
import type { LeadAnswers } from "../domain/types";
import { scoreLead } from "./score-lead";

const base: LeadAnswers = {
  creditScore: "POOR",
  downPayment: "LT_1000",
  bankAccount: false,
  idType: ["DRIVER_LICENSE"],
  tradeIn: "NONE",
};

const answers = (over: Partial<LeadAnswers>): LeadAnswers => ({ ...base, ...over });

describe("scoreLead — point totals & classification", () => {
  it("worked example A → Filter A (85)", () => {
    const r = scoreLead(
      answers({
        creditScore: "GOOD",
        downPayment: "B2500_5000",
        bankAccount: true,
        idType: ["SSN"],
        tradeIn: "B2000_5000",
      }),
    );
    expect(r.total).toBe(85);
    expect(r.classification).toBe("FILTER_A");
    expect(r.maxScore).toBe(100);
  });

  it("worked example B → Filter B (50)", () => {
    const r = scoreLead(
      answers({
        creditScore: "NONE",
        downPayment: "B1000_2500",
        bankAccount: true,
        idType: ["ITIN"],
        tradeIn: "NONE",
      }),
    );
    expect(r.total).toBe(50);
    expect(r.classification).toBe("FILTER_B");
    expect(r.appliedRule).toBeNull();
  });

  it("worked example C → Reject (19)", () => {
    const r = scoreLead(
      answers({
        creditScore: "POOR",
        downPayment: "LT_1000",
        bankAccount: false,
        idType: ["PASSPORT"],
        tradeIn: "NONE",
      }),
    );
    expect(r.total).toBe(19);
    expect(r.classification).toBe("REJECT");
    expect(r.appliedRule).toBeNull();
  });

  it("breakdown points sum to the total", () => {
    const r = scoreLead(
      answers({ creditScore: "FAIR", downPayment: "B1000_2500", bankAccount: true, idType: ["MATRICULA"], tradeIn: "LT_2000" }),
    );
    const sum = r.breakdown.reduce((s, b) => s + b.points, 0);
    expect(sum).toBe(r.total);
  });

  it("multi-select ID scores the strongest held ID, not the sum", () => {
    const r = scoreLead(answers({ idType: ["PASSPORT", "SSN", "MATRICULA"] }));
    const idItem = r.breakdown.find((b) => b.questionId === "idType")!;
    expect(idItem.points).toBe(15); // SSN, not 15+7+6
  });
});

describe("scoreLead — thresholds", () => {
  it("exactly 70 → Filter A", () => {
    // FAIR 16 + GT_5000 30 + bank 15 + DRIVER_LICENSE 9 + NONE 0 = 70
    const r = scoreLead(
      answers({ creditScore: "FAIR", downPayment: "GT_5000", bankAccount: true, idType: ["DRIVER_LICENSE"], tradeIn: "NONE" }),
    );
    expect(r.total).toBe(70);
    expect(r.classification).toBe("FILTER_A");
  });

  it("68 → Filter B (just under A)", () => {
    // FAIR 16 + B2500_5000 22 + bank 15 + DRIVER_LICENSE 9 + LT_2000 6 = 68
    const r = scoreLead(
      answers({ creditScore: "FAIR", downPayment: "B2500_5000", bankAccount: true, idType: ["DRIVER_LICENSE"], tradeIn: "LT_2000" }),
    );
    expect(r.total).toBe(68);
    expect(r.classification).toBe("FILTER_B");
    expect(r.appliedRule).toBeNull();
  });
});

describe("scoreLead — hard rules", () => {
  it("NO_VALID_ID forces Reject even with a high score", () => {
    const r = scoreLead(
      answers({ creditScore: "EXCELLENT", downPayment: "GT_5000", bankAccount: true, idType: ["NONE"], tradeIn: "GT_5000" }),
    );
    expect(r.total).toBeGreaterThanOrEqual(70);
    expect(r.classification).toBe("REJECT");
    expect(r.appliedRule).toBe("NO_VALID_ID");
  });

  it("PRIME_FAST_TRACK promotes a sub-70 prime lead to Filter A", () => {
    // GOOD 22 + B2500_5000 22 + bank 15 + MATRICULA 6 + NONE 0 = 65 (base B) → forced A
    const r = scoreLead(
      answers({ creditScore: "GOOD", downPayment: "B2500_5000", bankAccount: true, idType: ["MATRICULA"], tradeIn: "NONE" }),
    );
    expect(r.total).toBe(65);
    expect(r.classification).toBe("FILTER_A");
    expect(r.appliedRule).toBe("PRIME_FAST_TRACK");
  });

  it("STRONG_CASH_FLOOR floors a sub-45 lead to Filter B", () => {
    // POOR 8 + GT_5000 30 + no bank 0 + MATRICULA 6 + NONE 0 = 44 (base Reject) → floored to B
    const r = scoreLead(
      answers({ creditScore: "POOR", downPayment: "GT_5000", bankAccount: false, idType: ["MATRICULA"], tradeIn: "NONE" }),
    );
    expect(r.total).toBe(44);
    expect(r.classification).toBe("FILTER_B");
    expect(r.appliedRule).toBe("STRONG_CASH_FLOOR");
  });

  it("NO_VALID_ID beats STRONG_CASH_FLOOR (precedence)", () => {
    // NONE 10 + GT_5000 30 + bank 15 = 55 → base Filter B; big down would floor,
    // but no valid ID must still force Reject (reject wins over floor).
    const r = scoreLead(
      answers({ creditScore: "NONE", downPayment: "GT_5000", bankAccount: true, idType: ["NONE"], tradeIn: "NONE" }),
    );
    expect(r.total).toBe(55);
    expect(r.classification).toBe("REJECT");
    expect(r.appliedRule).toBe("NO_VALID_ID");
  });

  it("does not set appliedRule when the rule did not change the outcome", () => {
    // prime conditions but already >= 70 on points
    const r = scoreLead(
      answers({ creditScore: "EXCELLENT", downPayment: "GT_5000", bankAccount: true, idType: ["SSN"], tradeIn: "NONE" }),
    );
    expect(r.classification).toBe("FILTER_A");
    expect(r.appliedRule).toBeNull();
  });
});
