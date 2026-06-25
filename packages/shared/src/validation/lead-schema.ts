import { z } from "zod";
import {
  CREDIT_BANDS,
  DOWN_PAYMENT_BANDS,
  ID_TYPES,
  TRADE_IN_BANDS,
} from "../domain/enums";

export const leadAnswersSchema = z.object({
  creditScore: z.enum(CREDIT_BANDS),
  downPayment: z.enum(DOWN_PAYMENT_BANDS),
  bankAccount: z.boolean(),
  idType: z.array(z.enum(ID_TYPES)).min(1, "Seleccione al menos una opción"),
  tradeIn: z.enum(TRADE_IN_BANDS),
});

export const createLeadSchema = z.object({
  dealerSlug: z.string().min(1, "Seleccione una ubicación"),
  fullName: z.string().min(2, "Ingrese su nombre completo"),
  phone: z
    .string()
    .min(7, "Ingrese un teléfono válido")
    .max(20, "Teléfono demasiado largo"),
  preferredLang: z.string().default("es"),
  answers: leadAnswersSchema,
});

export type CreateLeadInput = z.infer<typeof createLeadSchema>;

export const loginSchema = z.object({
  email: z.string().email("Correo inválido"),
  password: z.string().min(1, "Ingrese su contraseña"),
});
export type LoginInput = z.infer<typeof loginSchema>;
