-- CreateEnum
CREATE TYPE "PackageType" AS ENUM ('SAMPLE_BAG', 'PLASTIC_BAG', 'RICE_BAG', 'CORE_BOX', 'OTHER');

-- CreateEnum
CREATE TYPE "TransportMethod" AS ENUM ('COMPANY_VEHICLE', 'COURIER', 'AIR_TRANSPORT', 'OTHER');

-- CreateEnum
CREATE TYPE "DispatchStatus" AS ENUM ('DRAFT', 'PENDING_APPROVAL', 'APPROVED', 'IN_TRANSIT', 'DELIVERED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "RejectionReason" AS ENUM ('MISSING_INFORMATION', 'DAMAGED_PACKAGE', 'BROKEN_SEAL', 'WRONG_SAMPLE', 'OTHER');

-- CreateEnum
CREATE TYPE "FireAssayStage" AS ENUM ('PULVERIZED', 'TEST_PORTION_WEIGHED', 'FLUX_ADDED', 'FUSION_COMPLETED', 'LEAD_BUTTON_PRODUCED', 'CUPELLATION_COMPLETED', 'BEAD_PRODUCED', 'AAS_COMPLETED', 'RESULT_VERIFIED', 'APPROVED', 'REPEAT_REQUIRED');

-- CreateEnum
CREATE TYPE "QaQcOutcome" AS ENUM ('PASS', 'REPEAT', 'REJECTED');

-- CreateEnum
CREATE TYPE "DigestionMethod" AS ENUM ('FOUR_ACID', 'AQUA_REGIA', 'OTHER');

-- CreateEnum
CREATE TYPE "IcpBatchStatus" AS ENUM ('IN_PROGRESS', 'QC_REVIEW', 'APPROVED', 'FAILED');

-- AlterTable
ALTER TABLE "analytical_tests" ADD COLUMN     "icpBatchId" TEXT,
ADD COLUMN     "rawDataFileRef" TEXT;

-- AlterTable
ALTER TABLE "quality_controls" ADD COLUMN     "icpBatchId" TEXT;

-- AlterTable
ALTER TABLE "sample_tracking" ADD COLUMN     "handedToId" TEXT,
ADD COLUMN     "vehicleNumber" TEXT;

-- AlterTable
ALTER TABLE "samples" ADD COLUMN     "bagNumber" TEXT,
ADD COLUMN     "dispatchId" TEXT,
ADD COLUMN     "packageType" "PackageType",
ADD COLUMN     "packagedAt" TIMESTAMP(3),
ADD COLUMN     "packagedById" TEXT,
ADD COLUMN     "packagingCondition" TEXT,
ADD COLUMN     "rejectedAt" TIMESTAMP(3),
ADD COLUMN     "rejectedById" TEXT,
ADD COLUMN     "rejectionNotes" TEXT,
ADD COLUMN     "rejectionReason" "RejectionReason";

-- CreateTable
CREATE TABLE "dispatches" (
    "id" TEXT NOT NULL,
    "dispatchNumber" TEXT NOT NULL,
    "fromLocation" TEXT NOT NULL,
    "toLaboratory" TEXT NOT NULL,
    "transportMethod" "TransportMethod" NOT NULL DEFAULT 'COMPANY_VEHICLE',
    "vehicleNumber" TEXT,
    "driverName" TEXT,
    "route" TEXT,
    "courierName" TEXT,
    "trackingNumber" TEXT,
    "status" "DispatchStatus" NOT NULL DEFAULT 'DRAFT',
    "departureTime" TIMESTAMP(3),
    "arrivalTime" TIMESTAMP(3),
    "expectedCount" INTEGER NOT NULL DEFAULT 0,
    "receivedCount" INTEGER,
    "dispatchedById" TEXT,
    "approvedById" TEXT,
    "approvedAt" TIMESTAMP(3),
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "dispatches_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "fire_assay_processes" (
    "id" TEXT NOT NULL,
    "analyticalTestId" TEXT NOT NULL,
    "stage" "FireAssayStage" NOT NULL DEFAULT 'PULVERIZED',
    "prepBatchId" TEXT,
    "pulverizerId" TEXT,
    "finalPowderWeightG" DOUBLE PRECISION,
    "testPortionG" DOUBLE PRECISION,
    "balanceId" TEXT,
    "balanceCalibrationStatus" TEXT,
    "fluxBatchNo" TEXT,
    "fluxType" TEXT,
    "furnaceId" TEXT,
    "furnaceRunNumber" TEXT,
    "fusionStart" TIMESTAMP(3),
    "fusionEnd" TIMESTAMP(3),
    "fusionObservations" TEXT,
    "leadButtonWeightG" DOUBLE PRECISION,
    "leadButtonAppearance" TEXT,
    "leadButtonAccepted" BOOLEAN,
    "cupellationBatch" TEXT,
    "cupellationFurnace" TEXT,
    "cupellationOutcome" "QaQcOutcome",
    "beadId" TEXT,
    "beadStatus" TEXT,
    "beadComments" TEXT,
    "aasInstrumentId" TEXT,
    "auResultGpt" DOUBLE PRECISION,
    "detectionLimit" DOUBLE PRECISION,
    "analystReviewedById" TEXT,
    "analystReviewedAt" TIMESTAMP(3),
    "qaqcOutcome" "QaQcOutcome",
    "qaqcById" TEXT,
    "qaqcAt" TIMESTAMP(3),
    "supervisorApprovedById" TEXT,
    "supervisorApprovedAt" TIMESTAMP(3),
    "certificateNo" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "fire_assay_processes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "icp_digestions" (
    "id" TEXT NOT NULL,
    "analyticalTestId" TEXT NOT NULL,
    "digestionBatchNo" TEXT,
    "digestionMethod" "DigestionMethod" NOT NULL DEFAULT 'FOUR_ACID',
    "methodCode" TEXT,
    "sampleWeightG" DOUBLE PRECISION,
    "reagentBatchNumbers" TEXT,
    "instrumentId" TEXT,
    "analystId" TEXT,
    "digestedAt" TIMESTAMP(3),
    "qualityStatus" "QaQcOutcome",
    "qualityNotes" TEXT,
    "comments" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "icp_digestions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "icp_batches" (
    "id" TEXT NOT NULL,
    "batchNumber" TEXT NOT NULL,
    "instrumentId" TEXT,
    "runId" TEXT,
    "analystId" TEXT,
    "startTime" TIMESTAMP(3),
    "endTime" TIMESTAMP(3),
    "rawDataFileRef" TEXT,
    "status" "IcpBatchStatus" NOT NULL DEFAULT 'IN_PROGRESS',
    "reviewedById" TEXT,
    "reviewedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "icp_batches_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "dispatches_dispatchNumber_key" ON "dispatches"("dispatchNumber");

-- CreateIndex
CREATE UNIQUE INDEX "fire_assay_processes_analyticalTestId_key" ON "fire_assay_processes"("analyticalTestId");

-- CreateIndex
CREATE UNIQUE INDEX "icp_digestions_analyticalTestId_key" ON "icp_digestions"("analyticalTestId");

-- CreateIndex
CREATE UNIQUE INDEX "icp_batches_batchNumber_key" ON "icp_batches"("batchNumber");

-- AddForeignKey
ALTER TABLE "dispatches" ADD CONSTRAINT "dispatches_dispatchedById_fkey" FOREIGN KEY ("dispatchedById") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dispatches" ADD CONSTRAINT "dispatches_approvedById_fkey" FOREIGN KEY ("approvedById") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "samples" ADD CONSTRAINT "samples_packagedById_fkey" FOREIGN KEY ("packagedById") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "samples" ADD CONSTRAINT "samples_dispatchId_fkey" FOREIGN KEY ("dispatchId") REFERENCES "dispatches"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "samples" ADD CONSTRAINT "samples_rejectedById_fkey" FOREIGN KEY ("rejectedById") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sample_tracking" ADD CONSTRAINT "sample_tracking_handedToId_fkey" FOREIGN KEY ("handedToId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "analytical_tests" ADD CONSTRAINT "analytical_tests_icpBatchId_fkey" FOREIGN KEY ("icpBatchId") REFERENCES "icp_batches"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "fire_assay_processes" ADD CONSTRAINT "fire_assay_processes_analyticalTestId_fkey" FOREIGN KEY ("analyticalTestId") REFERENCES "analytical_tests"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "fire_assay_processes" ADD CONSTRAINT "fire_assay_processes_analystReviewedById_fkey" FOREIGN KEY ("analystReviewedById") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "fire_assay_processes" ADD CONSTRAINT "fire_assay_processes_qaqcById_fkey" FOREIGN KEY ("qaqcById") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "fire_assay_processes" ADD CONSTRAINT "fire_assay_processes_supervisorApprovedById_fkey" FOREIGN KEY ("supervisorApprovedById") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "icp_digestions" ADD CONSTRAINT "icp_digestions_analyticalTestId_fkey" FOREIGN KEY ("analyticalTestId") REFERENCES "analytical_tests"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "icp_digestions" ADD CONSTRAINT "icp_digestions_analystId_fkey" FOREIGN KEY ("analystId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "icp_batches" ADD CONSTRAINT "icp_batches_analystId_fkey" FOREIGN KEY ("analystId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "icp_batches" ADD CONSTRAINT "icp_batches_reviewedById_fkey" FOREIGN KEY ("reviewedById") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "quality_controls" ADD CONSTRAINT "quality_controls_icpBatchId_fkey" FOREIGN KEY ("icpBatchId") REFERENCES "icp_batches"("id") ON DELETE SET NULL ON UPDATE CASCADE;
