-- AlterTable
ALTER TABLE "Run" ADD COLUMN     "finishedAt" TIMESTAMP(3);

-- CreateTable
CREATE TABLE "RunStep" (
    "id" SERIAL NOT NULL,
    "runId" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "detail" TEXT,
    "status" TEXT NOT NULL DEFAULT 'running',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "RunStep_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "RunStep_runId_idx" ON "RunStep"("runId");
