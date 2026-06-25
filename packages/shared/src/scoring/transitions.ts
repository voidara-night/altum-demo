import type { FollowUpStatus } from "../domain/enums";

/**
 * BDC follow-up lifecycle. This is a DIFFERENT axis from the A/B/Reject
 * classification: classification = lead quality (set by the engine), status =
 * where the BDC is in working the lead.
 */
export const STATUS_TRANSITIONS: Record<FollowUpStatus, FollowUpStatus[]> = {
  NEW: ["CONTACTED", "LOST", "NURTURE"],
  CONTACTED: ["IN_PROGRESS", "APPOINTMENT", "LOST", "NURTURE"],
  IN_PROGRESS: ["APPOINTMENT", "WON", "LOST", "NURTURE"],
  APPOINTMENT: ["WON", "LOST", "IN_PROGRESS"], // no-show => re-work
  NURTURE: ["CONTACTED", "LOST"],
  LOST: ["NURTURE"], // revive
  WON: [], // terminal
};

export function canTransition(from: FollowUpStatus, to: FollowUpStatus): boolean {
  return STATUS_TRANSITIONS[from]?.includes(to) ?? false;
}

export function allowedTransitions(from: FollowUpStatus): FollowUpStatus[] {
  return STATUS_TRANSITIONS[from] ?? [];
}

export const STATUS_LABELS_ES: Record<FollowUpStatus, string> = {
  NEW: "Nuevo",
  CONTACTED: "Contactado",
  IN_PROGRESS: "En proceso",
  APPOINTMENT: "Cita agendada",
  WON: "Vendido",
  LOST: "Perdido",
  NURTURE: "Seguimiento futuro",
};
