-- CreateEnum
CREATE TYPE "OnboardingStep" AS ENUM ('SIGNUP', 'PROFILE_SETUP', 'TEAM_INVITE', 'PLAN_SELECTED', 'COMPLETED');

-- CreateTable
CREATE TABLE "onboarding_statuses" (
    "id" UUID NOT NULL,
    "organizationId" UUID NOT NULL,
    "step" "OnboardingStep" NOT NULL DEFAULT 'SIGNUP',
    "completed" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "onboarding_statuses_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "onboarding_statuses_organizationId_key" ON "onboarding_statuses"("organizationId");

-- AddForeignKey
ALTER TABLE "onboarding_statuses" ADD CONSTRAINT "onboarding_statuses_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;
