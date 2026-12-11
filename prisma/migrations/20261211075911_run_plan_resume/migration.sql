-- AlterTable
ALTER TABLE "Run" ADD COLUMN     "plan" JSONB,
ADD COLUMN     "resumeCount" INTEGER NOT NULL DEFAULT 0;
