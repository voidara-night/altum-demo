import "dotenv/config";
import { z } from "zod";

const schema = z.object({
  DATABASE_URL: z.string().min(1, "DATABASE_URL is required"),
  JWT_SECRET: z.string().min(8, "JWT_SECRET must be at least 8 chars"),
  PORT: z.coerce.number().default(4000),
  WEB_ORIGIN: z.string().default("http://localhost:3000"),
  NODE_ENV: z.string().default("development"),

  WHATSAPP_PROVIDER: z.enum(["mock", "meta", "dialog360"]).default("mock"),

  // Meta Cloud API
  META_WA_ACCESS_TOKEN: z.string().default(""),
  META_WA_PHONE_NUMBER_ID: z.string().default(""),
  META_WA_VERIFY_TOKEN: z.string().default("altum-verify-token"),
  META_WA_APP_SECRET: z.string().default(""),
  META_GRAPH_VERSION: z.string().default("v21.0"),

  // 360dialog
  D360_API_KEY: z.string().default(""),
  D360_BASE_URL: z.string().default("https://waba-v2.360dialog.io"),
});

const parsed = schema.safeParse(process.env);
if (!parsed.success) {
  console.error("❌ Invalid environment configuration:");
  console.error(parsed.error.flatten().fieldErrors);
  process.exit(1);
}

export const env = parsed.data;
export const isDev = env.NODE_ENV !== "production";
