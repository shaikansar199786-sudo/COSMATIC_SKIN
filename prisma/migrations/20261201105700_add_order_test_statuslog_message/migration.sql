-- CreateEnum
CREATE TYPE "MessageStatus" AS ENUM ('NEW', 'DONE');

-- AlterTable
ALTER TABLE "Order" ADD COLUMN     "isTest" BOOLEAN NOT NULL DEFAULT false;

-- CreateTable
CREATE TABLE "OrderStatusLog" (
    "id" TEXT NOT NULL,
    "orderId" TEXT NOT NULL,
    "from" "OrderStatus" NOT NULL,
    "to" "OrderStatus" NOT NULL,
    "changedBy" TEXT NOT NULL DEFAULT 'ADMIN',
    "note" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "OrderStatusLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Message" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "contact" TEXT NOT NULL,
    "topic" TEXT NOT NULL DEFAULT 'general',
    "text" TEXT NOT NULL,
    "status" "MessageStatus" NOT NULL DEFAULT 'NEW',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Message_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "OrderStatusLog_orderId_idx" ON "OrderStatusLog"("orderId");

-- CreateIndex
CREATE INDEX "OrderStatusLog_createdAt_idx" ON "OrderStatusLog"("createdAt");

-- CreateIndex
CREATE INDEX "Message_status_idx" ON "Message"("status");

-- CreateIndex
CREATE INDEX "Message_createdAt_idx" ON "Message"("createdAt");

-- CreateIndex
CREATE INDEX "AffiliateConversion_orderId_status_createdAt_idx" ON "AffiliateConversion"("orderId", "status", "createdAt");

-- CreateIndex
CREATE INDEX "Cart_userId_updatedAt_idx" ON "Cart"("userId", "updatedAt");

-- CreateIndex
CREATE INDEX "HomepageSection_sortOrder_isVisible_idx" ON "HomepageSection"("sortOrder", "isVisible");

-- CreateIndex
CREATE INDEX "Order_isTest_idx" ON "Order"("isTest");

-- CreateIndex
CREATE INDEX "Order_userId_createdAt_status_idx" ON "Order"("userId", "createdAt", "status");

-- CreateIndex
CREATE INDEX "Payment_orderId_status_createdAt_idx" ON "Payment"("orderId", "status", "createdAt");

-- CreateIndex
CREATE INDEX "Product_slug_isActive_categoryId_idx" ON "Product"("slug", "isActive", "categoryId");

-- CreateIndex
CREATE INDEX "Product_isActive_isSoftDeleted_createdAt_idx" ON "Product"("isActive", "isSoftDeleted", "createdAt");

-- AddForeignKey
ALTER TABLE "OrderStatusLog" ADD CONSTRAINT "OrderStatusLog_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON DELETE CASCADE ON UPDATE CASCADE;

