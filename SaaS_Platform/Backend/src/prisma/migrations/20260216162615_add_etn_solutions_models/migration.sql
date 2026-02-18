-- CreateEnum
CREATE TYPE "IndustryType" AS ENUM ('SCHOOL', 'HOSPITAL', 'HRMS', 'APARTMENT', 'SALON', 'WARRANTY', 'RETAIL', 'RESTAURANT', 'GYM', 'GENERIC');

-- CreateEnum
CREATE TYPE "LeadStatus" AS ENUM ('NEW', 'CONTACTED', 'DEMO', 'TRIAL', 'CONVERTED', 'LOST');

-- CreateEnum
CREATE TYPE "LeadSource" AS ENUM ('WEBSITE', 'PARTNER', 'REFERRAL', 'LINKEDIN', 'GOOGLE', 'CAMPAIGN', 'COLD_OUTREACH', 'OTHER');

-- CreateEnum
CREATE TYPE "DemoStatus" AS ENUM ('ACTIVE', 'EXPIRED', 'CONVERTED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "PartnerTier" AS ENUM ('BRONZE', 'SILVER', 'GOLD', 'PLATINUM');

-- AlterTable
ALTER TABLE "organizations" ADD COLUMN     "industryType" "IndustryType";

-- AlterTable
ALTER TABLE "partners" ADD COLUMN     "approvedAt" TIMESTAMP(3),
ADD COLUMN     "company" TEXT,
ADD COLUMN     "isApproved" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "minMonthlyRevenue" DOUBLE PRECISION NOT NULL DEFAULT 0,
ADD COLUMN     "phone" TEXT,
ADD COLUMN     "tier" "PartnerTier" NOT NULL DEFAULT 'BRONZE',
ADD COLUMN     "totalCommission" DOUBLE PRECISION NOT NULL DEFAULT 0,
ADD COLUMN     "totalRevenue" DOUBLE PRECISION NOT NULL DEFAULT 0;

-- CreateTable
CREATE TABLE "industries" (
    "id" UUID NOT NULL,
    "name" "IndustryType" NOT NULL,
    "description" TEXT,
    "features" JSONB NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "industries_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "organization_modules" (
    "id" UUID NOT NULL,
    "organizationId" UUID NOT NULL,
    "industryId" UUID NOT NULL,
    "enabled" BOOLEAN NOT NULL DEFAULT false,
    "enabledAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "organization_modules_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "leads" (
    "id" UUID NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT,
    "firstName" TEXT,
    "lastName" TEXT,
    "companyName" TEXT,
    "country" TEXT,
    "industryTypeId" UUID,
    "source" "LeadSource" NOT NULL DEFAULT 'WEBSITE',
    "partnerId" UUID,
    "status" "LeadStatus" NOT NULL DEFAULT 'NEW',
    "score" INTEGER NOT NULL DEFAULT 0,
    "notes" TEXT,
    "utmSource" TEXT,
    "utmMedium" TEXT,
    "utmCampaign" TEXT,
    "convertedAt" TIMESTAMP(3),
    "convertedOrgId" UUID,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "leads_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "demos" (
    "id" UUID NOT NULL,
    "email" TEXT NOT NULL,
    "firstName" TEXT,
    "lastName" TEXT,
    "companyName" TEXT,
    "phone" TEXT,
    "industryTypeId" UUID,
    "country" TEXT,
    "language" TEXT NOT NULL DEFAULT 'en',
    "timezone" TEXT NOT NULL DEFAULT 'UTC',
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "organizationId" UUID,
    "status" "DemoStatus" NOT NULL DEFAULT 'ACTIVE',
    "demoData" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "demos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "partner_branding" (
    "id" UUID NOT NULL,
    "partnerId" UUID NOT NULL,
    "logo" TEXT,
    "primaryColor" TEXT DEFAULT '#667eea',
    "secondaryColor" TEXT DEFAULT '#764ba2',
    "domain" TEXT,
    "emailDomain" TEXT,
    "customCSS" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "partner_branding_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "case_studies" (
    "id" UUID NOT NULL,
    "title" TEXT NOT NULL,
    "industryTypeId" UUID,
    "country" TEXT,
    "organizationName" TEXT NOT NULL,
    "organizationLogo" TEXT,
    "problemStatement" TEXT NOT NULL,
    "solution" TEXT NOT NULL,
    "results" JSONB NOT NULL,
    "testimonial" TEXT,
    "testimonialAuthor" TEXT,
    "testimonialRole" TEXT,
    "heroImage" TEXT,
    "isPublic" BOOLEAN NOT NULL DEFAULT false,
    "isFeatured" BOOLEAN NOT NULL DEFAULT false,
    "slug" TEXT NOT NULL,
    "metaTitle" TEXT,
    "metaDescription" TEXT,
    "publishedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "case_studies_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "social_proofs" (
    "id" UUID NOT NULL,
    "country" TEXT NOT NULL,
    "countryName" TEXT,
    "totalClients" INTEGER NOT NULL DEFAULT 0,
    "totalUsers" INTEGER NOT NULL DEFAULT 0,
    "industriesServed" INTEGER NOT NULL DEFAULT 0,
    "avgSatisfaction" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "activeSince" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "social_proofs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "regional_pricing" (
    "id" UUID NOT NULL,
    "country" TEXT NOT NULL,
    "countryName" TEXT,
    "currency" TEXT NOT NULL DEFAULT 'USD',
    "currencySymbol" TEXT NOT NULL DEFAULT '$',
    "planProMonthly" DOUBLE PRECISION NOT NULL,
    "planProYearly" DOUBLE PRECISION NOT NULL,
    "planEnterpriseMonthly" DOUBLE PRECISION NOT NULL,
    "planEnterpriseYearly" DOUBLE PRECISION NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "discountPercent" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "regional_pricing_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "partner_performance" (
    "id" UUID NOT NULL,
    "partnerId" UUID NOT NULL,
    "month" TIMESTAMP(3) NOT NULL,
    "totalLeads" INTEGER NOT NULL DEFAULT 0,
    "convertedLeads" INTEGER NOT NULL DEFAULT 0,
    "totalRevenue" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "commissionEarned" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "activeOrganizations" INTEGER NOT NULL DEFAULT 0,
    "churnedOrganizations" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "partner_performance_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "industries_name_key" ON "industries"("name");

-- CreateIndex
CREATE UNIQUE INDEX "organization_modules_organizationId_industryId_key" ON "organization_modules"("organizationId", "industryId");

-- CreateIndex
CREATE INDEX "leads_email_idx" ON "leads"("email");

-- CreateIndex
CREATE INDEX "leads_status_idx" ON "leads"("status");

-- CreateIndex
CREATE INDEX "leads_source_idx" ON "leads"("source");

-- CreateIndex
CREATE INDEX "demos_email_idx" ON "demos"("email");

-- CreateIndex
CREATE INDEX "demos_expiresAt_idx" ON "demos"("expiresAt");

-- CreateIndex
CREATE UNIQUE INDEX "partner_branding_partnerId_key" ON "partner_branding"("partnerId");

-- CreateIndex
CREATE UNIQUE INDEX "case_studies_slug_key" ON "case_studies"("slug");

-- CreateIndex
CREATE INDEX "case_studies_industryTypeId_idx" ON "case_studies"("industryTypeId");

-- CreateIndex
CREATE INDEX "case_studies_country_idx" ON "case_studies"("country");

-- CreateIndex
CREATE INDEX "case_studies_isPublic_idx" ON "case_studies"("isPublic");

-- CreateIndex
CREATE UNIQUE INDEX "social_proofs_country_key" ON "social_proofs"("country");

-- CreateIndex
CREATE UNIQUE INDEX "regional_pricing_country_key" ON "regional_pricing"("country");

-- CreateIndex
CREATE UNIQUE INDEX "partner_performance_partnerId_month_key" ON "partner_performance"("partnerId", "month");

-- AddForeignKey
ALTER TABLE "organization_modules" ADD CONSTRAINT "organization_modules_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "organization_modules" ADD CONSTRAINT "organization_modules_industryId_fkey" FOREIGN KEY ("industryId") REFERENCES "industries"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "leads" ADD CONSTRAINT "leads_industryTypeId_fkey" FOREIGN KEY ("industryTypeId") REFERENCES "industries"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "leads" ADD CONSTRAINT "leads_partnerId_fkey" FOREIGN KEY ("partnerId") REFERENCES "partners"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "demos" ADD CONSTRAINT "demos_industryTypeId_fkey" FOREIGN KEY ("industryTypeId") REFERENCES "industries"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "demos" ADD CONSTRAINT "demos_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "organizations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "partner_branding" ADD CONSTRAINT "partner_branding_partnerId_fkey" FOREIGN KEY ("partnerId") REFERENCES "partners"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "case_studies" ADD CONSTRAINT "case_studies_industryTypeId_fkey" FOREIGN KEY ("industryTypeId") REFERENCES "industries"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "partner_performance" ADD CONSTRAINT "partner_performance_partnerId_fkey" FOREIGN KEY ("partnerId") REFERENCES "partners"("id") ON DELETE CASCADE ON UPDATE CASCADE;
