-- CreateEnum
CREATE TYPE "UserRole" AS ENUM ('ADMIN', 'LAB_MANAGER', 'GEOLOGIST', 'LAB_TECHNICIAN', 'CHEMIST', 'QUALITY_OFFICER', 'MINING_ENGINEER', 'CLIENT');

-- CreateEnum
CREATE TYPE "ProjectType" AS ENUM ('GREENFIELD', 'BROWNFIELD');

-- CreateEnum
CREATE TYPE "ProjectStatus" AS ENUM ('PLANNING', 'ACTIVE', 'ON_HOLD', 'CLOSED');

-- CreateEnum
CREATE TYPE "SamplePriority" AS ENUM ('LOW', 'NORMAL', 'HIGH', 'URGENT');

-- CreateEnum
CREATE TYPE "SampleStatus" AS ENUM ('COLLECTED', 'IN_TRANSIT', 'RECEIVED', 'IN_PREPARATION', 'IN_ANALYSIS', 'QUALITY_CHECK', 'VALIDATED', 'APPROVED', 'REPORTED', 'ARCHIVED', 'DISPOSED', 'REJECTED');

-- CreateEnum
CREATE TYPE "RockType" AS ENUM ('ROCK', 'SOIL', 'DRILL_CORE', 'STREAM_SEDIMENT', 'PULP', 'OTHER');

-- CreateEnum
CREATE TYPE "PreparationStepType" AS ENUM ('DRYING', 'CRUSHING', 'SPLITTING', 'PULVERIZING', 'HOMOGENIZATION', 'STORAGE');

