import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateQcDto } from './dto/create-qc.dto';
import { ReviewQcDto } from './dto/review-qc.dto';
import { QcResultStatus } from '@prisma/client';

const DEVIATION_THRESHOLD_PERCENT = 10;

@Injectable()
export class QualityControlService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateQcDto) {
    let deviationPercent: number | undefined;
    let status: QcResultStatus = QcResultStatus.UNDER_REVIEW;

    if (dto.expectedValue != null && dto.measuredValue != null && dto.expectedValue !== 0) {
      deviationPercent = Math.abs(((dto.measuredValue - dto.expectedValue) / dto.expectedValue) * 100);
      status = deviationPercent <= DEVIATION_THRESHOLD_PERCENT ? QcResultStatus.PASS : QcResultStatus.FAIL;
    }

    return this.prisma.qualityControl.create({
      data: { ...dto, deviationPercent, status },
    });
  }

  findAll(status?: string) {
    return this.prisma.qualityControl.findMany({
      where: status ? { status: status as any } : {},
      include: { sample: { select: { sampleCode: true } }, reviewedBy: { select: { fullName: true } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const qc = await this.prisma.qualityControl.findUnique({ where: { id } });
    if (!qc) throw new NotFoundException('QC record not found');
    return qc;
  }

  async review(id: string, dto: ReviewQcDto, reviewedById: string) {
    await this.findOne(id);
    return this.prisma.qualityControl.update({
      where: { id },
      data: { status: dto.status, comments: dto.comments, reviewedById, reviewedAt: new Date() },
    });
  }
}
