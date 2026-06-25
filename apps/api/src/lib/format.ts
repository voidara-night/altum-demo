import type { Dealer } from "@prisma/client";

/** Best-effort E.164 normalization (demo-grade; assumes US when 10 digits). */
export function normalizePhone(input: string): string {
  const digits = input.replace(/\D/g, "");
  if (!digits) return input;
  if (input.trim().startsWith("+")) return `+${digits}`;
  if (digits.length === 10) return `+1${digits}`;
  return `+${digits}`;
}

export function firstName(fullName: string): string {
  return fullName.trim().split(/\s+/)[0] ?? fullName;
}

export function dealerLabel(dealer: Pick<Dealer, "city">): string {
  return `Altum ${dealer.city}`;
}
