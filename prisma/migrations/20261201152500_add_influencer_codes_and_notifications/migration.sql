-- CreateEnum
CREATE TYPE "InfluencerOrderStatus" AS ENUM ('PENDING', 'APPROVED', 'PAID', 'CANCELLED');

-- AlterTable
ALTER TABLE "Coupon" ADD COLUMN     "isInfluencer" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "Order" ADD COLUMN     "deliveredAt" TIMESTAMP(3),
ADD COLUMN     "returnedAmount" DOUBLE PRECISION NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "SiteSettings" ADD COLUMN     "commissionReturnDays" INTEGER NOT NULL DEFAULT 7;

-- CreateTable
CREATE TABLE "Influencer" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Influencer_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "InfluencerCode" (
    "id" TEXT NOT NULL,
    "influencerId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "couponId" TEXT NOT NULL,
    "customerDiscountType" "CommissionType" NOT NULL DEFAULT 'PERCENT',
    "customerDiscountValue" DOUBLE PRECISION NOT NULL DEFAULT 10,
    "commissionType" "CommissionType" NOT NULL DEFAULT 'PERCENT',
    "commissionValue" DOUBLE PRECISION NOT NULL DEFAULT 10,
    "startsAt" TIMESTAMP(3) NOT NULL,
    "endsAt" TIMESTAMP(3) NOT NULL,
    "isPaused" BOOLEAN NOT NULL DEFAULT false,
    "minOrder" DOUBLE PRECISION,
    "usageLimit" INTEGER,
    "usedCount" INTEGER NOT NULL DEFAULT 0,
    "reminderSentAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "InfluencerCode_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "InfluencerClick" (
    "id" TEXT NOT NULL,
    "influencerId" TEXT NOT NULL,
    "influencerCodeId" TEXT NOT NULL,
    "ipHash" TEXT,
    "userAgent" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "InfluencerClick_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "InfluencerOrder" (
    "id" TEXT NOT NULL,
    "influencerId" TEXT NOT NULL,
    "influencerCodeId" TEXT NOT NULL,
    "orderId" TEXT NOT NULL,
    "orderAmount" DOUBLE PRECISION NOT NULL,
    "commissionBaseAmount" DOUBLE PRECISION NOT NULL,
    "commissionAmount" DOUBLE PRECISION NOT NULL,
    "status" "InfluencerOrderStatus" NOT NULL DEFAULT 'PENDING',
    "approvedAt" TIMESTAMP(3),
    "paidAt" TIMESTAMP(3),
    "payoutId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "InfluencerOrder_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "InfluencerPayout" (
    "id" TEXT NOT NULL,
    "influencerId" TEXT NOT NULL,
    "amount" DOUBLE PRECISION NOT NULL,
    "referenceNumber" TEXT NOT NULL,
    "note" TEXT,
    "paidBy" TEXT,
    "ordersCount" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "InfluencerPayout_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Notification" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "link" TEXT,
    "readAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Notification_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Influencer_userId_key" ON "Influencer"("userId");

-- CreateIndex
CREATE INDEX "Influencer_isActive_idx" ON "Influencer"("isActive");

-- CreateIndex
CREATE INDEX "Influencer_createdAt_idx" ON "Influencer"("createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "InfluencerCode_code_key" ON "InfluencerCode"("code");

-- CreateIndex
CREATE UNIQUE INDEX "InfluencerCode_slug_key" ON "InfluencerCode"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "InfluencerCode_couponId_key" ON "InfluencerCode"("couponId");

-- CreateIndex
CREATE INDEX "InfluencerCode_influencerId_idx" ON "InfluencerCode"("influencerId");

-- CreateIndex
CREATE INDEX "InfluencerCode_code_idx" ON "InfluencerCode"("code");

-- CreateIndex
CREATE INDEX "InfluencerCode_slug_idx" ON "InfluencerCode"("slug");

-- CreateIndex
CREATE INDEX "InfluencerCode_startsAt_endsAt_idx" ON "InfluencerCode"("startsAt", "endsAt");

-- CreateIndex
CREATE INDEX "InfluencerClick_influencerId_idx" ON "InfluencerClick"("influencerId");

-- CreateIndex
CREATE INDEX "InfluencerClick_influencerCodeId_ipHash_createdAt_idx" ON "InfluencerClick"("influencerCodeId", "ipHash", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "InfluencerOrder_orderId_key" ON "InfluencerOrder"("orderId");

-- CreateIndex
CREATE INDEX "InfluencerOrder_influencerId_status_idx" ON "InfluencerOrder"("influencerId", "status");

-- CreateIndex
CREATE INDEX "InfluencerOrder_influencerCodeId_idx" ON "InfluencerOrder"("influencerCodeId");

-- CreateIndex
CREATE INDEX "InfluencerOrder_createdAt_idx" ON "InfluencerOrder"("createdAt");

-- CreateIndex
CREATE INDEX "InfluencerPayout_influencerId_createdAt_idx" ON "InfluencerPayout"("influencerId", "createdAt");

-- CreateIndex
CREATE INDEX "Notification_userId_readAt_createdAt_idx" ON "Notification"("userId", "readAt", "createdAt");

-- AddForeignKey
ALTER TABLE "Influencer" ADD CONSTRAINT "Influencer_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "InfluencerCode" ADD CONSTRAINT "InfluencerCode_influencerId_fkey" FOREIGN KEY ("influencerId") REFERENCES "Influencer"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "InfluencerCode" ADD CONSTRAINT "InfluencerCode_couponId_fkey" FOREIGN KEY ("couponId") REFERENCES "Coupon"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "InfluencerClick" ADD CONSTRAINT "InfluencerClick_influencerId_fkey" FOREIGN KEY ("influencerId") REFERENCES "Influencer"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "InfluencerClick" ADD CONSTRAINT "InfluencerClick_influencerCodeId_fkey" FOREIGN KEY ("influencerCodeId") REFERENCES "InfluencerCode"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "InfluencerOrder" ADD CONSTRAINT "InfluencerOrder_influencerId_fkey" FOREIGN KEY ("influencerId") REFERENCES "Influencer"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "InfluencerOrder" ADD CONSTRAINT "InfluencerOrder_influencerCodeId_fkey" FOREIGN KEY ("influencerCodeId") REFERENCES "InfluencerCode"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "InfluencerOrder" ADD CONSTRAINT "InfluencerOrder_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "InfluencerOrder" ADD CONSTRAINT "InfluencerOrder_payoutId_fkey" FOREIGN KEY ("payoutId") REFERENCES "InfluencerPayout"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "InfluencerPayout" ADD CONSTRAINT "InfluencerPayout_influencerId_fkey" FOREIGN KEY ("influencerId") REFERENCES "Influencer"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Notification" ADD CONSTRAINT "Notification_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
