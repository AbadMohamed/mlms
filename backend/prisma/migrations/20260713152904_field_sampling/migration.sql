-- CreateEnum
CREATE TYPE "SamplingMethod" AS ENUM ('GRAB', 'CHANNEL', 'CHIP', 'BULK', 'BOREHOLE', 'QUARTERING');

-- CreateEnum
CREATE TYPE "SealStatus" AS ENUM ('INTACT', 'BROKEN', 'NOT_SEALED');

-- AlterTable
ALTER TABLE "quality_controls" ADD COLUMN     "isBlind" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "samples" ADD COLUMN     "areaCovered" DOUBLE PRECISION,
ADD COLUMN     "bulkContainer" TEXT,
ADD COLUMN     "bulkProcessingTest" TEXT,
ADD COLUMN     "bulkStorageLocation" TEXT,
ADD COLUMN     "bulkTransportDetails" TEXT,
ADD COLUMN     "channelLength" DOUBLE PRECISION,
ADD COLUMN     "channelOrientation" TEXT,
ADD COLUMN     "channelWidth" DOUBLE PRECISION,
ADD COLUMN     "chipCount" INTEGER,
ADD COLUMN     "coreId" TEXT,
ADD COLUMN     "coreLength" DOUBLE PRECISION,
ADD COLUMN     "fromDepth" DOUBLE PRECISION,
ADD COLUMN     "isBlindSample" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "originalWeight" DOUBLE PRECISION,
ADD COLUMN     "quarteringEquipment" TEXT,
ADD COLUMN     "recoveryPercent" DOUBLE PRECISION,
ADD COLUMN     "reducedWeight" DOUBLE PRECISION,
ADD COLUMN     "samplingMethod" "SamplingMethod",
ADD COLUMN     "sealNumber" TEXT,
ADD COLUMN     "sealStatus" "SealStatus",
ADD COLUMN     "toDepth" DOUBLE PRECISION;
