import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateAnalyticalTestDto } from './dto/create-test.dto';
import { AddResultDto } from './dto/add-result.dto';
import { ImportResultsDto } from './dto/import-results.dto';
import { SampleStatus, TestStatus } from '@prisma/client';

@Injectable()
export class AnalyticalTestsService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateAnalyticalTestDto) {
    const test = await this.prisma.analyticalTest.create({ data: dto });

    await this.prisma.sample.update({
      where: { id: dto.sampleId },
      data: { status: SampleStatus.IN_ANALYSIS },
    });

    await this.prisma.sampleTracking.create({
      data: {
        sampleId: dto.sampleId,
        toStatus: SampleStatus.IN_ANALYSIS,
        actorId: dto.analystId,
        notes: 'Analytical test requested',
      },
    });

    return test;
  }

  findAll(sampleId?: string, status?: string) {
    return this.prisma.analyticalTest.findMany({
      where: {
        ...(sampleId ? { sampleId } : {}),
        ...(status ? { status: status as any } : {}),
      },
      include: {
        sample: { select: { sampleCode: true, labNumber: true } },
        testMethod: true,
        instrument: true,
        analyst: { select: { fullName: true } },
        results: true,
      },
      orderBy: { requestedAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const test = await this.prisma.analyticalTest.findUnique({
      where: { id },
      include: { sample: true, testMethod: true, instrument: true, analyst: true, results: true, qualityControls: true },
    });
    if (!test) throw new NotFoundException('Analytical test not found');
    return test;
  }

  async addResult(testId: string, dto: AddResultDto, enteredById: string) {
    await this.findOne(testId);
    return this.prisma.testResult.create({
      data: { ...dto, analyticalTestId: testId, enteredById, source: 'MANUAL' },
    });
  }

  async importResults(testId: string, dto: ImportResultsDto, enteredById: string) {
    await this.findOne(testId);
    const created = await this.prisma.$transaction(
      dto.results.map((r) =>
        this.prisma.testResult.create({
          data: { ...r, analyticalTestId: testId, enteredById, source: 'INSTRUMENT_IMPORT' },
        }),
      ),
    );
    await this.prisma.analyticalTest.update({
      where: { id: testId },
      data: { status: TestStatus.COMPLETED, completedAt: new Date() },
    });
    return created;
  }

  async complete(testId: string) {
    const test = await this.findOne(testId);
    await this.prisma.analyticalTest.update({
      where: { id: testId },
      data: { status: TestStatus.COMPLETED, completedAt: new Date() },
    });
    await this.prisma.sample.update({
      where: { id: test.sampleId },
      data: { status: SampleStatus.QUALITY_CHECK },
    });
    await this.prisma.sampleTracking.create({
      data: { sampleId: test.sampleId, toStatus: SampleStatus.QUALITY_CHECK, notes: 'Analysis completed, awaiting QC' },
    });
    return { message: 'Test marked completed' };
  }
}
