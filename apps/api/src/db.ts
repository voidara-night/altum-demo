import { PrismaClient } from "@prisma/client";
import { isDev } from "./env";

// Reuse a single client across tsx-watch reloads in dev.
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma = globalForPrisma.prisma ?? new PrismaClient();

if (isDev) globalForPrisma.prisma = prisma;
