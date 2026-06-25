import type { LeadAnswers } from "../domain/types";

export interface QuestionOption {
  value: string;
  labelEs: string;
}

export interface Question {
  id: keyof LeadAnswers;
  order: number;
  labelEs: string;
  helpEs?: string;
  input: "single" | "multi" | "boolean";
  options: QuestionOption[];
}

/**
 * The five pre-qualification questions, in the order the lead answers them on
 * the Spanish landing form. This is the single source of truth for the form,
 * the scoring engine, and the DB enums — they cannot drift.
 */
export const QUESTIONS: Question[] = [
  {
    id: "creditScore",
    order: 1,
    labelEs: "¿Cómo está su crédito?",
    helpEs: "No se preocupe si no tiene crédito — tenemos opciones para usted.",
    input: "single",
    options: [
      { value: "EXCELLENT", labelEs: "Excelente (720 o más)" },
      { value: "GOOD", labelEs: "Bueno (660 – 719)" },
      { value: "FAIR", labelEs: "Regular (580 – 659)" },
      { value: "POOR", labelEs: "Bajo (menos de 580)" },
      { value: "NONE", labelEs: "No tengo crédito / Apenas empiezo" },
      { value: "UNKNOWN", labelEs: "No sé / No estoy seguro" },
    ],
  },
  {
    id: "downPayment",
    order: 2,
    labelEs: "¿Cuánto puede dar de enganche (pago inicial)?",
    input: "single",
    options: [
      { value: "LT_1000", labelEs: "Menos de $1,000" },
      { value: "B1000_2500", labelEs: "$1,000 – $2,500" },
      { value: "B2500_5000", labelEs: "$2,500 – $5,000" },
      { value: "GT_5000", labelEs: "Más de $5,000" },
    ],
  },
  {
    id: "bankAccount",
    order: 3,
    labelEs: "¿Tiene cuenta de banco?",
    input: "boolean",
    options: [
      { value: "true", labelEs: "Sí" },
      { value: "false", labelEs: "No" },
    ],
  },
  {
    id: "idType",
    order: 4,
    labelEs: "¿Qué identificación tiene?",
    helpEs: "Puede elegir varias.",
    input: "multi",
    options: [
      { value: "SSN", labelEs: "Número de Seguro Social (SSN)" },
      { value: "ITIN", labelEs: "ITIN (Número Individual de Contribuyente)" },
      { value: "DRIVER_LICENSE", labelEs: "Licencia de conducir" },
      { value: "PASSPORT", labelEs: "Pasaporte" },
      { value: "MATRICULA", labelEs: "Matrícula Consular" },
      { value: "NONE", labelEs: "Ninguna por ahora" },
    ],
  },
  {
    id: "tradeIn",
    order: 5,
    labelEs: "¿Tiene un carro para entregar a cuenta (trade-in)?",
    input: "single",
    options: [
      { value: "NONE", labelEs: "No tengo" },
      { value: "LT_2000", labelEs: "Sí, vale menos de $2,000" },
      { value: "B2000_5000", labelEs: "Sí, vale $2,000 – $5,000" },
      { value: "GT_5000", labelEs: "Sí, vale más de $5,000" },
    ],
  },
];

export const QUESTIONS_BY_ID: Record<keyof LeadAnswers, Question> = QUESTIONS.reduce(
  (acc, q) => {
    acc[q.id] = q;
    return acc;
  },
  {} as Record<keyof LeadAnswers, Question>,
);
