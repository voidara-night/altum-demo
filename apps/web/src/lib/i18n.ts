import {
  QUESTIONS_BY_ID,
  STATUS_LABELS_ES,
  type Classification,
  type FollowUpStatus,
  type LeadAnswers,
} from "@altum/shared";

export const CLASSIFICATION_META: Record<
  Classification,
  { label: string; sublabel: string; badge: string; dot: string; bar: string }
> = {
  FILTER_A: {
    label: "Filtro A",
    sublabel: "Prioridad alta",
    badge: "bg-emerald-100 text-emerald-800 ring-emerald-600/20",
    dot: "bg-emerald-500",
    bar: "bg-emerald-500",
  },
  FILTER_B: {
    label: "Filtro B",
    sublabel: "Vale la pena trabajarlo",
    badge: "bg-amber-100 text-amber-800 ring-amber-600/20",
    dot: "bg-amber-500",
    bar: "bg-amber-500",
  },
  REJECT: {
    label: "Rechazado",
    sublabel: "No califica todavía",
    badge: "bg-rose-100 text-rose-700 ring-rose-600/20",
    dot: "bg-rose-400",
    bar: "bg-rose-400",
  },
};

export const STATUS_META: Record<
  FollowUpStatus,
  { label: string; badge: string }
> = {
  NEW: { label: STATUS_LABELS_ES.NEW, badge: "bg-sky-100 text-sky-800" },
  CONTACTED: {
    label: STATUS_LABELS_ES.CONTACTED,
    badge: "bg-indigo-100 text-indigo-800",
  },
  IN_PROGRESS: {
    label: STATUS_LABELS_ES.IN_PROGRESS,
    badge: "bg-violet-100 text-violet-800",
  },
  APPOINTMENT: {
    label: STATUS_LABELS_ES.APPOINTMENT,
    badge: "bg-cyan-100 text-cyan-800",
  },
  WON: { label: STATUS_LABELS_ES.WON, badge: "bg-emerald-100 text-emerald-800" },
  LOST: { label: STATUS_LABELS_ES.LOST, badge: "bg-slate-200 text-slate-700" },
  NURTURE: {
    label: STATUS_LABELS_ES.NURTURE,
    badge: "bg-orange-100 text-orange-800",
  },
};

/** Translate a stored answer option value back to its Spanish label. */
export function optionLabelEs(
  questionId: keyof LeadAnswers,
  value: string,
): string {
  const q = QUESTIONS_BY_ID[questionId];
  return q?.options.find((o) => o.value === value)?.labelEs ?? value;
}

export const RESULT_COPY: Record<
  Classification,
  { title: string; body: string }
> = {
  FILTER_A: {
    title: "¡Felicidades, usted califica! 🎉",
    body: "Con sus respuestas, califica para nuestras mejores opciones de financiamiento. Le acabamos de escribir por WhatsApp y un asesor lo contactará en minutos.",
  },
  FILTER_B: {
    title: "¡Buenas noticias! 🚗",
    body: "Tenemos opciones para usted. Un asesor le va a escribir por WhatsApp para ayudarle a manejar su próximo carro.",
  },
  REJECT: {
    title: "¡Gracias por su interés! 🙏",
    body: "Necesitamos un poco más de información para encontrarle la mejor opción. Le escribimos por WhatsApp con los siguientes pasos — no se preocupe, seguimos aquí para ayudarle.",
  },
};
