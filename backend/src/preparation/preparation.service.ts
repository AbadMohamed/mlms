import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBatchDto } from './dto/create-batch.dto';
import { AddStepDto } from './dto/add-step.dto';
import { SampleStatus } from '@prisma/client';

@Injectable()
export class PreparationService {
  constructor(private prisma: PrismaService) {}

  createBatch(dto: CreateBatchDto, operatorId: string) {
    return this.prisma.preparationBatch.create({ data: { ...dto, operatorId } });
  }

  findAllBatches() {
    return this.prisma.preparationBatch.findMany({
      include: { operator: { select: { fullName: true } }, steps: true },
      orderBy: { startedAt: 'desc' },
    });
  }

  async findBatch(id: string) {
    const batch = await this.prisma.preparationBatch.findUnique({
      where: { id },
      include: { steps: { include: { sample: { select: { sampleCode: true } } } }, operator: true },
    });
    if (!batch) throw new NotFoundException('Batch not found');
    return batch;
  }

  async completeBatch(id: string) {
    await this.findBatch(id);
    return this.prisma.preparationBatch.update({ where: { id }, data: { completedAt: new Date() } });
  }

  async addStep(batchId: string, dto: AddStepDto) {
    await this.findBatch(batchId);
    const step = await this.prisma.preparationStep.create({
      data: { ...dto, batchId },
    });

    await this.prisma.sample.update({
      where: { id: dto.sampleId },
      data: { status: SampleStatus.IN_PREPARATION },
    });

    await this.prisma.sampleTracking.create({
      data: {
        sampleId: dto.sampleId,
        toStatus: SampleStatus.IN_PREPARATION,
        notes: `Preparation step: ${dto.stepType}`,
      },
    });

    return step;
  }
}
