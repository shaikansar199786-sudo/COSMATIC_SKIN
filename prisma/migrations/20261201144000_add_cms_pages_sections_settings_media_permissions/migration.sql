-- AlterTable
ALTER TABLE "Page" ADD COLUMN     "key" TEXT,
ADD COLUMN     "seoDescription" TEXT,
ADD COLUMN     "seoTitle" TEXT,
ALTER COLUMN "contentHtml" SET DEFAULT '';

UPDATE "Page" SET "key" = "slug" WHERE "key" IS NULL;
ALTER TABLE "Page" ALTER COLUMN "key" SET NOT NULL;

-- CreateTable
CREATE TABLE "PageSection" (
    "id" TEXT NOT NULL,
    "pageId" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "isVisible" BOOLEAN NOT NULL DEFAULT true,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "startsAt" TIMESTAMP(3),
    "endsAt" TIMESTAMP(3),
    "draftData" JSONB NOT NULL,
    "publishedData" JSONB NOT NULL,
    "updatedBy" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PageSection_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PageSectionVersion" (
    "id" TEXT NOT NULL,
    "sectionId" TEXT NOT NULL,
    "data" JSONB NOT NULL,
    "createdBy" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PageSectionVersion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SiteSettings" (
    "id" TEXT NOT NULL DEFAULT 'default',
    "brandName" TEXT NOT NULL DEFAULT 'OZELIS',
    "logo" TEXT NOT NULL DEFAULT '/images/logo-ozelis.png',
    "favicon" TEXT NOT NULL DEFAULT '/favicon.ico',
    "supportEmail" TEXT NOT NULL DEFAULT 'care@ozelis.in',
    "helplinePhone" TEXT NOT NULL DEFAULT '+91 98765 43210',
    "whatsapp" TEXT NOT NULL DEFAULT '+91 98765 43210',
    "supportHours" TEXT NOT NULL DEFAULT 'Mon–Sat, 9:00 AM – 7:00 PM IST',
    "address" TEXT NOT NULL DEFAULT 'OZELIS Botanicals, Mumbai, India',
    "socialLinks" JSONB NOT NULL DEFAULT '{}',
    "announcementMessages" JSONB NOT NULL DEFAULT '[]',
    "welcomeCouponCode" TEXT NOT NULL DEFAULT 'FIRST10',
    "freeDeliveryLimit" DOUBLE PRECISION NOT NULL DEFAULT 499,
    "codFee" DOUBLE PRECISION NOT NULL DEFAULT 40,
    "prepaidDiscountPercent" DOUBLE PRECISION NOT NULL DEFAULT 10,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SiteSettings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Media" (
    "id" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "alt" TEXT NOT NULL DEFAULT '',
    "width" INTEGER,
    "height" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Media_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PagePermission" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "pageKey" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PagePermission_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "PageSection_key_key" ON "PageSection"("key");

-- CreateIndex
CREATE INDEX "PageSection_pageId_sortOrder_idx" ON "PageSection"("pageId", "sortOrder");

-- CreateIndex
CREATE INDEX "PageSection_isVisible_idx" ON "PageSection"("isVisible");

-- CreateIndex
CREATE INDEX "PageSectionVersion_sectionId_createdAt_idx" ON "PageSectionVersion"("sectionId", "createdAt");

-- CreateIndex
CREATE INDEX "Media_createdAt_idx" ON "Media"("createdAt");

-- CreateIndex
CREATE INDEX "PagePermission_userId_idx" ON "PagePermission"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "PagePermission_userId_pageKey_key" ON "PagePermission"("userId", "pageKey");

-- CreateIndex
CREATE UNIQUE INDEX "Page_key_key" ON "Page"("key");

-- CreateIndex
CREATE INDEX "Page_key_idx" ON "Page"("key");

-- AddForeignKey
ALTER TABLE "PageSection" ADD CONSTRAINT "PageSection_pageId_fkey" FOREIGN KEY ("pageId") REFERENCES "Page"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PageSectionVersion" ADD CONSTRAINT "PageSectionVersion_sectionId_fkey" FOREIGN KEY ("sectionId") REFERENCES "PageSection"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PagePermission" ADD CONSTRAINT "PagePermission_userId_fkey" FOREIGN KEY ("userId") REFERENCES "AdminUser"("id") ON DELETE CASCADE ON UPDATE CASCADE;

