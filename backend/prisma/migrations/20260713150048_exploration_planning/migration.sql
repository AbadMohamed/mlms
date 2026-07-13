-- CreateEnum
CREATE TYPE "GridStatus" AS ENUM ('PLANNED', 'SURVEYED', 'SAMPLED');

-- CreateEnum
CREATE TYPE "StudyType" AS ENUM ('SATELLITE_IMAGERY', 'GEOLOGICAL_MAP', 'DRILLING_REPORT', 'SOIL_REPORT', 'MINERAL_OCCURRENCE_HISTORY', 'GEOPHYSICAL_SURVEY', 'OTHER');

-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "UserRole" ADD VALUE 'SURVEYOR';
ALTER TYPE "UserRole" ADD VALUE 'GIS_SPECIALIST';

-- AlterTable
ALTER TABLE "projects" ADD COLUMN     "boundaryMaxLat" DOUBLE PRECISION,
ADD COLUMN     "boundaryMaxLng" DOUBLE PRECISION,
ADD COLUMN     "boundaryMinLat" DOUBLE PRECISION,
ADD COLUMN     "boundaryMinLng" DOUBLE PRECISION,
ADD COLUMN     "gridCols" INTEGER,
ADD COLUMN     "gridRows" INTEGER;

-- AlterTable
ALTER TABLE "samples" ADD COLUMN     "explorationGridId" TEXT;

-- CreateTable
CREATE TABLE "exploration_grids" (
    "id" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "gridRef" TEXT NOT NULL,
    "rowLabel" TEXT NOT NULL,
    "colIndex" INTEGER NOT NULL,
    "minLatitude" DOUBLE PRECISION,
    "maxLatitude" DOUBLE PRECISION,
    "minLongitude" DOUBLE PRECISION,
    "maxLongitude" DOUBLE PRECISION,
    "centerLatitude" DOUBLE PRECISION,
    "centerLongitude" DOUBLE PRECISION,
    "status" "GridStatus" NOT NULL DEFAULT 'PLANNED',
    "responsibleGeologistId" TEXT,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "exploration_grids_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "exploration_studies" (
    "id" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "type" "StudyType" NOT NULL,
    "title" TEXT NOT NULL,
    "referenceUrl" TEXT,
    "notes" TEXT,
    "studiedById" TEXT,
    "studiedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "exploration_studies_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "exploration_grids_projectId_gridRef_key" ON "exploration_grids"("projectId", "gridRef");

-- AddForeignKey
ALTER TABLE "exploration_grids" ADD CONSTRAINT "exploration_grids_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "projects"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "exploration_grids" ADD CONSTRAINT "exploration_grids_responsibleGeologistId_fkey" FOREIGN KEY ("responsibleGeologistId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "exploration_studies" ADD CONSTRAINT "exploration_studies_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "projects"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "exploration_studies" ADD CONSTRAINT "exploration_studies_studiedById_fkey" FOREIGN KEY ("studiedById") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "samples" ADD CONSTRAINT "samples_explorationGridId_fkey" FOREIGN KEY ("explorationGridId") REFERENCES "exploration_grids"("id") ON DELETE SET NULL ON UPDATE CASCADE;
