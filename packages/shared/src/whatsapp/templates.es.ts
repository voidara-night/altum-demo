import type { Classification } from "../domain/enums";

export interface TemplateVars {
  nombre: string;
  concesionario: string;
}

interface RenderedTemplate {
  /** Approved template name to use with the real WhatsApp API. */
  templateName: string;
  /** Rendered body (used by the mock provider and for the conversation thread). */
  body: string;
}

const FILTER_A = (v: TemplateVars): string =>
  `¡Hola ${v.nombre}! Gracias por su interés en ${v.concesionario} 🚗 ` +
  `¡Buenas noticias! Con la información que nos dio, usted califica para nuestras ` +
  `mejores opciones de financiamiento. Un asesor lo va a contactar en los próximos ` +
  `minutos para apartar su carro. ¿Le funciona que lo llamemos ahora?`;

const FILTER_B = (v: TemplateVars): string =>
  `¡Hola ${v.nombre}! Gracias por contactar a ${v.concesionario} 🚗 ` +
  `Tenemos varias opciones para usted y queremos ayudarlo a manejar su próximo carro. ` +
  `Para darle la mejor oferta, un asesor le va a hacer unas preguntas rápidas. ` +
  `¿A qué hora le podemos llamar hoy?`;

const REJECT = (v: TemplateVars): string =>
  `¡Hola ${v.nombre}! Gracias por su interés en ${v.concesionario} 🙏 ` +
  `En este momento necesitamos un poco más de información para encontrarle la mejor opción. ` +
  `Si junta un enganche un poco mayor o cuenta con un carro para entregar a cuenta, ` +
  `sus posibilidades mejoran mucho. Guardamos sus datos y con gusto lo ayudamos cuando ` +
  `esté listo. ¿Quiere que le avisemos de nuestras promociones?`;

const TEMPLATE_NAMES: Record<Classification, string> = {
  FILTER_A: "altum_filter_a_es",
  FILTER_B: "altum_filter_b_es",
  REJECT: "altum_reject_es",
};

const BUILDERS: Record<Classification, (v: TemplateVars) => string> = {
  FILTER_A,
  FILTER_B,
  REJECT,
};

/** First automated WhatsApp message sent on lead submission, by classification. */
export function firstTouchMessage(
  classification: Classification,
  vars: TemplateVars,
): RenderedTemplate {
  return {
    templateName: TEMPLATE_NAMES[classification],
    body: BUILDERS[classification](vars),
  };
}

/** Free-form snippets a BDC agent can drop into the composer (within the 24h window). */
export const BDC_SNIPPETS_ES: { label: string; body: string }[] = [
  {
    label: "Seguimiento",
    body: "Hola, ¿sigue interesado en su carro? Tengo unas opciones que le pueden gustar. ¿Cuándo puede pasar a verlas?",
  },
  {
    label: "Confirmar cita",
    body: "¡Perfecto! Lo esperamos en la agencia. Traiga su identificación y un comprobante de ingresos para dejar todo listo el mismo día. 🚗",
  },
  {
    label: "Documentos",
    body: "Para avanzar más rápido, ¿me puede enviar una foto de su identificación y un comprobante de domicilio? Así le tenemos todo preparado.",
  },
];
