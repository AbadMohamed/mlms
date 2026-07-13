import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import * as QRCode from 'qrcode';
import { PrismaService } from '../prisma/prisma.service';
import { CreateSampleDto } from './dto/create-sample.dto';
import { UpdateSampleStatusDto } from './dto/update-sample-status.dto';
import { ReceiveSampleDto } from './dto/receive-sample.dto';
import { SampleStatus } from '@prisma/client';

@Injectable()
export class SamplesService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateSampleDto) {
    const existing = await this.prisma.sample.findUnique({ where: { sampleCode: dto.sampleCode } });
    if (existing) throw new ConflictException('Sample code already exists');

    // Generate a QR code payload (base64 PNG data URL) encoding the sample code
    const qrDataUrl = await QRCode.toDataURL(dto.sampleCode);

    const sample = await this.prisma.sample.create({
      data: {
        ...dto,
        status: SampleStatus.COLLECTED,
        collectedAt: new Date(),
        qrCode: qrDataUrl,
        barcode: dto.sampleCode,
      },
    });

    await this.prisma.sampleTracking.create({
      data: {
        sampleId: sample.id,
        toStatus: SampleStatus.COLLECTED,
        actorId: dto.collectorId,
        notes: 'Sample registered in the field',
      },
    });

    return sample;
  }

  findAll(filters: { projectId?: string; status?: string; priority?: string; search?: string }) {
    const { projectId, status, priority, search } = filters;
    return this.prisma.sample.findMany({
      where: {
        ...(projectId ? { projectId } : {}),
        ...(status ? { status: status as any } : {}),
        ...(priority ? { priority: priority as any } : {}),
        ...(search
          ? {
              OR: [
                { sampleCode: { contains: search, mode: 'insensitive' } },
                { labNumber: { contains: search, mode: 'insensitive' } },
              ],
            }
          : {}),
      },
      include: {
        project: { select: { name: true, type: true } },
        mineSite: { select: { name: true } },
        collector: { select: { fullName: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const sample = await this.prisma.sample.findUnique({
      where: { id },
      include: {
        project: true,
        mineSite: true,
        drillHole: true,
        collector: true,
        receiver: true,
        trackingEvents: { orderBy: { timestamp: 'asc' }, include: { actor: { select: { fullName: true } } } },
        preparationSteps: true,
        analyticalTests: { include: { testMethod: true, results: true, instrument: true, analyst: true } },
        qualityControls: true,
        archive: true,
      },
    });
    if (!sample) throw new NotFoundException('Sample not found');
    return sample;
  }

  async receive(id: string, dto: ReceiveSampleDto, receiverId: string) {
    const sample = await this.findOne(id);
    const labNumber = sample.labNumber ?? `LAB${new Date().getFullYear()}${String(Math.floor(Math.random() * 90000) + 10000)}`;
    const sealTampered = dto.sealStatusAtReception === 'BROKEN';

    const updated = await this.prisma.sample.update({
      where: { id },
      data: {
        status: SampleStatus.RECEIVED,
        receivedAt: new Date(),
        receiverId,
        labNumber,
        weightReceived: dto.weightReceived,
        receptionCondition: dto.receptionCondition,
        ...(dto.sealStatusAtReception ? { sealStatus: dto.sealStatusAtReception } : {}),
      },
    });

    await this.prisma.sampleTracking.create({
      data: {
        sampleId: id,
        fromStatus: sample.status,
        toStatus: SampleStatus.RECEIVED,
        actorId: receiverId,
        location: 'Laboratory Reception',
        notes: sealTampered
          ? `⚠ TAMPER ALERT: seal broken on arrival. Condition: ${dto.receptionCondition ?? 'N/A'}`
          : `Received - condition: ${dto.receptionCondition ?? 'N/A'}`,
      },
    });

    if (sealTampered) {
      await this.prisma.auditLog.create({
        data: {
          userId: receiverId,
          action: 'TAMPER_ALERT',
          entity: 'Sample',
          entityId: id,
          details: { sampleCode: sample.sampleCode, sealStatusAtReception: dto.sealStatusAtReception },
        },
      });
    }

    return updated;
  }

  async updateStatus(id: string, dto: UpdateSampleStatusDto, actorId: string) {
    const sample = await this.findOne(id);

    const updated = await this.prisma.sample.update({
      where: { id },
      data: { status: dto.toStatus },
    });

    await this.prisma.sampleTracking.create({
      data: {
        sampleId: id,
        fromStatus: sample.status,
        toStatus: dto.toStatus,
        actorId,
        location: dto.location,
        notes: dto.notes,
      },
    });

    return updated;
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.sample.delete({ where: { id } });
  }
}