-- CreateEnum
CREATE TYPE "TestStatus" AS ENUM ('PENDING', 'IN_PROGRESS', 'COMPLETED', 'FAILED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "QcType" AS ENUM ('BLANK', 'DUPLICATE', 'CRM', 'CONTROL_CHART');

-- CreateEnum
CREATE TYPE "QcResultStatus" AS ENUM ('PASS', 'FAIL', 'UNDER_REVIEW');

-- CreateEnum
CREATE TYPE "ReportStatus" AS ENUM ('DRAFT', 'PENDING_APPROVAL', 'APPROVED', 'SENT');

-- CreateEnum
CREATE TYPE "NotificationType" AS ENUM ('INFO', 'SUCCESS', 'WARNING', 'ERROR');

-- CreateTable
CREATE TABLE "users" (
    "id" TEXT NOT NULL,
    "fullName" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "role" "UserRole" NOT NULL DEFAULT 'GEOLOGIST',
    "department" TEXT,
    "phone" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "themePreference" TEXT NOT NULL DEFAULT 'light',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "projects" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "type" "ProjectType" NOT NULL,
    "status" "ProjectStatus" NOT NULL DEFAULT 'PLANNING',
    "explorationLicence" TEXT,
    "client" TEXT,
    "areaSqKm" DOUBLE PRECISION,
    "gpsBoundary" JSONB,
    "description" TEXT,
    "managerId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "projects_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "mine_sites" (
    "id" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "gridRef" TEXT,
    "latitude" DOUBLE PRECISION,
    "longitude" DOUBLE PRECISION,
    "description" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "mine_sites_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "drill_holes" (
    "id" TEXT NOT NULL,
    "mineSiteId" TEXT NOT NULL,
    "holeNumber" TEXT NOT NULL,
    "depthTotal" DOUBLE PRECISION,
    "azimuth" DOUBLE PRECISION,
    "dip" DOUBLE PRECISION,
    "latitude" DOUBLE PRECISION,
    "longitude" DOUBLE PRECISION,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "drill_holes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "samples" (
    "id" TEXT NOT NULL,
    "sampleCode" TEXT NOT NULL,
    "labNumber" TEXT,
    "projectId" TEXT NOT NULL,
    "mineSiteId" TEXT,
    "drillHoleId" TEXT,
    "rockType" "RockType" NOT NULL DEFAULT 'ROCK',
    "depth" DOUBLE PRECISION,
    "weightCollected" DOUBLE PRECISION,
    "weightReceived" DOUBLE PRECISION,
    "latitude" DOUBLE PRECISION,
    "longitude" DOUBLE PRECISION,
    "weather" TEXT,
    "remarks" TEXT,
    "requestedTests" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "priority" "SamplePriority" NOT NULL DEFAULT 'NORMAL',
    "status" "SampleStatus" NOT NULL DEFAULT 'COLLECTED',
    "qrCode" TEXT,
    "barcode" TEXT,
    "photoUrls" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "collectorId" TEXT,
    "collectedAt" TIMESTAMP(3),
    "receiverId" TEXT,
    "receivedAt" TIMESTAMP(3),
    "receptionCondition" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "samples_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sample_tracking" (
    "id" TEXT NOT NULL,
    "sampleId" TEXT NOT NULL,
    "fromStatus" "SampleStatus",
    "toStatus" "SampleStatus" NOT NULL,
    "location" TEXT,
    "actorId" TEXT,
    "notes" TEXT,
    "timestamp" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "sample_tracking_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "preparation_batches" (
    "id" TEXT NOT NULL,
    "batchNumber" TEXT NOT NULL,
    "operatorId" TEXT,
    "equipment" TEXT,
    "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completedAt" TIMESTAMP(3),
    "notes" TEXT,

    CONSTRAINT "preparation_batches_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "preparation_steps" (
    "id" TEXT NOT NULL,
    "batchId" TEXT NOT NULL,
    "sampleId" TEXT NOT NULL,
    "stepType" "PreparationStepType" NOT NULL,
    "weightBefore" DOUBLE PRECISION,
    "weightAfter" DOUBLE PRECISION,
    "operatorNotes" TEXT,
    "performedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "preparation_steps_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "instruments" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "model" TEXT,
    "serialNumber" TEXT,
    "calibrationDate" TIMESTAMP(3),
    "nextCalibration" TIMESTAMP(3),
    "status" TEXT NOT NULL DEFAULT 'ACTIVE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "instruments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "test_methods" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "defaultUnit" TEXT,

    CONSTRAINT "test_methods_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "analytical_tests" (
    "id" TEXT NOT NULL,
    "sampleId" TEXT NOT NULL,
    "testMethodId" TEXT NOT NULL,
    "instrumentId" TEXT,
    "analystId" TEXT,
    "status" "TestStatus" NOT NULL DEFAULT 'PENDING',
    "requestedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "startedAt" TIMESTAMP(3),
    "completedAt" TIMESTAMP(3),

    CONSTRAINT "analytical_tests_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "test_results" (
    "id" TEXT NOT NULL,
    "analyticalTestId" TEXT NOT NULL,
    "analyte" TEXT NOT NULL,
    "value" DOUBLE PRECISION NOT NULL,
    "unit" TEXT NOT NULL,
    "detectionLimit" DOUBLE PRECISION,
    "enteredById" TEXT,
    "enteredAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "validated" BOOLEAN NOT NULL DEFAULT false,
    "source" TEXT NOT NULL DEFAULT 'MANUAL',

    CONSTRAINT "test_results_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "quality_controls" (
    "id" TEXT NOT NULL,
    "sampleId" TEXT,
    "analyticalTestId" TEXT,
    "type" "QcType" NOT NULL,
    "expectedValue" DOUBLE PRECISION,
    "measuredValue" DOUBLE PRECISION,
    "deviationPercent" DOUBLE PRECISION,
    "status" "QcResultStatus" NOT NULL DEFAULT 'UNDER_REVIEW',
    "reviewedById" TEXT,
    "reviewedAt" TIMESTAMP(3),
    "comments" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "quality_controls_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "reports" (
    "id" TEXT NOT NULL,
    "reportNumber" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "status" "ReportStatus" NOT NULL DEFAULT 'DRAFT',
    "filePath" TEXT,
    "generatedById" TEXT,
    "approvedById" TEXT,
    "generatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "approvedAt" TIMESTAMP(3),
    "remarks" TEXT,

    CONSTRAINT "reports_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sample_archives" (
    "id" TEXT NOT NULL,
    "sampleId" TEXT NOT NULL,
    "shelf" TEXT,
    "cabinet" TEXT,
    "box" TEXT,
    "retentionPeriodMonths" INTEGER,
    "archivedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "disposalAuthorized" BOOLEAN NOT NULL DEFAULT false,
    "disposalDate" TIMESTAMP(3),
    "disposalNotes" TEXT,

    CONSTRAINT "sample_archives_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "audit_logs" (
    "id" TEXT NOT NULL,
    "userId" TEXT,
    "action" TEXT NOT NULL,
    "entity" TEXT NOT NULL,
    "entityId" TEXT,
    "details" JSONB,
    "ipAddress" TEXT,
    "timestamp" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "audit_logs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "notifications" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "type" "NotificationType" NOT NULL DEFAULT 'INFO',
    "message" TEXT NOT NULL,
    "isRead" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "notifications_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "projects_code_key" ON "projects"("code");

-- CreateIndex
CREATE UNIQUE INDEX "drill_holes_mineSiteId_holeNumber_key" ON "drill_holes"("mineSiteId", "holeNumber");

-- CreateIndex
CREATE UNIQUE INDEX "samples_sampleCode_key" ON "samples"("sampleCode");

-- CreateIndex
CREATE UNIQUE INDEX "samples_labNumber_key" ON "samples"("labNumber");

-- CreateIndex
CREATE UNIQUE INDEX "samples_qrCode_key" ON "samples"("qrCode");

-- CreateIndex
CREATE UNIQUE INDEX "samples_barcode_key" ON "samples"("barcode");

-- CreateIndex
CREATE INDEX "samples_projectId_idx" ON "samples"("projectId");

-- CreateIndex
CREATE INDEX "samples_status_idx" ON "samples"("status");

-- CreateIndex
CREATE INDEX "sample_tracking_sampleId_idx" ON "sample_tracking"("sampleId");

-- CreateIndex
CREATE UNIQUE INDEX "preparation_batches_batchNumber_key" ON "preparation_batches"("batchNumber");

-- CreateIndex
CREATE UNIQUE INDEX "instruments_serialNumber_key" ON "instruments"("serialNumber");

-- CreateIndex
CREATE UNIQUE INDEX "test_methods_code_key" ON "test_methods"("code");

-- CreateIndex
CREATE UNIQUE INDEX "reports_reportNumber_key" ON "reports"("reportNumber");

-- CreateIndex
CREATE UNIQUE INDEX "sample_archives_sampleId_key" ON "sample_archives"("sampleId");

-- CreateIndex
CREATE INDEX "audit_logs_entity_entityId_idx" ON "audit_logs"("entity", "entityId");

-- AddForeignKey
ALTER TABLE "projects" ADD CONSTRAINT "projects_managerId_fkey" FOREIGN KEY ("managerId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "mine_sites" ADD CONSTRAINT "mine_sites_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "projects"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "drill_holes" ADD CONSTRAINT "drill_holes_mineSiteId_fkey" FOREIGN KEY ("mineSiteId") REFERENCES "mine_sites"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "samples" ADD CONSTRAINT "samples_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "projects"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "samples" ADD CONSTRAINT "samples_mineSiteId_fkey" FOREIGN KEY ("mineSiteId") REFERENCES "mine_sites"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "samples" ADD CONSTRAINT "samples_drillHoleId_fkey" FOREIGN KEY ("drillHoleId") REFERENCES "drill_holes"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "samples" ADD CONSTRAINT "samples_collectorId_fkey" FOREIGN KEY ("collectorId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "samples" ADD CONSTRAINT "samples_receiverId_fkey" FOREIGN KEY ("receiverId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sample_tracking" ADD CONSTRAINT "sample_tracking_sampleId_fkey" FOREIGN KEY ("sampleId") REFERENCES "samples"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sample_tracking" ADD CONSTRAINT "sample_tracking_actorId_fkey" FOREIGN KEY ("actorId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "preparation_batches" ADD CONSTRAINT "preparation_batches_operatorId_fkey" FOREIGN KEY ("operatorId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "preparation_steps" ADD CONSTRAINT "preparation_steps_batchId_fkey" FOREIGN KEY ("batchId") REFERENCES "preparation_batches"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "preparation_steps" ADD CONSTRAINT "preparation_steps_sampleId_fkey" FOREIGN KEY ("sampleId") REFERENCES "samples"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "analytical_tests" ADD CONSTRAINT "analytical_tests_sampleId_fkey" FOREIGN KEY ("sampleId") REFERENCES "samples"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "analytical_tests" ADD CONSTRAINT "analytical_tests_testMethodId_fkey" FOREIGN KEY ("testMethodId") REFERENCES "test_methods"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "analytical_tests" ADD CONSTRAINT "analytical_tests_instrumentId_fkey" FOREIGN KEY ("instrumentId") REFERENCES "instruments"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "analytical_tests" ADD CONSTRAINT "analytical_tests_analystId_fkey" FOREIGN KEY ("analystId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "test_results" ADD CONSTRAINT "test_results_analyticalTestId_fkey" FOREIGN KEY ("analyticalTestId") REFERENCES "analytical_tests"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "test_results" ADD CONSTRAINT "test_results_enteredById_fkey" FOREIGN KEY ("enteredById") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "quality_controls" ADD CONSTRAINT "quality_controls_sampleId_fkey" FOREIGN KEY ("sampleId") REFERENCES "samples"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "quality_controls" ADD CONSTRAINT "quality_controls_analyticalTestId_fkey" FOREIGN KEY ("analyticalTestId") REFERENCES "analytical_tests"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "quality_controls" ADD CONSTRAINT "quality_controls_reviewedById_fkey" FOREIGN KEY ("reviewedById") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reports" ADD CONSTRAINT "reports_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "projects"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reports" ADD CONSTRAINT "reports_generatedById_fkey" FOREIGN KEY ("generatedById") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reports" ADD CONSTRAINT "reports_approvedById_fkey" FOREIGN KEY ("approvedById") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sample_archives" ADD CONSTRAINT "sample_archives_sampleId_fkey" FOREIGN KEY ("sampleId") REFERENCES "samples"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "audit_logs" ADD CONSTRAINT "audit_logs_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
