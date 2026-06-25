import {
  firstTouchMessage,
  scoreLead,
  type FollowUpStatus,
  type LeadAnswers,
} from "@altum/shared";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const DEMO_PASSWORD = "Altum2026!";

interface SeedLead {
  fullName: string;
  phone: string;
  answers: LeadAnswers;
  status: FollowUpStatus;
  withConversation?: boolean;
}

async function createSeedLead(
  dealer: { id: string; city: string },
  l: SeedLead,
) {
  const result = scoreLead(l.answers);
  const lead = await prisma.lead.create({
    data: {
      dealerId: dealer.id,
      fullName: l.fullName,
      phone: l.phone,
      preferredLang: "es",
      creditScore: l.answers.creditScore,
      downPayment: l.answers.downPayment,
      bankAccount: l.answers.bankAccount,
      idTypes: l.answers.idType,
      tradeIn: l.answers.tradeIn,
      score: result.total,
      classification: result.classification,
      appliedRule: result.appliedRule,
      scoreConfigVersion: result.configVersion,
      status: l.status,
    },
  });

  const tpl = firstTouchMessage(result.classification, {
    nombre: l.fullName.split(" ")[0],
    concesionario: `Altum ${dealer.city}`,
  });
  await prisma.message.create({
    data: {
      leadId: lead.id,
      dealerId: dealer.id,
      direction: "OUTBOUND",
      channel: "WHATSAPP",
      body: tpl.body,
      templateName: tpl.templateName,
      providerMessageId: `seed_out_${lead.id}`,
    },
  });

  if (l.withConversation) {
    await prisma.message.create({
      data: {
        leadId: lead.id,
        dealerId: dealer.id,
        direction: "INBOUND",
        channel: "WHATSAPP",
        body: "¡Hola! Sí, me interesa. ¿Qué carros tienen disponibles?",
        providerMessageId: `seed_in_${lead.id}`,
      },
    });
  }
  return lead;
}

const HOUSTON_LEADS: SeedLead[] = [
  {
    fullName: "Carlos Hernández",
    phone: "+13465550101",
    answers: { creditScore: "GOOD", downPayment: "B2500_5000", bankAccount: true, idType: ["SSN", "DRIVER_LICENSE"], tradeIn: "B2000_5000" },
    status: "NEW",
    withConversation: true,
  },
  {
    fullName: "Lucía Ramírez",
    phone: "+13465550102",
    answers: { creditScore: "EXCELLENT", downPayment: "GT_5000", bankAccount: true, idType: ["DRIVER_LICENSE"], tradeIn: "NONE" },
    status: "APPOINTMENT",
  },
  {
    fullName: "Miguel Torres",
    phone: "+13465550103",
    answers: { creditScore: "NONE", downPayment: "B1000_2500", bankAccount: true, idType: ["ITIN"], tradeIn: "NONE" },
    status: "CONTACTED",
    withConversation: true,
  },
  {
    fullName: "Rosa Gómez",
    phone: "+13465550104",
    answers: { creditScore: "POOR", downPayment: "GT_5000", bankAccount: false, idType: ["MATRICULA"], tradeIn: "NONE" },
    status: "IN_PROGRESS",
  },
  {
    fullName: "Pedro Sánchez",
    phone: "+13465550105",
    answers: { creditScore: "POOR", downPayment: "LT_1000", bankAccount: false, idType: ["PASSPORT"], tradeIn: "NONE" },
    status: "NURTURE",
  },
  {
    fullName: "Ana Castillo",
    phone: "+13465550106",
    answers: { creditScore: "FAIR", downPayment: "GT_5000", bankAccount: true, idType: ["DRIVER_LICENSE"], tradeIn: "NONE" },
    status: "WON",
  },
];

const WHEELING_LEADS: SeedLead[] = [
  {
    fullName: "Jorge Vargas",
    phone: "+18475550201",
    answers: { creditScore: "UNKNOWN", downPayment: "B2500_5000", bankAccount: true, idType: ["ITIN", "DRIVER_LICENSE"], tradeIn: "NONE" },
    status: "NEW",
    withConversation: true,
  },
  {
    fullName: "Sofía Mendoza",
    phone: "+18475550202",
    answers: { creditScore: "GOOD", downPayment: "B2500_5000", bankAccount: true, idType: ["MATRICULA"], tradeIn: "NONE" },
    status: "CONTACTED",
  },
  {
    fullName: "Luis Flores",
    phone: "+18475550203",
    answers: { creditScore: "NONE", downPayment: "LT_1000", bankAccount: false, idType: ["NONE"], tradeIn: "NONE" },
    status: "LOST",
  },
  {
    fullName: "Elena Cruz",
    phone: "+18475550204",
    answers: { creditScore: "EXCELLENT", downPayment: "GT_5000", bankAccount: true, idType: ["SSN"], tradeIn: "GT_5000" },
    status: "APPOINTMENT",
    withConversation: true,
  },
  {
    fullName: "Diego Morales",
    phone: "+18475550205",
    answers: { creditScore: "FAIR", downPayment: "B1000_2500", bankAccount: true, idType: ["DRIVER_LICENSE"], tradeIn: "LT_2000" },
    status: "IN_PROGRESS",
  },
];

async function main() {
  console.log("🌱 Seeding Altum demo data…");

  // Reset transactional data for an idempotent reseed.
  await prisma.message.deleteMany();
  await prisma.lead.deleteMany();

  const houston = await prisma.dealer.upsert({
    where: { slug: "houston-tx" },
    update: { waPhone: "+15555550111" },
    create: { slug: "houston-tx", name: "Altum Houston", city: "Houston", state: "TX", waPhone: "+15555550111" },
  });
  const wheeling = await prisma.dealer.upsert({
    where: { slug: "wheeling-il" },
    update: { waPhone: "+15555550222" },
    create: { slug: "wheeling-il", name: "Altum Wheeling", city: "Wheeling", state: "IL", waPhone: "+15555550222" },
  });

  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);
  await prisma.user.upsert({
    where: { email: "bdc.houston@altum.test" },
    update: { passwordHash, dealerId: houston.id },
    create: { email: "bdc.houston@altum.test", name: "María (Houston BDC)", passwordHash, role: "BDC_AGENT", dealerId: houston.id },
  });
  await prisma.user.upsert({
    where: { email: "bdc.wheeling@altum.test" },
    update: { passwordHash, dealerId: wheeling.id },
    create: { email: "bdc.wheeling@altum.test", name: "José (Wheeling BDC)", passwordHash, role: "BDC_AGENT", dealerId: wheeling.id },
  });

  for (const l of HOUSTON_LEADS) await createSeedLead(houston, l);
  for (const l of WHEELING_LEADS) await createSeedLead(wheeling, l);

  const leadCount = await prisma.lead.count();
  console.log(`✅ Seeded 2 dealers, 2 BDC users, ${leadCount} leads.`);
  console.log(`   Login: bdc.houston@altum.test / bdc.wheeling@altum.test`);
  console.log(`   Password: ${DEMO_PASSWORD}`);
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error("Seed failed:", e);
    await prisma.$disconnect();
    process.exit(1);
  });
