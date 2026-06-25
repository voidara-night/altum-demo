// Domain enums — these literal values MUST match the Prisma enums in apps/api
// so values round-trip cleanly between the database, API, and web app.

export const CREDIT_BANDS = [
  "EXCELLENT",
  "GOOD",
  "FAIR",
  "POOR",
  "NONE",
  "UNKNOWN",
] as const;
export type CreditBand = (typeof CREDIT_BANDS)[number];

export const DOWN_PAYMENT_BANDS = [
  "LT_1000",
  "B1000_2500",
  "B2500_5000",
  "GT_5000",
] as const;
export type DownPaymentBand = (typeof DOWN_PAYMENT_BANDS)[number];

export const ID_TYPES = [
  "SSN",
  "ITIN",
  "DRIVER_LICENSE",
  "PASSPORT",
  "MATRICULA",
  "NONE",
] as const;
export type IdType = (typeof ID_TYPES)[number];

export const TRADE_IN_BANDS = [
  "NONE",
  "LT_2000",
  "B2000_5000",
  "GT_5000",
] as const;
export type TradeInBand = (typeof TRADE_IN_BANDS)[number];

export const CLASSIFICATIONS = ["FILTER_A", "FILTER_B", "REJECT"] as const;
export type Classification = (typeof CLASSIFICATIONS)[number];

export const FOLLOW_UP_STATUSES = [
  "NEW",
  "CONTACTED",
  "IN_PROGRESS",
  "APPOINTMENT",
  "WON",
  "LOST",
  "NURTURE",
] as const;
export type FollowUpStatus = (typeof FOLLOW_UP_STATUSES)[number];

export const MESSAGE_DIRECTIONS = ["INBOUND", "OUTBOUND"] as const;
export type MessageDirection = (typeof MESSAGE_DIRECTIONS)[number];

export const MESSAGE_CHANNELS = ["WHATSAPP", "SYSTEM"] as const;
export type MessageChannel = (typeof MESSAGE_CHANNELS)[number];

export const USER_ROLES = ["BDC_AGENT", "ADMIN"] as const;
export type UserRole = (typeof USER_ROLES)[number];
