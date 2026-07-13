import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { QualityControlService } from '../quality-control/quality-control.service';
import { CreateDigestionDto } from './dto/create-digestion.dto';
import { ReviewDigestionDto } from './dto/review-digestion.dto';
import { CreateIcpBatchDto } from './dto/create-batch.dto';
import { AddBatchSamplesDto } from './dto/add-batch-samples.dto';
import { AddQcSampleDto } from './dto/add-qc-sample.dto';
import { ImportBatchResultsDto } from './dto/import-batch-results.dto';
import { ReviewBatchDto } from './dto/review-batch.dto';
import { IcpBatchStatus, TestStatus } from '@prisma/client';

@Injectable()
export class IcpLabService {
  constructor(
    private prisma: PrismaService,
    private qcService: QualityControlService,
  ) {}

  // ---------------- Digestion ----------------

  async createDigestion(dto: CreateDigestionDto, analystId: string) {
    const existing = await this.prisma.icpDigestion.findUnique({ where: { analyticalTestId: dto.analyticalTestId } });
    if (existing) throw new ConflictException('Digestion record already exists for this analytical test');

    return this.prisma.icpDigestion.create({
      data: {
        ...dto,
        analystId,
        digestedAt: dto.digestedAt ? new Date(dto.digestedAt) : new Date(),
      },
    });
  }

  findDigestions(status?: string) {
    return this.prisma.icpDigestion.findMany({
      where: status ? { qualityStatus: status as any } : {},
      include: {
        analyticalTest: { include: { sample: { select: { sampleCode: true, labNumber: true } } } },
        analyst: { select: { fullName: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findDigestion(id: string) {
    const d = await this.prisma.icpDigestion.findUnique({
      where: { id },
      include: { analyticalTest: { include: { sample: true } }, analyst: true },
    });
    if (!d) throw new NotFoundException('Digestion record not found');
    return d;
  }

  async reviewDigestion(id: string, dto: ReviewDigestionDto) {
    await this.findDigestion(id);
    return this.prisma.icpDigestion.update({ where: { id }, data: dto });
  }

  // ---------------- Batches ----------------

  createBatch(dto: CreateIcpBatchDto, analystId: string) {
    return this.prisma.icpBatch.create({
      data: { ...dto, analystId, startTime: new Date() },
    });
  }

  findBatches(status?: string) {
    return this.prisma.icpBatch.findMany({
      where: status ? { status: status as any } : {},
      include: {
        analyst: { select: { fullName: true } },
        reviewedBy: { select: { fullName: true } },
        _count: { select: { analyticalTests: true, qualityControls: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findBatch(id: string) {
    const batch = await this.prisma.icpBatch.findUnique({
      where: { id },
      include: {
        analyst: { select: { fullName: true } },
        reviewedBy: { select: { fullName: true } },
        analyticalTests: {
          include: { sample: { select: { sampleCode: true, labNumber: true } }, results: true, testMethod: true },
        },
        qualityControls: true,
      },
    });
    if (!batch) throw new NotFoundException('ICP batch not found');
    return batch;
  }

  async addSamples(batchId: string, dto: AddBatchSamplesDto) {
    await this.findBatch(batchId);
    await this.prisma.analyticalTest.updateMany({
      where: { id: { in: dto.analyticalTestIds } },
      data: { icpBatchId: batchId },
    });
    return this.findBatch(batchId);
  }

  async addQcSample(batchId: string, dto: AddQcSampleDto) {
    await this.findBatch(batchId);
    return this.qcService.create({
      icpBatchId: batchId,
      type: dto.type,
      expectedValue: dto.expectedValue,
      measuredValue: dto.measuredValue,
    });
  }

  // ---------------- Results ----------------

  async importResults(dto: ImportBatchResultsDto, enteredById: string) {
    const test = await this.prisma.analyticalTest.findUnique({ where: { id: dto.analyticalTestId } });
    if (!test) throw new NotFoundException('Analytical test not found');

    const created = await this.prisma.$transaction(
      dto.results.map((r) =>
        this.prisma.testResult.create({
          data: { ...r, analyticalTestId: dto.analyticalTestId, enteredById, source: 'INSTRUMENT_IMPORT' },
        }),
      ),
    );

    await this.prisma.analyticalTest.update({
      where: { id: dto.analyticalTestId },
      data: { status: TestStatus.COMPLETED, completedAt: new Date() },
    });

    return created;
  }

  // ---------------- Batch Review ----------------

  async reviewBatch(id: string, dto: ReviewBatchDto, reviewedById: string) {
    const batch = await this.findBatch(id);

    const updated = await this.prisma.icpBatch.update({
      where: { id },
      data: {
        status: dto.status,
        endTime: dto.status === IcpBatchStatus.APPROVED || dto.status === IcpBatchStatus.FAILED ? new Date() : undefined,
        reviewedById,
        reviewedAt: new Date(),
      },
    });

    if (dto.status === IcpBatchStatus.APPROVED) {
      const testIds = batch.analyticalTests.map((t) => t.id);
      await this.prisma.testResult.updateMany({
        where: { analyticalTestId: { in: testIds } },
        data: { validated: true },
      });
      for (const t of batch.analyticalTests) {
        await this.prisma.sample.update({
          where: { id: t.sampleId },
          data: { status: 'QUALITY_CHECK' },
        });
      }
    }

    return updated;
  }
}
