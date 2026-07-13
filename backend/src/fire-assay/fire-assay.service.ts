import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateFireAssayDto } from './dto/create-fire-assay.dto';
import { WeighPortionDto } from './dto/weigh-portion.dto';
import { AddFluxDto } from './dto/add-flux.dto';
import { RecordFusionDto } from './dto/record-fusion.dto';
import { RecordLeadButtonDto } from './dto/record-lead-button.dto';
import { RecordCupellationDto } from './dto/record-cupellation.dto';
import { RecordBeadDto } from './dto/record-bead.dto';
import { RecordAasResultDto } from './dto/record-aas-result.dto';
import { ReviewFireAssayDto } from './dto/review-fire-assay.dto';
import { FireAssayStage, QaQcOutcome, SampleStatus, TestStatus } from '@prisma/client';

@Injectable()
export class FireAssayService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateFireAssayDto) {
    const existing = await this.prisma.fireAssayProcess.findUnique({ where: { analyticalTestId: dto.analyticalTestId } });
    if (existing) throw new ConflictException('Fire assay process already exists for this analytical test');

    return this.prisma.fireAssayProcess.create({
      data: { ...dto, stage: FireAssayStage.PULVERIZED },
    });
  }

  findAll(stage?: string) {
    return this.prisma.fireAssayProcess.findMany({
      where: stage ? { stage: stage as any } : {},
      include: {
        analyticalTest: { include: { sample: { select: { sampleCode: true, labNumber: true } } } },
        analystReviewedBy: { select: { fullName: true } },
        qaqcBy: { select: { fullName: true } },
        supervisorApprovedBy: { select: { fullName: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const process = await this.prisma.fireAssayProcess.findUnique({
      where: { id },
      include: {
        analyticalTest: { include: { sample: true, results: true } },
        analystReviewedBy: { select: { fullName: true } },
        qaqcBy: { select: { fullName: true } },
        supervisorApprovedBy: { select: { fullName: true } },
      },
    });
    if (!process) throw new NotFoundException('Fire assay process not found');
    return process;
  }

  async weighPortion(id: string, dto: WeighPortionDto) {
    await this.findOne(id);
    return this.prisma.fireAssayProcess.update({
      where: { id },
      data: { ...dto, stage: FireAssayStage.TEST_PORTION_WEIGHED },
    });
  }

  async addFlux(id: string, dto: AddFluxDto) {
    await this.findOne(id);
    return this.prisma.fireAssayProcess.update({
      where: { id },
      data: { ...dto, stage: FireAssayStage.FLUX_ADDED },
    });
  }

  async recordFusion(id: string, dto: RecordFusionDto) {
    await this.findOne(id);
    return this.prisma.fireAssayProcess.update({
      where: { id },
      data: {
        furnaceId: dto.furnaceId,
        furnaceRunNumber: dto.furnaceRunNumber,
        fusionStart: dto.fusionStart ? new Date(dto.fusionStart) : undefined,
        fusionEnd: dto.fusionEnd ? new Date(dto.fusionEnd) : undefined,
        fusionObservations: dto.fusionObservations,
        stage: FireAssayStage.FUSION_COMPLETED,
      },
    });
  }

  async recordLeadButton(id: string, dto: RecordLeadButtonDto) {
    await this.findOne(id);
    const stage = dto.leadButtonAccepted === false ? FireAssayStage.REPEAT_REQUIRED : FireAssayStage.LEAD_BUTTON_PRODUCED;
    return this.prisma.fireAssayProcess.update({ where: { id }, data: { ...dto, stage } });
  }

  async recordCupellation(id: string, dto: RecordCupellationDto) {
    await this.findOne(id);
    const stage =
      dto.cupellationOutcome === QaQcOutcome.REPEAT || dto.cupellationOutcome === QaQcOutcome.REJECTED
        ? FireAssayStage.REPEAT_REQUIRED
        : FireAssayStage.CUPELLATION_COMPLETED;
    return this.prisma.fireAssayProcess.update({ where: { id }, data: { ...dto, stage } });
  }

  async recordBead(id: string, dto: RecordBeadDto) {
    await this.findOne(id);
    return this.prisma.fireAssayProcess.update({
      where: { id },
      data: { ...dto, stage: FireAssayStage.BEAD_PRODUCED },
    });
  }

  async recordAasResult(id: string, dto: RecordAasResultDto, enteredById: string) {
    const process = await this.findOne(id);

    const updated = await this.prisma.fireAssayProcess.update({
      where: { id },
      data: { ...dto, stage: FireAssayStage.AAS_COMPLETED },
    });

    const existingAuResult = process.analyticalTest.results.find((r) => r.analyte === 'Au');
    if (existingAuResult) {
      await this.prisma.testResult.update({
        where: { id: existingAuResult.id },
        data: { value: dto.auResultGpt, unit: 'g/t', detectionLimit: dto.detectionLimit, enteredById, source: 'INSTRUMENT_IMPORT' },
      });
    } else {
      await this.prisma.testResult.create({
        data: {
          analyticalTestId: process.analyticalTestId,
          analyte: 'Au',
          value: dto.auResultGpt,
          unit: 'g/t',
          detectionLimit: dto.detectionLimit,
          enteredById,
          source: 'INSTRUMENT_IMPORT',
        },
      });
    }

    return updated;
  }

  async review(id: string, dto: ReviewFireAssayDto, actorId: string) {
    const process = await this.findOne(id);
    const now = new Date();

    if (dto.reviewType === 'ANALYST') {
      const stage = dto.outcome === QaQcOutcome.REPEAT || dto.outcome === QaQcOutcome.REJECTED
        ? FireAssayStage.REPEAT_REQUIRED
        : FireAssayStage.RESULT_VERIFIED;
      return this.prisma.fireAssayProcess.update({
        where: { id },
        data: { analystReviewedById: actorId, analystReviewedAt: now, stage },
      });
    }

    if (dto.reviewType === 'QAQC') {
      const stage = dto.outcome === QaQcOutcome.REPEAT || dto.outcome === QaQcOutcome.REJECTED
        ? FireAssayStage.REPEAT_REQUIRED
        : FireAssayStage.RESULT_VERIFIED;
      return this.prisma.fireAssayProcess.update({
        where: { id },
        data: { qaqcOutcome: dto.outcome, qaqcById: actorId, qaqcAt: now, stage },
      });
    }

    // SUPERVISOR — final approval, generates certificate, completes the analytical test
    const updated = await this.prisma.fireAssayProcess.update({
      where: { id },
      data: {
        supervisorApprovedById: actorId,
        supervisorApprovedAt: now,
        certificateNo: dto.certificateNo ?? `CERT-${new Date().getFullYear()}-${Math.floor(Math.random() * 90000) + 10000}`,
        stage: FireAssayStage.APPROVED,
      },
    });

    await this.prisma.testResult.updateMany({
      where: { analyticalTestId: process.analyticalTestId, analyte: 'Au' },
      data: { validated: true },
    });

    await this.prisma.analyticalTest.update({
      where: { id: process.analyticalTestId },
      data: { status: TestStatus.COMPLETED, completedAt: now },
    });

    await this.prisma.sample.update({
      where: { id: process.analyticalTest.sampleId },
      data: { status: SampleStatus.QUALITY_CHECK },
    });

    await this.prisma.sampleTracking.create({
      data: {
        sampleId: process.analyticalTest.sampleId,
        toStatus: SampleStatus.QUALITY_CHECK,
        actorId,
        notes: `Fire Assay approved — certificate ${updated.certificateNo}`,
      },
    });

    return updated;
  }
}
