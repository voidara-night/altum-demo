-- CreateEnum
CREATE TYPE "Classification" AS ENUM ('FILTER_A', 'FILTER_B', 'REJECT');

-- CreateEnum
CREATE TYPE "FollowUpStatus" AS ENUM ('NEW', 'CONTACTED', 'IN_PROGRESS', 'APPOINTMENT', 'WON', 'LOST', 'NURTURE');

-- CreateEnum
CREATE TYPE "CreditBand" AS ENUM ('EXCELLENT', 'GOOD', 'FAIR', 'POOR', 'NONE', 'UNKNOWN');

-- CreateEnum
CREATE TYPE "DownPaymentBand" AS ENUM ('LT_1000', 'B1000_2500', 'B2500_5000', 'GT_5000');

-- CreateEnum
CREATE TYPE "IdType" AS ENUM ('SSN', 'ITIN', 'DRIVER_LICENSE', 'PASSPORT', 'MATRICULA', 'NONE');

-- CreateEnum
CREATE TYPE "TradeInBand" AS ENUM ('NONE', 'LT_2000', 'B2000_5000', 'GT_5000');

-- CreateEnum
CREATE TYPE "MessageDirection" AS ENUM ('INBOUND', 'OUTBOUND');

-- CreateEnum
CREATE TYPE "MessageChannel" AS ENUM ('WHATSAPP', 'SYSTEM');

-- CreateEnum
CREATE TYPE "UserRole" AS ENUM ('BDC_AGENT', 'ADMIN');

-- CreateTable
CREATE TABLE "Dealer" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "city" TEXT NOT NULL,
    "state" TEXT NOT NULL,
    "waPhone" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Dealer_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "dealerId" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "role" "UserRole" NOT NULL DEFAULT 'BDC_AGENT',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Lead" (
    "id" TEXT NOT NULL,
    "dealerId" TEXT NOT NULL,
    "fullName" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "preferredLang" TEXT NOT NULL DEFAULT 'es',
    "creditScore" "CreditBand" NOT NULL,
    "downPayment" "DownPaymentBand" NOT NULL,
    "bankAccount" BOOLEAN NOT NULL,
    "idTypes" "IdType"[],
    "tradeIn" "TradeInBand" NOT NULL,
    "score" INTEGER NOT NULL,
    "classification" "Classification" NOT NULL,
    "appliedRule" TEXT,
    "scoreConfigVersion" TEXT NOT NULL,
    "status" "FollowUpStatus" NOT NULL DEFAULT 'NEW',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Lead_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Message" (
    "id" TEXT NOT NULL,
    "leadId" TEXT NOT NULL,
    "dealerId" TEXT NOT NULL,
    "direction" "MessageDirection" NOT NULL,
    "channel" "MessageChannel" NOT NULL DEFAULT 'WHATSAPP',
    "body" TEXT NOT NULL,
    "providerMessageId" TEXT,
    "templateName" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Message_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Dealer_slug_key" ON "Dealer"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE INDEX "User_dealerId_idx" ON "User"("dealerId");

-- CreateIndex
CREATE INDEX "Lead_dealerId_classification_idx" ON "Lead"("dealerId", "classification");

-- CreateIndex
CREATE INDEX "Lead_dealerId_status_idx" ON "Lead"("dealerId", "status");

-- CreateIndex
CREATE INDEX "Lead_dealerId_phone_idx" ON "Lead"("dealerId", "phone");

-- CreateIndex
CREATE UNIQUE INDEX "Message_providerMessageId_key" ON "Message"("providerMessageId");

-- CreateIndex
CREATE INDEX "Message_leadId_idx" ON "Message"("leadId");

-- CreateIndex
CREATE INDEX "Message_dealerId_idx" ON "Message"("dealerId");

-- AddForeignKey
ALTER TABLE "User" ADD CONSTRAINT "User_dealerId_fkey" FOREIGN KEY ("dealerId") REFERENCES "Dealer"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Lead" ADD CONSTRAINT "Lead_dealerId_fkey" FOREIGN KEY ("dealerId") REFERENCES "Dealer"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Message" ADD CONSTRAINT "Message_leadId_fkey" FOREIGN KEY ("leadId") REFERENCES "Lead"("id") ON DELETE CASCADE ON UPDATE CASCADE;
